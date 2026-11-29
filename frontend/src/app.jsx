
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Browse from "./browse/Browse";
import Navbar from "./components/navbar";
import Footer from "./components/footer";

import Home from "./pages/home";
import Dashboard from "./pages/dashboard";
import Matches from "./pages/matches";

function App() {
  return (
    <BrowserRouter>
      <div>
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/matches" element={<Matches />} />
        </Routes>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
