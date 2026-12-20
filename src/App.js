import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "./components/Navbar.js";
import Footer from "./components/Footer.js";
import Home from "./pages/Home.js";
import Login from "./pages/Login.js";
import Dashboard from "./pages/Dashboard.js";
import Analyzer from "./pages/Analyzer.js";

const STORAGE_KEY = "careercompass_user";

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Root application router and session state container. */
function App() {
  const [user, setUser] = useState(loadStoredUser);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota/privacy-mode errors.
    }
  }, [user]);

  const handleLogout = () => setUser(null);

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-yellow-50">
        <Navbar user={user} onLogout={handleLogout} />

        <main className="flex-1 flex flex-col">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/login"
              element={!user ? <Login setUser={setUser} /> : <Navigate to="/dashboard" replace />}
            />
            <Route
              path="/dashboard"
              element={
                user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" replace />
              }
            />
            <Route
              path="/analyzer"
              element={user ? <Analyzer user={user} /> : <Navigate to="/login" replace />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;
