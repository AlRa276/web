import React, { useState, useEffect, useRef } from 'react';
import { auth, db } from '../../config/firebase';
import {
    collection, addDoc, query, orderBy,
    onSnapshot, serverTimestamp, deleteDoc, doc
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { compressImage } from '../../utils/imageUtils';

// ─── Star Rating ────────────────────────────────────────────────────────────
const StarRating = ({ value, onChange, size = 'md', readOnly = false }) => {
    const [hovered, setHovered] = useState(0);
    const sizeClass = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' }[size];

    return (
        <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    disabled={readOnly}
                    onClick={() => !readOnly && onChange?.(star)}
                    onMouseEnter={() => !readOnly && setHovered(star)}
                    onMouseLeave={() => !readOnly && setHovered(0)}
                    className={`transition-transform ${!readOnly ? 'hover:scale-125 cursor-pointer' : 'cursor-default'}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                        className={`${sizeClass} transition-colors ${(hovered || value) >= star ? 'text-amber-400' : 'text-gray-200'}`}>
                        <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
                    </svg>
                </button>
            ))}
        </div>
    );
};

// ─── Time Ago ────────────────────────────────────────────────────────────────
const timeAgo = (timestamp) => {
    if (!timestamp) return 'ahora';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const diff = Math.floor((new Date() - date) / 1000);
    if (diff < 60) return 'hace un momento';
    if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `hace ${Math.floor(diff / 3600)} h`;
    return `hace ${Math.floor(diff / 86400)} días`;
};

// ─── Avatar ──────────────────────────────────────────────────────────────────
const Avatar = ({ userName, userPhoto, userId, size = 'md' }) => {
    const sizeClass = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base' }[size];
    const initial = userName ? userName[0].toUpperCase() : 'U';
    const photo = userPhoto || (userId ? localStorage.getItem(`profile_photo_${userId}`) : null);
    return photo
        ? <img src={photo} alt={userName} className={`${sizeClass} rounded-full object-cover border-2 border-white shadow-sm shrink-0`} />
        : <div className={`${sizeClass} rounded-full bg-[#3d2b1f] text-white flex items-center justify-center font-bold border-2 border-white shadow-sm shrink-0`}>{initial}</div>;
};

// ─── Image Thumbnail ─────────────────────────────────────────────────────────
const ImageThumb = ({ src, onClick }) => (
    <button type="button" onClick={() => onClick(src)}
        className="relative group w-24 h-24 rounded-xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all">
        <img src={src} alt="foto reseña" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="white"
                className="w-6 h-6 opacity-0 group-hover:opacity-100 drop-shadow transition-opacity">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0015.803 15.803z" />
            </svg>
        </div>
    </button>
);

// ─── Lightbox ─────────────────────────────────────────────────────────────────
const Lightbox = ({ src, onClose }) => {
    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4" onClick={onClose}>
            <button onClick={onClose} className="absolute top-5 right-5 text-white/70 hover:text-white bg-white/10 rounded-full p-2 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
            <img src={src} alt="" className="max-w-full max-h-[90vh] rounded-2xl shadow-2xl object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
    );
};

// ─── Main Component ──────────────────────────────────────────────────────────
const CommentSection = ({ recipeId }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [rating, setRating] = useState(0);
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [compressProgress, setCompressProgress] = useState(0);
    const [selectedImages, setSelectedImages] = useState([]);   // { file, preview }[]
    const [lightboxSrc, setLightboxSrc] = useState(null);
    const [error, setError] = useState('');
    const [avgRating, setAvgRating] = useState(0);

    const galleryInputRef = useRef(null);
    const cameraInputRef = useRef(null);

    // Auth
    useEffect(() => {
        const unsub = onAuthStateChanged(auth, setCurrentUser);
        return () => unsub();
    }, []);

    // Firestore listener
    useEffect(() => {
        if (!recipeId) return;
        setLoading(true);
        const q = query(collection(db, 'recipes', recipeId, 'comments'), orderBy('createdAt', 'desc'));
        const unsub = onSnapshot(q, (snap) => {
            const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            setComments(data);
            const rated = data.filter((c) => c.rating > 0);
            setAvgRating(rated.length > 0 ? (rated.reduce((s, c) => s + c.rating, 0) / rated.length).toFixed(1) : 0);
            setLoading(false);
        }, () => setLoading(false));
        return () => unsub();
    }, [recipeId]);

    // ── Image selection handler ──────────────────────────────────────────────
    const handleImageSelect = (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const MAX = 4;
        const remaining = MAX - selectedImages.length;
        const toAdd = files.slice(0, remaining);
        const newPreviews = toAdd.map((file) => ({ file, preview: URL.createObjectURL(file) }));
        setSelectedImages((prev) => [...prev, ...newPreviews]);
        e.target.value = '';
    };

    const removeImage = (idx) => {
        setSelectedImages((prev) => {
            URL.revokeObjectURL(prev[idx].preview);
            return prev.filter((_, i) => i !== idx);
        });
    };

    // ── Submit ───────────────────────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentUser) { setError('Debes iniciar sesión para comentar.'); return; }
        if (!newComment.trim() && !selectedImages.length) { setError('Escribe un comentario o añade una foto.'); return; }

        setError('');
        setSubmitting(true);
        setCompressProgress(0);

        try {
            // Compress images to base64
            const base64Photos = [];
            for (let i = 0; i < selectedImages.length; i++) {
                const b64 = await compressImage(selectedImages[i].file);
                base64Photos.push(b64);
                setCompressProgress(Math.round(((i + 1) / selectedImages.length) * 100));
            }

            // 1. Add Comment
            await addDoc(collection(db, 'recipes', recipeId, 'comments'), {
                text: newComment.trim(),
                rating,
                photos: base64Photos,
                userId: currentUser.uid,
                userName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Usuario',
                userPhoto: currentUser.photoURL || null,
                createdAt: serverTimestamp(),
            });

            // 2. Update Recipe Rating if rating provided
            if (rating > 0) {
                // We use the local 'comments' state + the new rating to calculate the new average
                // Note: 'comments' state might be slightly stale if real-time update hasn't hit yet, 
                // but since we are adding a doc, it's safer to recalculate from the updated collection or optimistic update.
                // For simplicity/robustness here, we'll manually calculate based on current knowns + new.

                const currentRated = comments.filter(c => c.rating > 0);
                const sum = currentRated.reduce((acc, c) => acc + c.rating, 0) + rating;
                const count = currentRated.length + 1;
                const newAvg = Number((sum / count).toFixed(1));

                // Update recipe document
                // Import setDoc/updateDoc if needed. Assuming 'updateDoc' or using 'setDoc' with merge
                const { updateDoc, doc } = await import('firebase/firestore');
                await updateDoc(doc(db, 'recipes', recipeId), { rating: newAvg });
            }

            setNewComment('');
            setRating(0);
            setSelectedImages([]);
            setCompressProgress(0);
        } catch (err) {
            console.error(err);
            setError('No se pudo publicar. Inténtalo de nuevo.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (commentId, commentUserId, commentRating) => {
        if (currentUser?.uid !== commentUserId) return;

        try {
            // 1. Delete the comment
            await deleteDoc(doc(db, 'recipes', recipeId, 'comments', commentId));

            // 2. Recalculate rating if the deleted comment had a rating
            if (commentRating > 0) {
                const remaining = comments.filter(c => c.id !== commentId && c.rating > 0);
                let newAvg = 0;

                if (remaining.length > 0) {
                    const sum = remaining.reduce((acc, c) => acc + c.rating, 0);
                    newAvg = Number((sum / remaining.length).toFixed(1));
                }

                const { updateDoc, doc } = await import('firebase/firestore');
                await updateDoc(doc(db, 'recipes', recipeId), { rating: newAvg });
            }
        } catch (e) {
            console.error("Error deleting comment:", e);
        }
    };

    const totalComments = comments.length;
    const ratedCount = comments.filter((c) => c.rating > 0).length;

    return (
        <>
            {lightboxSrc && <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />}

            <div className="mt-6">
                {/* ── Header ── */}
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-xl font-serif font-bold text-[#3d2b1f] flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-[#f48c66]">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                        </svg>
                        Reseñas <span className="text-gray-400 font-normal text-base">({totalComments})</span>
                    </h3>
                    {avgRating > 0 && (
                        <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-100">
                            <StarRating value={Math.round(avgRating)} readOnly size="sm" />
                            <span className="font-bold text-amber-700 text-sm">{avgRating}</span>
                            <span className="text-amber-400 text-xs">({ratedCount})</span>
                        </div>
                    )}
                </div>

                {/* ── Form ── */}
                {currentUser ? (
                    <form onSubmit={handleSubmit} className="mb-6 bg-gray-50/80 rounded-2xl p-4 border border-gray-100">
                        <div className="flex items-start gap-3">
                            <Avatar userName={currentUser.displayName} userPhoto={currentUser.photoURL} userId={currentUser.uid} size="md" />
                            <div className="flex-1 space-y-3">
                                {/* Rating */}
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Calificación:</span>
                                    <StarRating value={rating} onChange={setRating} size="md" />
                                    {rating > 0 && (
                                        <button type="button" onClick={() => setRating(0)} className="text-xs text-gray-400 hover:text-red-400 transition-colors ml-1">quitar</button>
                                    )}
                                </div>

                                {/* Textarea */}
                                <textarea
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Comparte tu experiencia con esta receta..."
                                    className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm text-gray-700 focus:outline-none focus:border-[#f48c66] transition-colors resize-none"
                                    rows={3}
                                />

                                {/* Image previews */}
                                {selectedImages.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                        {selectedImages.map((img, idx) => (
                                            <div key={idx} className="relative">
                                                <img src={img.preview} alt="" className="w-20 h-20 object-cover rounded-xl border border-gray-200 shadow-sm" />
                                                <button type="button" onClick={() => removeImage(idx)}
                                                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-colors text-xs font-bold">
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                        {selectedImages.length < 4 && (
                                            <button type="button" onClick={() => galleryInputRef.current?.click()}
                                                className="w-20 h-20 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-300 hover:border-[#f48c66] hover:text-[#f48c66] transition-colors gap-1">
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                                </svg>
                                                <span className="text-[10px] font-bold">Añadir</span>
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* Compress progress */}
                                {submitting && selectedImages.length > 0 && (
                                    <div className="w-full">
                                        <div className="flex justify-between text-xs text-gray-400 mb-1">
                                            <span>Procesando fotos...</span>
                                            <span>{compressProgress}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                                            <div className="bg-[#f48c66] h-1.5 rounded-full transition-all duration-300" style={{ width: `${compressProgress}%` }}></div>
                                        </div>
                                    </div>
                                )}

                                {error && <p className="text-red-500 text-xs">{error}</p>}

                                {/* Action Row */}
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex gap-2">
                                        {/* Gallery */}
                                        <button type="button"
                                            onClick={() => galleryInputRef.current?.click()}
                                            disabled={selectedImages.length >= 4}
                                            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-500 text-xs font-bold rounded-xl hover:border-[#f48c66] hover:text-[#f48c66] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                            title="Seleccionar desde galería"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                                            </svg>
                                            Galería
                                        </button>

                                        {/* Camera */}
                                        <button type="button"
                                            onClick={() => cameraInputRef.current?.click()}
                                            disabled={selectedImages.length >= 4}
                                            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-500 text-xs font-bold rounded-xl hover:border-[#f48c66] hover:text-[#f48c66] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                            title="Tomar foto con cámara"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                                            </svg>
                                            Cámara
                                        </button>

                                        {selectedImages.length > 0 && (
                                            <span className="text-xs text-gray-400 self-center">{selectedImages.length}/4 fotos</span>
                                        )}
                                    </div>

                                    {/* Submit */}
                                    <button type="submit"
                                        disabled={submitting || (!newComment.trim() && !selectedImages.length)}
                                        className="px-5 py-2 bg-[#3d2b1f] text-white text-sm font-bold rounded-xl hover:bg-black transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 shrink-0">
                                        {submitting ? (
                                            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Publicando...</>
                                        ) : (
                                            <><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg> Publicar</>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Hidden file inputs */}
                        <input ref={galleryInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImageSelect} />
                        <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageSelect} />
                    </form>
                ) : (
                    <div className="mb-6 bg-amber-50 border border-amber-100 rounded-2xl p-4 text-center">
                        <p className="text-amber-800 text-sm font-medium">
                            <span className="font-bold">Inicia sesión</span> para dejar una reseña con fotos.
                        </p>
                    </div>
                )}

                {/* ── Comments list ── */}
                {loading ? (
                    <div className="flex items-center justify-center py-10">
                        <div className="w-6 h-6 border-2 border-gray-200 border-t-[#f48c66] rounded-full animate-spin"></div>
                    </div>
                ) : comments.length === 0 ? (
                    <div className="text-center py-10">
                        <div className="w-14 h-14 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7 text-gray-300">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                            </svg>
                        </div>
                        <p className="text-gray-400 text-sm">Sé el primero en dejar una reseña con fotos.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {comments.map((c) => (
                            <div key={c.id} className="flex gap-3 group">
                                <Avatar userName={c.userName} userPhoto={c.userPhoto} userId={c.userId} size="sm" />
                                <div className="flex-1 bg-white rounded-2xl border border-gray-100 p-4 hover:border-gray-200 transition-colors shadow-sm">
                                    <div className="flex items-start justify-between gap-2 mb-1">
                                        <div>
                                            <span className="font-bold text-sm text-[#3d2b1f]">{c.userName}</span>
                                            <span className="text-xs text-gray-400 ml-2">{timeAgo(c.createdAt)}</span>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            {c.rating > 0 && <StarRating value={c.rating} readOnly size="sm" />}
                                            {currentUser?.uid === c.userId && (
                                                <button onClick={() => handleDelete(c.id, c.userId, c.rating)}
                                                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-400">
                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                                                    </svg>
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {c.text && <p className="text-gray-600 text-sm leading-relaxed mb-3">{c.text}</p>}

                                    {/* Comment Photos */}
                                    {c.photos && c.photos.length > 0 && (
                                        <div className={`grid gap-2 mt-2 ${c.photos.length === 1 ? 'grid-cols-1' : c.photos.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
                                            {c.photos.map((url, idx) => (
                                                <ImageThumb key={idx} src={url} onClick={setLightboxSrc} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
};

export default CommentSection;
