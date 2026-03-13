import React, { useState, useEffect } from 'react';
import { db } from '../config/firebase';
import {
    collection, addDoc, deleteDoc, doc,
    onSnapshot, serverTimestamp, setDoc, getDocs
} from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import useAdmin from '../hooks/useAdmin';
import useRecipes from '../hooks/useRecipes';

/* ─── COMPONENTS ─── */
import Sidebar from '../components/admin/Sidebar';
import RecipeEditor from '../components/admin/RecipeEditor';
import RecipeList from '../components/admin/RecipeList';
import CommentsList from '../components/admin/CommentsList';
import SettingsPanel from '../components/admin/SettingsPanel';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import Toast from '../components/ui/Toast';
import ConfirmModal from '../components/ui/ConfirmModal';

const AdminDashboard = () => {
    const { isAdmin, loading: authLoading, user } = useAdmin();
    const navigate = useNavigate();
    const { recipes } = useRecipes();

    // State
    const [view, setView] = useState('recipes'); // recipes, comments, settings
    const [editing, setEditing] = useState(null);
    // recipes state removed, using hook
    const [comments, setComments] = useState([]);
    const [config, setConfig] = useState({});
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // UI State
    const [toast, setToast] = useState(null); // { message, type }
    const [confirm, setConfirm] = useState(null); // { title, message, onConfirm, type }

    /* Load Data */
    useEffect(() => {
        // Simplified loading comments from all recipes
        const unsubComments = onSnapshot(collection(db, 'recipes'), async (snap) => {
            let allC = [];
            for (const d of snap.docs) {
                const cSnap = await getDocs(collection(db, 'recipes', d.id, 'comments'));
                cSnap.forEach(c => allC.push({ id: c.id, recipeId: d.id, recipeTitle: d.data().title, ...c.data() }));
            }
            setComments(allC);
        });

        const unsubConfig = onSnapshot(doc(db, 'siteConfig', 'main'), s => {
            if (s.exists()) setConfig(s.data());
        });

        return () => { unsubComments(); unsubConfig(); };
    }, []);

    useEffect(() => {
        if (!authLoading && !isAdmin) navigate('/home');
    }, [authLoading, isAdmin, navigate]);

    /* Actions */
    const showToast = (message, type = 'success') => setToast({ message, type });
    const closeToast = () => setToast(null);

    const handleSaveRecipe = async (data) => {
        try {
            if (editing === 'new') {
                await addDoc(collection(db, 'recipes'), { ...data, createdAt: serverTimestamp(), rating: 0 });
                showToast('Receta creada exitosamente');
            } else if (editing?.id) {
                const docId = String(editing.id);
                console.log("Saving recipe to Firestore:", docId, data);
                // Ensure we are updating the correct document
                await setDoc(doc(db, 'recipes', docId), {
                    ...data,
                    updatedAt: serverTimestamp(),
                    ...(editing.source === 'local' ? { createdAt: serverTimestamp() } : {})
                }, { merge: true });
                showToast('Receta actualizada correctamente');
            }
            setEditing(null);
        } catch (e) {
            console.error(e);
            showToast('Error al guardar la receta', 'error');
        }
    };

    const confirmDeleteRecipe = (r) => {
        if (r.source === 'local') {
            showToast("Las recetas locales no se pueden eliminar en esta demo.", "info");
            return;
        }

        setConfirm({
            title: "¿Eliminar receta?",
            message: `Estás a punto de eliminar "${r.title}". Esta acción no se puede deshacer.`,
            type: "danger",
            confirmText: "Sí, eliminar",
            onConfirm: async () => {
                await deleteDoc(doc(db, 'recipes', r.id));
                setConfirm(null);
                showToast("Receta eliminada");
            }
        });
    };

    const confirmDeleteComment = (c) => {
        setConfirm({
            title: "¿Eliminar comentario?",
            message: "Esta acción eliminará el comentario permanentemente.",
            type: "danger",
            confirmText: "Eliminar",
            onConfirm: async () => {
                await deleteDoc(doc(db, 'recipes', c.recipeId, 'comments', c.id));
                setConfirm(null);
                showToast("Comentario eliminado");
            }
        });
    };

    const handleSaveConfig = async () => {
        try {
            await setDoc(doc(db, 'siteConfig', 'main'), config);
            showToast('Configuración guardada correctamente');
        } catch (e) {
            console.error(e);
            showToast('Error al guardar configuración', 'error');
        }
    };

    if (authLoading) return (
        <div className="h-screen w-screen flex items-center justify-center bg-[#FDFBF7]">
            <div className="w-8 h-8 border-2 border-[#f48c66] border-t-transparent rounded-full animate-spin" />
        </div>
    );

    if (!isAdmin) return null;

    if (editing) return (
        <div className="h-screen w-screen absolute inset-0 z-50 bg-white">
            <RecipeEditor
                initial={editing === 'new' ? null : editing}
                onSave={handleSaveRecipe}
                onCancel={() => setEditing(null)}
                showToast={showToast}
            />
            {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}
        </div>
    );

    return (
        <div className="h-screen bg-[#FDFBF7] flex flex-col md:flex-row font-sans text-[#3d2b1f] overflow-hidden">

            {/* Mobile Header */}
            <div className="md:hidden bg-[#2A1E16] text-[#FDFBF7] p-4 flex items-center justify-between shrink-0 shadow-xl z-50">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#f48c66] rounded-lg flex items-center justify-center">
                        <span className="text-lg">👨‍🍳</span>
                    </div>
                    <span className="font-serif font-bold">Ñam Admin</span>
                </div>
                <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">
                    <Icon name={sidebarOpen ? "x" : "menu"} size={24} />
                </button>
            </div>

            {/* Overlay */}
            {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />}

            {/* Sidebar */}
            <Sidebar
                view={view}
                setView={setView}
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                user={user}
                commentsCount={comments.length}
            />

            {/* Main Content */}
            <main className="flex-1 p-4 md:p-10 overflow-y-auto h-full w-full relative scroll-smooth">
                <header className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 md:mb-8 gap-4">
                    <div>
                        <h2 className="font-serif font-bold text-2xl md:text-3xl text-[#3d2b1f] capitalize">
                            {view === 'recipes' ? 'Gestión de Recetas' :
                                view === 'comments' ? 'Comentarios' : 'Configuración'}
                        </h2>
                        <p className="text-sm text-[#3d2b1f]/50 mt-1">
                            {view === 'recipes' ? `Tienes ${recipes.length} recetas publicadas.` :
                                view === 'comments' ? 'Modera lo que dicen tus usuarios.' :
                                    'Administra tu plataforma.'}
                        </p>
                    </div>
                    {view === 'recipes' && (
                        <Button variant="primary" onClick={() => setEditing('new')} icon="plus" className="w-full md:w-auto">Crear Receta</Button>
                    )}
                </header>

                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* VIEW: RECIPES */}
                    {view === 'recipes' && (
                        <RecipeList
                            recipes={recipes}
                            onEdit={setEditing}
                            onDelete={confirmDeleteRecipe}
                        />
                    )}

                    {/* VIEW: COMMENTS */}
                    {view === 'comments' && (
                        <CommentsList
                            comments={comments}
                            onDelete={confirmDeleteComment}
                        />
                    )}

                    {/* VIEW: SETTINGS */}
                    {view === 'settings' && (
                        <SettingsPanel
                            config={config}
                            setConfig={setConfig}
                            onSave={handleSaveConfig}
                            recipes={recipes}
                        />
                    )}
                </div>
            </main>

            {/* Global UI Components */}
            {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}
            <ConfirmModal
                isOpen={!!confirm}
                title={confirm?.title}
                message={confirm?.message}
                type={confirm?.type}
                confirmText={confirm?.confirmText}
                onConfirm={confirm?.onConfirm}
                onCancel={() => setConfirm(null)}
            />
        </div>
    );
};

export default AdminDashboard;
