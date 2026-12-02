import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../api/auth.js";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const user = await loginUser({
        username: username.trim(),
        password,
      });

      onLogin(user);
      navigate("/search");
    } catch (err) {
      setError(err.message || "Unable to log in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h2>Log In</h2>

      <p>Log in to create and participate in study groups.</p>

      <form onSubmit={handleSubmit}>
        <fieldset disabled={loading}>
          <div>
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              maxLength={50}
              required
            />
          </div>

          <div>
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              maxLength={128}
              required
            />
          </div>

          <button type="submit">
            {loading ? "Logging in..." : "Log In"}
          </button>
        </fieldset>
      </form>

      {error && <p role="alert">{error}</p>}

      <p>
        Don't have an account?{" "}
        <Link to="/register">Register here</Link>
      </p>
    </main>
  );
}
