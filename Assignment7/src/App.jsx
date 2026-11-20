import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Search from "./pages/Search";
import About from "./pages/About";

const App = () => {
  const [myProfiles, setMyProfiles] = useState([]);

  const addProfile = (profile) => {
    setMyProfiles([...myProfiles, { id: Date.now(), ...profile }]);
  };

  return (
    <>
      <Header title="Study Group Finder" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/profile" element={<Profile onSave={addProfile} />} />
        <Route path="/search" element={<Search extraProfiles={myProfiles} />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </>
  );
};

export default App;