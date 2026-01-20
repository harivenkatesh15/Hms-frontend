import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || '');
    const [loading, setLoading] = useState(true); 

    useEffect(() => {
        
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');
        
        if (storedToken && storedUser) {
            try {
                
                setUser(JSON.parse(storedUser));
                setToken(storedToken);
            } catch (error) {
                console.error("Failed to parse user data:", error);
                localStorage.clear();
            }
        }
        setLoading(false); 
    }, []);

   
    const login = (userData, newToken) => {
        
        setToken(newToken);
        setUser(userData);

        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData)); 
    };

    
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user'); 
        setToken('');
        setUser(null);
        
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading }}>
            {/* Don't render children until we know if user is logged in */}
            {!loading && children}
        </AuthContext.Provider>
    );
};