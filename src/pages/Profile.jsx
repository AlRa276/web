import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateProfile, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import Navbar from '../components/common/Navbar';
import RecipeCard from '../components/recipes/RecipeCard';
import useRecipes from '../hooks/useRecipes';
import useFavorites from '../hooks/useFavorites';
import RecipeModal from '../components/recipes/RecipeModal';

const Profile = () => {
    const navigate = useNavigate();
    const { favorites, toggleFavorite, isFavorite } = useFavorites();
    const { recipes } = useRecipes();
    const [user, setUser] = useState(null);
    const [authChecking, setAuthChecking] = useState(true);
    const [selectedRecipe, setSelectedRecipe] = useState(null);
    const [loading, setLoading] = useState(false);
    const [newName, setNewName] = useState(user?.displayName || '');
    const [editing, setEditing] = useState(false);
    const [localPhoto, setLocalPhoto] = useState(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
                const savedPhoto = localStorage.getItem(`profile_photo_${currentUser.uid}`);
                if (savedPhoto) setLocalPhoto(savedPhoto);
            } else {
                setUser(null);
            }
            setAuthChecking(false);
        });

        return () => unsubscribe();
    }, []);

    const userRecipes = recipes.filter(recipe => isFavorite(recipe.id));

    const handleUpdateName = async () => {
        if (!newName.trim()) return;
        setLoading(true);
        try {
            await updateProfile(auth.currentUser, {
                displayName: newName
            });
            setUser({ ...auth.currentUser });
            setEditing(false);
        } catch (error) {
            console.error("Error al actualizar perfil:", error);
        } finally {
            setLoading(false);
        }
    };

    const handlePhotoClick = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validar tamaño (máx 2MB para asegurar rendimiento)
            if (file.size > 2 * 1024 * 1024) {
                alert("La imagen es demasiado grande. Por favor elige una menor a 2MB.");
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                const photoData = reader.result;
                // Guardar localmente
                if (user?.uid) {
                    localStorage.setItem(`profile_photo_${user.uid}`, photoData);
                }
                setLocalPhoto(photoData);

                // Actualizar estado usuario para refrescar UI
                setUser({ ...auth.currentUser });
            };
            reader.readAsDataURL(file);
        }
    };

    if (authChecking) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#3d2b1f]"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-[#f48c66]">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                </div>
                <h2 className="text-2xl font-serif font-bold text-[#3d2b1f] mb-2 text-center">Accede a tu Perfil</h2>
                <p className="text-gray-500 mb-8 text-center max-w-sm">Inicia sesión para guardar tus recetas favoritas y personalizar tu experiencia.</p>
                <div className="flex gap-4">
                    <button onClick={() => navigate('/login')} className="px-8 py-3 bg-[#3d2b1f] text-white rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all font-bold">
                        Iniciar Sesión
                    </button>
                    <button onClick={() => navigate('/register')} className="px-8 py-3 bg-white text-[#3d2b1f] border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-bold">
                        Registrarse
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#fafafa] font-sans text-[#3d2b1f] relative overflow-x-hidden">
            {/* Background Decoration */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-orange-50/50 rounded-full blur-[100px] translate-x-1/3 -translate-y-1/3"></div>
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-green-50/50 rounded-full blur-[100px] -translate-x-1/3 translate-y-1/3"></div>
            </div>

            <Navbar />

            <div className="max-w-6xl mx-auto py-12 px-4 md:px-8 relative z-10 animate-in fade-in duration-500">

                {/* Profile Header Card */}
                <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-12 shadow-[0_20px_40px_-5px_rgba(0,0,0,0.05)] border border-white/50 mb-16 relative overflow-visible group">
                    {/* Decorative Background Elements on Card */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#f48c66]/10 to-transparent rounded-full blur-2xl -translate-y-10 translate-x-10 pointer-events-none"></div>

                    <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                        {/* Profile Photo */}
                        <div className="relative cursor-pointer group/photo" onClick={handlePhotoClick}>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*"
                                onChange={handleFileChange}
                            />
                            <div className="w-36 h-36 md:w-48 md:h-48 rounded-full p-2 bg-white shadow-2xl relative z-10 transition-transform duration-500 group-hover/photo:scale-105">
                                <div className="w-full h-full rounded-full overflow-hidden bg-gray-100 relative">
                                    {localPhoto || user.photoURL ? (
                                        <img src={localPhoto || user.photoURL} alt={user.displayName} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-[#3d2b1f] text-white text-5xl font-serif font-bold">
                                            {user.displayName ? user.displayName[0].toUpperCase() : 'U'}
                                        </div>
                                    )}

                                    {/* Edit Overlay */}
                                    <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover/photo:opacity-100 transition-all duration-300">
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="white" className="w-10 h-10 drop-shadow-lg scale-75 group-hover/photo:scale-100 transition-transform">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            {/* Camera Icon Badge */}
                            <div className="absolute bottom-4 right-2 bg-[#f48c66] p-2.5 rounded-full shadow-lg text-white border-4 border-white pointer-events-none group-hover/photo:scale-110 transition-transform z-20">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                    <path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z" />
                                    <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0010 3H4.75A2.75 2.75 0 002 5.75v9.5A2.75 2.75 0 004.75 18h9.5A2.75 2.75 0 0017 15.25V10a.75.75 0 00-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z" />
                                </svg>
                            </div>
                        </div>

                        {/* User Info */}
                        <div className="text-center md:text-left flex-1 space-y-3">
                            <div className="flex items-center justify-center md:justify-start gap-4 mb-1">
                                {editing ? (
                                    <input
                                        type="text"
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                        className="text-4xl font-serif font-bold text-[#3d2b1f] border-b-2 border-[#f48c66] outline-none bg-transparent w-full md:w-auto"
                                        autoFocus
                                    />
                                ) : (
                                    <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#3d2b1f] tracking-tight">
                                        {user.displayName || 'Usuario Ñam Ñam'}
                                    </h1>
                                )}

                                <button
                                    onClick={() => editing ? handleUpdateName() : setEditing(true)}
                                    className={`p-2 rounded-full transition-all ${editing ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'text-gray-400 hover:text-[#f48c66] hover:bg-orange-50'}`}
                                >
                                    {editing ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                                        </svg>
                                    )}
                                </button>
                            </div>

                            <p className="text-xl text-gray-500 font-light">{user.email}</p>

                            <div className="flex flex-wrap justify-center md:justify-start gap-6 pt-6">
                                <div className="bg-[#f0f4f0] px-6 py-3 rounded-2xl flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xl shadow-sm">
                                        💖
                                    </div>
                                    <div className="text-left">
                                        <span className="block text-xl font-bold text-[#3d2b1f] leading-none">{userRecipes.length}</span>
                                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Favoritas</span>
                                    </div>
                                </div>

                                <button onClick={() => navigate('/settings')} className="bg-gray-50 hover:bg-gray-100 px-6 py-3 rounded-2xl flex items-center gap-3 transition-colors text-gray-600 font-medium">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.34 15.84c-.688-.06-1.386-.09-2.09-.09H7.5a4.5 4.5 0 110-9h.75c.704 0 1.402-.03 2.09-.09m0 9.18c.253.962.584 1.892.985 2.783.247.55.06 1.1-.35 1.45l-.55.55a2.25 2.25 0 00-6.364-6.364l.55.55c.35-.41.9-.597 1.45-.35.89.401 1.82.733 2.783.985m0 0c1 .25 1.94.55 2.82.91m0-3.64c.25-1 .55-1.94.91-2.82m-9.18 6.364c.55-.247 1.1-.06 1.45.35l.55.55a2.25 2.25 0 006.364-6.364l-.55-.55c-.41.35-.597.9-.35 1.45.401.89.733 1.82.985 2.783m6.364-6.364c-.247.55-.06 1.1.35 1.45l.55.55a2.25 2.25 0 006.364 6.364l-.55.55c-.35-.41-.9-.597-1.45-.35-.89.401-1.82.733-2.783.985" />
                                    </svg>
                                    Configuración
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Saved Recipes Section */}
                <div className="mb-12">
                    <div className="flex items-center gap-4 mb-10">
                        <div className="w-12 h-12 rounded-2xl bg-[#f48c66] flex items-center justify-center text-white shadow-lg shadow-orange-200">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                            </svg>
                        </div>
                        <h2 className="text-3xl font-serif font-bold text-[#3d2b1f]">Mis Recetas Guardadas</h2>
                        <span className="bg-gray-100 text-gray-500 font-bold px-3 py-1 rounded-full text-sm">{userRecipes.length}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {userRecipes.length > 0 ? (
                            userRecipes.map((recipe) => (
                                <RecipeCard
                                    key={recipe.id}
                                    {...recipe}
                                    isFavorite={true}
                                    onToggleFavorite={() => toggleFavorite(recipe.id)}
                                    onClick={() => setSelectedRecipe(recipe)}
                                />
                            ))
                        ) : (
                            <div className="col-span-full py-24 text-center">
                                <div className="w-40 h-40 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <span className="text-6xl grayscale opacity-30">🥘</span>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-400 mb-2">Tu libro de cocina está vacío</h3>
                                <p className="text-gray-400 text-lg mb-8">Empieza a guardar las recetas que más te gusten.</p>
                                <button
                                    onClick={() => navigate('/home')}
                                    className="px-8 py-3 bg-[#3d2b1f] hover:bg-black text-white rounded-full font-bold shadow-xl transition-all hover:scale-105"
                                >
                                    Explorar Recetas
                                </button>
                            </div>
                        )}
                    </div>
                </div>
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

export default Profile;
