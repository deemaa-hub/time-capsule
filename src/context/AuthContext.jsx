import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { watchAuthState } from '../utils/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [, setVersion] = useState(0);

  useEffect(() => {
    const unsubscribe = watchAuthState((user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const refreshUser = useCallback(() => {
    setVersion((v) => v + 1);
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, refreshUser }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}