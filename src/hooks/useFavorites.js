import { useState, useEffect } from 'react';

const useFavorites = () => {
    const [favorites, setFavorites] = useState(() => {
        const saved = localStorage.getItem('namNamFavorites');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('namNamFavorites', JSON.stringify(favorites));
    }, [favorites]);

    const toggleFavorite = (id) => {
        const strId = String(id);
        setFavorites(prev =>
            prev.includes(strId) ? prev.filter(fid => fid !== strId) : [...prev, strId]
        );
    };

    const isFavorite = (id) => favorites.includes(String(id));

    return { favorites, toggleFavorite, isFavorite };
};

export default useFavorites;
