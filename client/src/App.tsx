import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

// Import pages
import LandingPage from '@pages/LandingPage';
import DashboardPage from '@pages/DashboardPage';
import PlayPage from '@pages/PlayPage';
import AnalysisPage from '@pages/AnalysisPage';
import TournamentPage from '@pages/TournamentPage';
import TournamentsPage from '@pages/TournamentsPage';
import ProfilePage from '@pages/ProfilePage';
import SettingsPage from '@pages/SettingsPage';
import GamePage from '@pages/GamePage';
import LoginPage from '@pages/LoginPage';
import RegisterPage from '@pages/RegisterPage';
import LegendsPage from '@pages/LegendsPage';
import NotFoundPage from '@pages/NotFoundPage';

// Import components
import Navbar from '@components/layout/Navbar';
import Sidebar from '@components/layout/Sidebar';
import LoadingScreen from '@components/ui/LoadingScreen';
import CookieNotice from '@components/ui/CookieNotice';
import UpdateNotification from '@components/ui/UpdateNotification';

// Import stores and services
import { useAuthStore } from '@store/authStore';
import { useUIStore } from '@store/uiStore';
import { useSocketStore } from '@store/socketStore';
import { authService } from '@services/authService';
import { socketService } from '@services/socketService';
import { themeService } from '@services/themeService';

// Import hooks
import { usePersistedState } from '@hooks/usePersistedState';

// Protected route component
interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Public route component (redirects auth users)
const PublicRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// Main App component
const App: React.FC = () => {
  const { 
    user, 
    isAuthenticated, 
    isLoading: authLoading, 
    initializeAuth 
  } = useAuthStore();
  
  const { 
    theme, 
    sidebarOpen, 
    isLoading: uiLoading, 
    initializeTheme 
  } = useUIStore();
  
  const { 
    isConnected, 
    connect, 
    disconnect 
  } = useSocketStore();

  // Initialize app state
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize theme first (synchronous)
        await initializeTheme();
        
        // Initialize authentication
        await initializeAuth();
        
        // Initialize other services
        await Promise.all([
          themeService.loadCustomThemes(),
        ]);
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    };

    initializeApp();
  }, [initializeAuth, initializeTheme]);

  // Connect socket when authenticated
  useEffect(() => {
    if (isAuthenticated && user && !isConnected) {
      connect();
    } else if (!isAuthenticated && isConnected) {
      disconnect();
    }

    return () => {
      if (isConnected) {
        disconnect();
      }
    };
  }, [isAuthenticated, user, isConnected, connect, disconnect]);

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    
    // Apply dark mode class
    if (theme.mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Apply chess theme CSS variables
    root.style.setProperty('--chess-light-square', theme.chess.lightSquare);
    root.style.setProperty('--chess-dark-square', theme.chess.darkSquare);
    root.style.setProperty('--chess-highlight', theme.chess.highlightColor);
    root.style.setProperty('--chess-last-move', theme.chess.lastMoveColor);
    root.style.setProperty('--chess-check', theme.chess.checkColor);
  }, [theme]);

  // Show loading screen during initial load
  if (authLoading || uiLoading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <AnimatePresence mode="wait">
        <Routes>
          {/* Public routes */}
          <Route
            path="/"
            element={
              <PublicRoute>
                <LandingPage />
              </PublicRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            }
          />

          {/* Protected routes with layout */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <DashboardPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/play"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <PlayPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/play/:gameId"
            element={
              <ProtectedRoute>
                <GamePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analysis"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AnalysisPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/tournaments"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <TournamentsPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/tournaments/:id"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <TournamentPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/legends"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <LegendsPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <ProfilePage />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/:username"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <ProfilePage />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <SettingsPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* Catch all route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>

      {/* Global UI components */}
      <CookieNotice />
      <UpdateNotification />
    </div>
  );
};

// App layout component for authenticated pages
interface AppLayoutProps {
  children: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { sidebarOpen } = useUIStore();

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-64 bg-white dark:bg-gray-800 shadow-lg"
          >
            <Sidebar />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default App;