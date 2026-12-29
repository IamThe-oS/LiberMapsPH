import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { ExplorePage } from './pages/ExplorePage';
import { AuthPage } from './pages/AuthPage';
import { LibraryFormPage } from './pages/LibraryFormPage';

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <main className="flex-1 flex items-center justify-center text-xs text-ink-3">
        Checking session...
      </main>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="h-screen flex flex-col overflow-hidden bg-canvas text-ink">
            <Navbar />
            <Routes>
              <Route path="/" element={<ExplorePage />} />
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/register" element={<AuthPage mode="register" />} />
              <Route
                path="/libraries/new"
                element={
                  <ProtectedRoute>
                    <LibraryFormPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/libraries/:id/edit"
                element={
                  <ProtectedRoute>
                    <LibraryFormPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
