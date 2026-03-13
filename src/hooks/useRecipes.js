import { useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { recipesData as localRecipes } from '../data/recipes';

const useRecipes = () => {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        setLoading(true);
        const unsubscribe = onSnapshot(
            collection(db, 'recipes'),
            (snapshot) => {
                try {
                    const firestoreMap = {};
                    snapshot.docs.forEach((doc) => {
                        firestoreMap[doc.id] = { ...doc.data(), id: doc.id, source: 'firebase' };
                    });

                    // Merge strategy:
                    // 1. Map local recipes. If an ID exists in Firestore, use Firestore data (it overrides local).
                    // 2. Identify Firestore-only recipes (new ones).

                    const merged = localRecipes.map((local) => {
                        const fsData = firestoreMap[String(local.id)];
                        return fsData ? fsData : { ...local, id: String(local.id), source: 'local' };
                    });

                    const localIds = new Set(localRecipes.map((r) => String(r.id)));
                    const firestoreOnly = Object.values(firestoreMap).filter(
                        (r) => !localIds.has(String(r.id))
                    );

                    // Combine and sort (optional: could sort by createdAt if available)
                    const allRecipes = [...firestoreOnly, ...merged];

                    setRecipes(allRecipes);
                    setLoading(false);
                } catch (err) {
                    console.error("Error processing recipes:", err);
                    setError(err);
                    setLoading(false);
                }
            },
            (err) => {
                console.error("Firestore subscription error:", err);
                setError(err);
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    return { recipes, loading, error };
};

export default useRecipes;
