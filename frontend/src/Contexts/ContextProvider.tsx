import { createContext, useContext, useState} from "react";

import type {ReactNode} from 'react';
interface StateContextType {
    user: null | any; // Replace 'any' with your user type
    setUser: (user: any) => void; // Replace 'any' with your user type
}

const stateContext = createContext<StateContextType>({
    user: null, // Default value
    setUser: () => {},
});

interface ContextProviderProps {
    children: ReactNode;
}

export const ContextProvider = ({ children }: ContextProviderProps) => {
    const [user, setUser] = useState('pj'); // Example user state
    
    

    return (
        <stateContext.Provider value={{ user, setUser }}>
            {children}
        </stateContext.Provider>
    );
};

export const useStateContext = () => useContext(stateContext);