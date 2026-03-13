import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import RecipeCard from '../components/recipes/RecipeCard';
import RecipeModal from '../components/recipes/RecipeModal';
import useFavorites from '../hooks/useFavorites';
import { recipesData, categories } from '../data/recipes';

// Helper for icons
const getIcon = (name) => {
    switch (name) {
        case 'squares': return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" /></svg>;
        case 'fire': return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.047 8.287 8.287 0 009 9.601a8.983 8.983 0 013.361-6.867 8.83 8.83 0 003 2.48z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 18a3.75 3.75 0 00.495-7.468 5.99 5.99 0 00-1.925 3.547 5.975 5.975 0 01-2.133-1.001A3.75 3.75 0 0012 18z" /></svg>;
        case 'leaf': return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>;
        case 'bowl': return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 6.75a3 3 0 013-3h10.5a3 3 0 013 3m-16.5 0v10.5a3 3 0 003 3h10.5a3 3 0 003-3V6.75" /></svg>;
        case 'pot': return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" /></svg>;
        case 'cake': return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8.25v-1.5m0 1.5c-1.355 0-2.697.056-4.043.163-2.767.22-3.419 2.303-4.092 4.418-.542 1.745-2.028 5.417-2.147 6.133a.75.75 0 00.748.868h18.99a.75.75 0 00.748-.868c-.116-.716-1.603-4.388-2.148-6.133-.672-2.115-1.325-4.198-4.091-4.418-.323-.026-.65-.045-.98-.06" /></svg>;
        default: return null;
    }
}

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const initialQuery = searchParams.get('q') || '';
    const [searchTerm, setSearchTerm] = useState(initialQuery);
    const [activeCategory, setActiveCategory] = useState("Todos");
    const [maxTime, setMaxTime] = useState(null);
    const [selectedServing, setSelectedServing] = useState("Cualquiera");
    const [ingredientFilter, setIngredientFilter] = useState('');
    const [selectedRecipe, setSelectedRecipe] = useState(null);
    const { isFavorite, toggleFavorite } = useFavorites();

    // Actualizar searchTerm cuando cambia la URL
    useEffect(() => {
        setSearchTerm(initialQuery);
    }, [initialQuery]);

    const filteredRecipes = recipesData.filter(recipe => {
        const matchesCategory = activeCategory === "Todos" || recipe.category === activeCategory;
        const matchesSearch = recipe.title.toLowerCase().includes(searchTerm.toLowerCase());

        // Filtro por tiempo (parseando "45 min")
        const recipeTime = parseInt(recipe.time.split(' ')[0]) || 0;
        const matchesTime = !maxTime || recipeTime <= maxTime;

        // Filtro por porciones
        const matchesServings = selectedServing === "Cualquiera" ||
            (selectedServing === "1-2" && recipe.servings <= 2) ||
            (selectedServing === "3-4" && recipe.servings >= 3 && recipe.servings <= 4) ||
            (selectedServing === "5+" && recipe.servings >= 5);

        // Filtro por ingredientes
        const matchesIngredient = !ingredientFilter || recipe.ingredients.some(ing =>
            ing.name.toLowerCase().includes(ingredientFilter.toLowerCase())
        );

        return matchesCategory && matchesSearch && matchesTime && matchesServings && matchesIngredient;
    });

    // Reset filters helper
    const resetFilters = () => {
        setSearchTerm('');
        setActiveCategory('Todos');
        setMaxTime(null);
        setSelectedServing("Cualquiera");
        setIngredientFilter('');
    };

    return (
        <div className="min-h-screen bg-[#fafafa] font-sans text-[#3d2b1f] relative overflow-x-hidden">
            {/* Background Decoration */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-20 left-0 w-[500px] h-[500px] bg-orange-50/60 rounded-full blur-[100px] -translate-x-1/4"></div>
                <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-green-50/60 rounded-full blur-[120px] translate-x-1/4 translate-y-1/4"></div>
            </div>

            <Navbar initialSearch={searchTerm} />

            <div className="flex flex-col md:flex-row max-w-7xl mx-auto pt-8 pb-16 px-4 gap-12 relative z-10">
                {/* Sidebar de Filtros Sticky */}
                <aside className="w-full md:w-72 flex-shrink-0 animate-in slide-in-from-left duration-700">
                    <div className="sticky top-28 space-y-8">

                        {/* Header Filtros */}
                        <div className="flex items-center justify-between">
                            <h3 className="font-serif font-bold text-2xl text-[#3d2b1f] flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-[#f48c66]">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
                                </svg>
                                Filtros
                            </h3>
                            {(activeCategory !== "Todos" || maxTime || selectedServing !== "Cualquiera" || ingredientFilter || searchTerm) && (
                                <button
                                    onClick={resetFilters}
                                    className="text-xs font-bold text-[#f48c66] hover:text-[#e07b55] uppercase tracking-wide transition-colors"
                                >
                                    Limpiar
                                </button>
                            )}
                        </div>

                        {/* Card Container for Filters */}
                        <div className="bg-white/80 backdrop-blur-xl p-6 rounded-[2rem] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] border border-white/50 space-y-8">

                            {/* Categories */}
                            <div>
                                <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest mb-4">Categorías</h4>
                                <div className="space-y-1">
                                    {categories.map(cat => (
                                        <button
                                            key={cat.name}
                                            onClick={() => setActiveCategory(cat.name)}
                                            className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200 flex items-center gap-3 group ${activeCategory === cat.name
                                                    ? 'bg-[#3d2b1f] text-white shadow-lg shadow-gray-200 translate-x-1'
                                                    : 'text-gray-500 hover:bg-orange-50 hover:text-[#f48c66]'
                                                }`}
                                        >
                                            <span className={`transition-transform duration-300 ${activeCategory === cat.name ? 'scale-110' : 'group-hover:scale-110'}`}>
                                                {getIcon(cat.icon)}
                                            </span>
                                            {cat.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="w-full h-px bg-gray-100"></div>

                            {/* Tiempo */}
                            <div>
                                <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest mb-4">Tiempo</h4>
                                <div className="flex flex-wrap gap-2">
                                    {[
                                        { label: "Todos", value: null },
                                        { label: "< 30 min", value: 30 },
                                        { label: "< 60 min", value: 60 }
                                    ].map(opt => (
                                        <button
                                            key={opt.label}
                                            onClick={() => setMaxTime(opt.value)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${maxTime === opt.value
                                                    ? 'bg-orange-50 border-orange-200 text-[#f48c66]'
                                                    : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'
                                                }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Porciones */}
                            <div>
                                <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest mb-4">Porciones</h4>
                                <div className="grid grid-cols-2 gap-2">
                                    {["Cualquiera", "1-2", "3-4", "5+"].map(serving => (
                                        <button
                                            key={serving}
                                            onClick={() => setSelectedServing(serving)}
                                            className={`px-3 py-2 rounded-lg text-xs font-bold border text-center transition-all ${selectedServing === serving
                                                    ? 'bg-orange-50 border-orange-200 text-[#f48c66]'
                                                    : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'
                                                }`}
                                        >
                                            {serving}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Ingredientes */}
                            <div>
                                <h4 className="font-bold text-xs text-gray-400 uppercase tracking-widest mb-4">Ingrediente</h4>
                                <div className="relative group">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 absolute left-3 top-3 text-gray-400 group-focus-within:text-[#f48c66] transition-colors">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                                    </svg>
                                    <input
                                        type="text"
                                        value={ingredientFilter}
                                        onChange={(e) => setIngredientFilter(e.target.value)}
                                        placeholder="Ej: Pollo..."
                                        className="w-full bg-gray-50 hover:bg-white border border-transparent hover:border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#f48c66]/20 transition-all font-medium text-[#3d2b1f]"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Resultados Principales */}
                <main className="flex-1 min-h-[600px]">
                    <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-100 pb-6">
                        <div>
                            <span className="text-xs font-bold text-[#f48c66] uppercase tracking-widest mb-1 block">
                                Explorando
                            </span>
                            <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#3d2b1f] relative inline-block">
                                {searchTerm ? `"${searchTerm}"` : activeCategory}
                                <svg className="absolute -bottom-2 left-0 w-full h-2 text-[#f48c66] opacity-30" viewBox="0 0 100 10" preserveAspectRatio="none">
                                    <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="3" fill="none" />
                                </svg>
                            </h1>
                        </div>
                        <span className="text-sm font-medium px-4 py-2 bg-white rounded-full shadow-sm text-gray-500 border border-gray-100">
                            <span className="font-bold text-[#3d2b1f]">{filteredRecipes.length}</span> recetas encontradas
                        </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {filteredRecipes.length > 0 ? (
                            filteredRecipes.map((recipe) => (
                                <RecipeCard
                                    key={recipe.id}
                                    {...recipe}
                                    isFavorite={isFavorite(recipe.id)}
                                    onToggleFavorite={() => toggleFavorite(recipe.id)}
                                    onClick={() => setSelectedRecipe(recipe)}
                                />
                            ))
                        ) : (
                            <div className="col-span-full flex flex-col items-center justify-center py-20 text-center animate-in zoom-in duration-300">
                                <div className="w-32 h-32 bg-orange-50 rounded-full flex items-center justify-center mb-6 relative">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-16 h-16 text-[#f48c66] opacity-50">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                                    </svg>
                                </div>
                                <h3 className="text-2xl font-serif font-bold text-[#3d2b1f] mb-3">Sin resultados deliciosos</h3>
                                <p className="text-gray-500 max-w-md mx-auto mb-8 leading-relaxed">
                                    No pudimos encontrar recetas que coincidan con tus filtros. <br />¿Qué tal si intentas algo diferente?
                                </p>
                                <button
                                    onClick={resetFilters}
                                    className="px-8 py-3 bg-[#3d2b1f] hover:bg-black text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                                    </svg>
                                    Limpiar filtros
                                </button>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {selectedRecipe && (
                <RecipeModal
                    recipe={selectedRecipe}
                    onClose={() => setSelectedRecipe(null)}
                />
            )}
        </div>
    );
};

export default SearchResults;
