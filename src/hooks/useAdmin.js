import { useState, useEffect, useRef } from 'react';
import { auth, db } from '../config/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

/**
 * Hook to check if the current user has admin privileges.
 * Admins are stored in Firestore at: admins/{uid}  →  { role: "admin" }
 */
const useAdmin = () => {
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;

        const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
            if (!mountedRef.current) return;
            setUser(firebaseUser);

            if (!firebaseUser) {
                setIsAdmin(false);
                setLoading(false);
                return;
            }

            try {
                const snap = await getDoc(doc(db, 'admins', firebaseUser.uid));
                if (!mountedRef.current) return;
                const adminOk = snap.exists() && snap.data()?.role === 'admin';
                console.log('[useAdmin] uid:', firebaseUser.uid, '| doc exists:', snap.exists(), '| isAdmin:', adminOk);
                setIsAdmin(adminOk);
            } catch (err) {
                console.error('[useAdmin] Error reading admin doc:', err.message);
                setIsAdmin(false);
            } finally {
                if (mountedRef.current) setLoading(false);
            }
        });

        return () => {
            mountedRef.current = false;
            unsubAuth();
        };
    }, []);

    return { isAdmin, loading, user };
};

export default useAdmin;
