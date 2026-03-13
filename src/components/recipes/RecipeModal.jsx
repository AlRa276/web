import React, { useState, useEffect } from 'react';
import useFavorites from '../../hooks/useFavorites';
import CookingMode from './CookingMode';
import CommentSection from './CommentSection';

const RecipeModal = ({ recipe, onClose }) => {
    const { isFavorite, toggleFavorite } = useFavorites();
    const [activeTab, setActiveTab] = useState('ingredients');
    const [isCookingMode, setIsCookingMode] = useState(false);

    // Lock body scroll when modal is open using both body and html styles
    useEffect(() => {
        const originalBodyOverflow = document.body.style.overflow;
        const originalHtmlOverflow = document.documentElement.style.overflow;

        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = originalBodyOverflow;
            document.documentElement.style.overflow = originalHtmlOverflow;
            document.body.style.paddingRight = '0px';
        };
    }, []);

    if (!recipe) return null;

    if (isCookingMode) {
        return <CookingMode recipe={recipe} onClose={() => setIsCookingMode(false)} />;
    }

    const favorite = isFavorite(recipe.id);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 animate-in fade-in duration-300">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md transition-opacity" onClick={onClose}></div>

            <div className="bg-white w-full max-w-6xl h-[85vh] md:h-[90vh] rounded-[40px] shadow-2xl relative z-10 flex flex-col md:flex-row overflow-hidden transform transition-all">

                {/* Left Column: Image & Header Info */}
                <div className="w-full md:w-[45%] h-64 md:h-full relative shrink-0 group">
                    <img
                        src={recipe.image}
                        alt={recipe.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

                    {/* Close Button Mobile */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-50 p-2 bg-white/20 backdrop-blur-md rounded-full text-white md:hidden hover:bg-white/40 transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    {/* Favorite Button (Desktop & Mobile) */}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(recipe.id);
                        }}
                        className={`absolute top-6 left-6 p-3 rounded-full shadow-lg transition-transform hover:scale-110 active:scale-95 z-20 backdrop-blur-md border border-white/20 ${favorite ? 'bg-white text-[#f48c66]' : 'bg-white/30 text-white hover:bg-white hover:text-[#f48c66]'}`}
                    >
                        {favorite ? (
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                                <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                            </svg>
                        )}
                    </button>

                    {/* Title Overlay */}
                    <div className="absolute bottom-6 left-6 right-6 text-white z-20">
                        <div className="flex flex-wrap gap-2 mb-3">
                            <span className="px-3 py-1 bg-white/20 backdrop-blur-md border border-white/20 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm flex items-center gap-1">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3 text-[#f48c66]">
                                    <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
                                </svg>
                                {recipe.rating}
                            </span>
                            <span className="px-3 py-1 bg-[#f48c66] rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
                                {recipe.category}
                            </span>
                        </div>
                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold leading-[1.1] mb-2 drop-shadow-md">{recipe.title}</h2>
                    </div>
                </div>

                {/* Right Column: Content */}
                <div className="flex-1 flex flex-col h-full bg-white relative overflow-hidden">
                    {/* Desktop Close Button */}
                    <div className="hidden md:block absolute top-6 right-6 z-30">
                        <button
                            onClick={onClose}
                            className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors text-gray-500"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Scrollable Area */}
                    <div className="flex-1 overflow-y-auto px-6 md:px-10 pt-8 pb-32 custom-scrollbar">

                        {/* Stats Grid */}
                        <div className="grid grid-cols-3 gap-4 mb-8 bg-[#fafafa] p-4 rounded-2xl border border-gray-100">
                            <div className="flex flex-col items-center justify-center text-center gap-1 border-r border-gray-200/50">
                                <span className="p-2 bg-white rounded-full text-[#f48c66] shadow-sm mb-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </span>
                                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Tiempo</span>
                                <span className="font-serif font-bold text-[#3d2b1f] text-lg">{recipe.time}</span>
                            </div>
                            <div className="flex flex-col items-center justify-center text-center gap-1 border-r border-gray-200/50">
                                <span className="p-2 bg-white rounded-full text-[#5a7a55] shadow-sm mb-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                                    </svg>
                                </span>
                                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Porciones</span>
                                <span className="font-serif font-bold text-[#3d2b1f] text-lg">{recipe.servings} p.</span>
                            </div>
                            <div className="flex flex-col items-center justify-center text-center gap-1">
                                <span className="p-2 bg-white rounded-full text-brand-brown shadow-sm mb-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                                    </svg>
                                </span>
                                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Dificultad</span>
                                <span className="font-serif font-bold text-[#3d2b1f] text-lg">{recipe.difficulty}</span>
                            </div>
                        </div>

                        <p className="text-gray-600 leading-relaxed text-lg mb-8">
                            {recipe.description || "Una receta deliciosa y fácil de preparar. Perfecta para cualquier ocasión especial o comida familiar."}
                        </p>

                        {/* Tabs */}
                        <div className="flex p-1 bg-gray-100/80 rounded-xl mb-8 sticky top-0 z-20 backdrop-blur-xl">
                            <button
                                onClick={() => setActiveTab('ingredients')}
                                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all shadow-sm ${activeTab === 'ingredients' ? 'bg-white text-[#f48c66] shadow-md' : 'text-gray-500 hover:text-gray-700 shadow-none'}`}
                            >
                                Ingredientes
                            </button>
                            <button
                                onClick={() => setActiveTab('steps')}
                                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all shadow-sm ${activeTab === 'steps' ? 'bg-white text-[#f48c66] shadow-md' : 'text-gray-500 hover:text-gray-700 shadow-none'}`}
                            >
                                Preparación
                            </button>
                            <button
                                onClick={() => setActiveTab('comments')}
                                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all shadow-sm flex items-center justify-center gap-1.5 ${activeTab === 'comments' ? 'bg-white text-[#f48c66] shadow-md' : 'text-gray-500 hover:text-gray-700 shadow-none'}`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                                </svg>
                                Reseñas
                            </button>
                        </div>

                        {/* Content Area */}
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 min-h-[300px]">
                            {activeTab === 'ingredients' ? (
                                <ul className="space-y-3">
                                    {(recipe.ingredients || []).map((ing, idx) => (
                                        <li key={idx} className="flex items-center gap-4 p-4 bg-white border border-gray-100 rounded-2xl hover:border-orange-100 hover:shadow-sm transition-all group">
                                            <div className="w-10 h-10 rounded-full bg-orange-50 text-[#f48c66] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                                                    <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-[#3d2b1f] text-lg">{ing.amount}</p>
                                                <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">{ing.name}</p>
                                            </div>
                                            <div className="w-6 h-6 rounded-full border-2 border-gray-200 group-hover:border-[#f48c66] transition-colors"></div>
                                        </li>
                                    ))}
                                    {!recipe.ingredients && <p className="text-gray-500 italic text-center py-8">No hay ingredientes listados.</p>}
                                </ul>
                            ) : activeTab === 'steps' ? (
                                <div className="space-y-6 relative ml-4 border-l-2 border-dashed border-gray-200 pl-8 py-2">
                                    {(recipe.steps || []).map((step, idx) => (
                                        <div key={idx} className="relative group">
                                            <div className="absolute -left-[41px] top-0 w-8 h-8 rounded-full bg-white border-2 border-[#f48c66] text-[#f48c66] flex items-center justify-center font-bold text-sm shadow-sm group-hover:scale-110 transition-transform bg-orange-50">
                                                {idx + 1}
                                            </div>
                                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                                                <p className="text-[#3d2b1f] leading-relaxed text-lg font-medium">
                                                    {step.instruction}
                                                </p>
                                                {step.timer && (
                                                    <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-orange-50 text-[#f48c66] rounded-lg text-sm font-bold">
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                        {Math.floor(step.timer / 60)} min {step.timer % 60 > 0 ? `${step.timer % 60}s` : ''}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                    {!recipe.steps && <p className="text-gray-500 italic text-center py-8">No hay pasos listados.</p>}
                                </div>
                            ) : (
                                <CommentSection recipeId={String(recipe.id)} />
                            )}
                        </div>

                    </div>

                    {/* Fixed Bottom Action */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 bg-white/80 backdrop-blur-md border-t border-gray-100 flex justify-center items-center gap-4 z-40">
                        <button
                            onClick={() => setIsCookingMode(true)}
                            className="bg-[#3d2b1f] hover:bg-black text-white font-bold py-4 px-12 rounded-full shadow-xl transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 cursor-pointer w-full md:w-auto text-lg"
                        >
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
                            </span>
                            Iniciar Modo Cocina
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RecipeModal;
