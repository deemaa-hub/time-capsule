import { useAuth } from '../context/AuthContext';
import Home from './pages/Home';
import Landing from './pages/Landing';

export default function RootRoute() {
  const { currentUser } = useAuth();
  return currentUser ? <Home /> : <Landing />;
}