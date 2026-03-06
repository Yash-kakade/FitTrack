import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const GymContext = createContext(null);

export function GymProvider({ children }) {
    const [member, setMember] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getMember()
            .then(setMember)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    return (
        <GymContext.Provider value={{ member, setMember, loading }}>
            {children}
        </GymContext.Provider>
    );
}

export function useGym() {
    const ctx = useContext(GymContext);
    if (!ctx) throw new Error('useGym must be used within GymProvider');
    return ctx;
}
