import { Routes, Route } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import RootRoute from './components/RootRoute';
import Signup from './components/pages/Signup';
import Login from './components/pages/Login';
import CreateCapsule from './components/pages/CreateCapsule';
import MyCapsules from './components/pages/MyCapsules';
import CapsuleDetail from './components/pages/CapsuleDetail';
import EditCapsule from './components/pages/EditCapsule';
import SharedView from './components/pages/SharedView';
import Settings from './components/pages/Settings';
import NotFound from './components/pages/NotFound';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<RootRoute />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/view/:id" element={<SharedView />} />

          <Route
            path="/create"
            element={
              <ProtectedRoute>
                <CreateCapsule />
              </ProtectedRoute>
            }
          />
          <Route
            path="/capsules"
            element={
              <ProtectedRoute>
                <MyCapsules />
              </ProtectedRoute>
            }
          />
          <Route
            path="/capsules/:id"
            element={
              <ProtectedRoute>
                <CapsuleDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/capsules/:id/edit"
            element={
              <ProtectedRoute>
                <EditCapsule />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}