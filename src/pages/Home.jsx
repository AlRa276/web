import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import RecipeModal from '../components/recipes/RecipeModal';
import HeroCarousel from '../components/home/HeroCarousel';
import CategoryFilter from '../components/home/CategoryFilter';
import RecipeList from '../components/home/RecipeList';
import useRecipes from '../hooks/useRecipes';
import { db } from '../config/firebase';
import { onSnapshot, doc } from 'firebase/firestore';
const Home = () => {
    const [activeTab, setActiveTab] = useState('Todos');
    const [selectedRecipe, setSelectedRecipe] = useState(null);
    const { recipes } = useRecipes();
    const [siteConfig, setSiteConfig] = useState(null);

    // Load Site Config from Firestore
    useEffect(() => {
        const unsubConfig = onSnapshot(
            doc(db, 'siteConfig', 'main'),
            (snap) => {
                if (snap.exists()) {
                    setSiteConfig(snap.data());
                }
            },
            (err) => console.error('[Home] Firestore config error:', err)
        );

        return () => unsubConfig();
    }, []);

    const filteredRecipes = recipes.filter((recipe) => {
        if (activeTab === 'Todos') return true;
        return recipe.category === activeTab;
    });

    return (
        <div className="min-h-screen bg-[#fafafa] overflow-x-hidden relative">
            {/* Background Decoration */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-green-50/50 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-orange-50/50 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/4"></div>
            </div>

            <Navbar />

            {/* Hero Section */}
            <div className="relative z-10 pt-4 pb-12">
                <HeroCarousel
                    recipes={recipes}
                    carouselIds={siteConfig?.carouselIds}
                    onSelectRecipe={setSelectedRecipe}
                />
            </div>

            {/* Recommendations Section */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 pb-20 relative z-10">
                <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-8">
                    <div className="text-center md:text-left">
                        <span className="text-[#f48c66] font-bold tracking-widest uppercase text-sm mb-2 block">
                            {siteConfig?.heroTagline || 'Explora el Menú'}
                        </span>
                        <h2 className="heading-serif text-3xl md:text-5xl text-[#3d2b1f] relative inline-block">
                            {siteConfig?.heroTitle || 'Recetas Destacadas'}
                            <svg className="absolute -bottom-2 left-0 w-full h-3 text-[#f48c66] opacity-30" viewBox="0 0 100 10" preserveAspectRatio="none">
                                <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="3" fill="none" />
                            </svg>
                        </h2>
                        {siteConfig?.heroSubtitle && (
                            <p className="text-[#3d2b1f]/60 mt-4 max-w-xl text-lg font-light leading-relaxed">
                                {siteConfig.heroSubtitle}
                            </p>
                        )}
                    </div>

                    {/* Filters */}
                    <CategoryFilter activeTab={activeTab} setActiveTab={setActiveTab} />
                </div>

                {/* Cards Grid */}
                <RecipeList recipes={filteredRecipes} onSelectRecipe={setSelectedRecipe} />
            </section>

            <Footer />

            {/* Modal */}
            {selectedRecipe && (
                <RecipeModal
                    recipe={selectedRecipe}
                    onClose={() => setSelectedRecipe(null)}
                />
            )}
        </div>
    );
};

export default Home;
