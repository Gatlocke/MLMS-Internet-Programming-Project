import { NavLink } from "react-router-dom";

const Header = ({
  title,
  user,
  onLogout,
  authLoading,
  loggingOut,
}) => {
  return (
    <header className="header">
      <h1>{title}</h1>

      <nav>
        <NavLink to="/">Home</NavLink> |{" "}
        <NavLink to="/profile">Profile</NavLink> |{" "}
        <NavLink to="/search">Search</NavLink> |{" "}
        <NavLink to="/about">About</NavLink>

        {!authLoading && (
          user ? (
            <>
              {" | "}
              <span>Welcome, {user.username}</span>
              {" | "}
              <button
                type="button"
                onClick={onLogout}
                disabled={loggingOut}
              >
                {loggingOut ? "Logging out..." : "Log Out"}
              </button>
            </>
          ) : (
            <>
              {" | "}
              <NavLink to="/login">Log In</NavLink>
              {" | "}
              <NavLink to="/register">Register</NavLink>
            </>
          )
        )}
      </nav>
    </header>
  );
};

export default Header;