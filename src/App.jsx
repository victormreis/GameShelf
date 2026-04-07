import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ShelfProvider }        from './context/ShelfContext';
import Navbar      from './components/Navbar/Navbar';
import Home        from './pages/Home/Home';
import GameDetail  from './pages/GameDetail/GameDetail';
import Shelf       from './pages/Shelf/Shelf';
import Stats       from './pages/Stats/Stats';
import Login       from './pages/Login/Login';

/* Redirects unauthenticated users to /login */
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

const AppRoutes = () => (
  <>
    <Navbar />
    <Routes>
      <Route path="/"         element={<Home />}       />
      <Route path="/game/:id" element={<GameDetail />} />
      <Route path="/login"    element={<Login />}      />
      <Route path="/shelf"    element={<ProtectedRoute><Shelf /></ProtectedRoute>} />
      <Route path="/stats"    element={<ProtectedRoute><Stats /></ProtectedRoute>} />
      <Route path="*"         element={<Navigate to="/" replace />} />
    </Routes>
  </>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <ShelfProvider>
        <AppRoutes />
      </ShelfProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
