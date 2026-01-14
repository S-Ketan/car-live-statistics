import { createContext, useContext, useState, useEffect } from "react";

import type {ReactNode} from 'react';
interface StateContextType {
    user: null | any;
    setUser: (user: any) => void;
    token: string | null;
    setToken: (token: string | null) => void;
    logout: () => void;
    isLoading: boolean;
}

const stateContext = createContext<StateContextType>({
    user: null,
    setUser: () => {},
    token: null,
    setToken: () => {},
    logout: () => {},
    isLoading: true,
});

interface ContextProviderProps {
    children: ReactNode;
}

export const ContextProvider = ({ children }: ContextProviderProps) => {
    const [user, setUser] = useState(() => {
        // Initialize user from localStorage
        const stored = localStorage.getItem('user');
        return stored ? JSON.parse(stored) : null;
    });

    const [token, setTokenState] = useState<string | null>(() => {
        // Initialize token from localStorage
        return localStorage.getItem('auth_token');
    });

    const [isLoading, setIsLoading] = useState(true);

    // Initialize: Check if token and user exist on mount
    useEffect(() => {
        const storedToken = localStorage.getItem('auth_token');
        const storedUser = localStorage.getItem('user');
        
        if (storedToken && storedUser) {
            setTokenState(storedToken);
            setUser(JSON.parse(storedUser));
        }
        setIsLoading(false);
    }, []);

    // Save token and user to localStorage whenever they change
    useEffect(() => {
        if (token) {
            localStorage.setItem('auth_token', token);
        } else {
            localStorage.removeItem('auth_token');
        }
    }, [token]);

    useEffect(() => {
        if (user) {
            localStorage.setItem('user', JSON.stringify(user));
        } else {
            localStorage.removeItem('user');
        }
    }, [user]);

    const setToken = (newToken: string | null) => {
        setTokenState(newToken);
    };

    const logout = () => {
        setUser(null);
        setTokenState(null);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
    };

    return (
        <stateContext.Provider value={{ user, setUser, token, setToken, logout, isLoading }}>
            {children}
        </stateContext.Provider>
    );
};

export const useStateContext = () => useContext(stateContext);