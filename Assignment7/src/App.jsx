import "./App.css";
import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Header from "./components/Header";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Search from "./pages/Search";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./pages/Register";

import { createProfile } from "./api/profiles.js";
import {
  fetchCurrentUser,
  logoutUser,
} from "./api/auth.js";

const App = () => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function checkSession() {
      try {
        const currentUser = await fetchCurrentUser(
          controller.signal
        );

        if (!controller.signal.aborted) {
          setUser(currentUser);
        }
      } catch {
        if (!controller.signal.aborted) {
          setAuthError("Unable to verify your login session.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setAuthLoading(false);
        }
      }
    }

    checkSession();

    return () => controller.abort();
  }, []);

  function handleLogin(authenticatedUser) {
    setUser(authenticatedUser);
    setAuthError("");
  }

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setAuthError("");

    try {
      await logoutUser();
      setUser(null);
    } catch (error) {
      setAuthError(error.message || "Unable to log out.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <>
      <Header
        title="Study Group Finder"
        user={user}
        onLogout={handleLogout}
        authLoading={authLoading}
        loggingOut={loggingOut}
      />

      {authError && <p role="alert">{authError}</p>}

      {authLoading ? (
        <p>Checking authentication...</p>
      ) : (
        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/profile"
            element={
              user
                ? <Profile onSave={createProfile} />
                : <Navigate to="/login" replace />
            }
          />

          <Route
            path="/search"
            element={
              <Search
                key={user?.id ?? "guest"}
                user={user}
              />
            }
          />

          <Route path="/about" element={<About />} />

          <Route
            path="/login"
            element={
              user
                ? <Navigate to="/search" replace />
                : <Login onLogin={handleLogin} />
            }
          />

          <Route
            path="/register"
            element={
              user
                ? <Navigate to="/profile" replace />
                : <Register onLogin={handleLogin} />
            }
          />
        </Routes>
      )}
    </>
  );
};

export default App;