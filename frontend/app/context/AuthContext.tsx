import React, { createContext, useContext, useState } from 'react';

type AuthContextType = {
  isAuthenticated: boolean;
  role: string | null;
  email: string | null;
  login: (email: string, role: string) => void; //login requires both email and role
  logout: () => void;
  
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role , setRole] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null); //state to store user's email

  //login function sets email, role, and updates auth state
  const login = (email: string, role: string) => {
    setIsAuthenticated(true);
    setEmail(email);
    setRole(role);
    console.log("🔍 Email and Role stored in AuthContext:", email, role);
  };

  const logout = () => {
    setIsAuthenticated(false);
    setRole(null);
    setEmail(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, role, email, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthProvider;
