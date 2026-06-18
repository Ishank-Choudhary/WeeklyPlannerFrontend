import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { useState } from "react";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/dashboard";
import WeeklyPlanner from "./pages/weekly";
import NotesPage from "./pages/notes";
import LoginPage from "./pages/login";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem("isAuthenticated") === "true",
  );

  // Temporary development-only auth. Replace with real authentication before production.
  function handleLogin(email, password) {
    if (email.trim() !== "admin" || password !== "password") return false;
    localStorage.setItem("isAuthenticated", "true");
    setIsAuthenticated(true);
    return true;
  }

  function handleLogout() {
    localStorage.removeItem("isAuthenticated");
    setIsAuthenticated(false);
  }

  function ProtectedRoute({ children }) {
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return children;
  }

  return (
    <BrowserRouter>
      <Navbar isAuthenticated={isAuthenticated} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />} />
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage onLogin={handleLogin} />}
        />
        <Route
          path="/dashboard"
          element={(
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/weekly"
          element={(
            <ProtectedRoute>
              <WeeklyPlanner />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/notes"
          element={(
            <ProtectedRoute>
              <NotesPage />
            </ProtectedRoute>
          )}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
