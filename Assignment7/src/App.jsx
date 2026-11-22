import './App.css';
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Search from "./pages/Search";
import About from "./pages/About";
import { createProfile } from "./api/profiles.js";

const App = () => {
  return (
    <>
      <Header title="Study Group Finder" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/profile"
          element={<Profile onSave={createProfile} />}
        />
        <Route path="/search" element={<Search />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </>
  );
};

export default App;