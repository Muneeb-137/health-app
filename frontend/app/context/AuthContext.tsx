import React, { createContext, useContext, useState } from 'react';

type AuthContextType = {
  isAuthenticated: boolean;
  userID: string | null;
  name: string | null;
  role: string | null;
  email: string | null;
  login: (user: { id: string; name: string; email: string; role: string }) => void;
  logout: () => void;
  
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role , setRole] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null); //state to store user's email
  const [userID, setUserID] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);

  //login function sets email, role, and updates auth state
  const login = (user: { id: string; name: string; email: string; role: string }) => {
    setIsAuthenticated(true);
    setUserID(user.id);
    setName(user.name);
    setEmail(user.email);
    setRole(user.role);
    console.log("email and Role stored in AuthContext:", email, role);
  };

  const logout = () => {
    setIsAuthenticated(false);
    setRole(null);
    setEmail(null);
    setUserID(null);
    setName(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, userID, name, role, email, login, logout }}>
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
