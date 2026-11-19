import { NavLink } from "react-router-dom";

const Header = ({ title }) => {
  return (
    <header className="header">
      <h1>{title}</h1>
      <nav>
        <NavLink to="/">Home</NavLink> |{" "}
        <NavLink to="/profile">Profile</NavLink> |{" "}
        <NavLink to="/search">Search</NavLink> |{" "}
        <NavLink to="/about">About</NavLink>
      </nav>
    </header>
  );
};

export default Header;