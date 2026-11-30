
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/navbar";
import Footer from "./components/footer";

import Home from "./pages/home";
import Dashboard from "./pages/dashboard";
import Matches from "./pages/matches";
import Browse from "./browse/Browse";

import { AuthProvider } from "./context/AuthContext";
import {
  ProtectedRoute,
  GuestRoute,
} from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div>
          <Navbar />

          <Routes>
            {/* Homepage */}
            <Route path="/" element={<Home />} />

            {/* Browse Reports */}
            <Route path="/browse" element={<Browse />} />

            {/* Authentication Pages */}
            <Route element={<GuestRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Protected Dashboard */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>

            {/* Suggested Matches */}
            <Route path="/matches" element={<Matches />} />
          </Routes>

          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
