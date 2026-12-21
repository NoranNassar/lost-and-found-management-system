
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/navbar";
import Footer from "./components/footer";

import Home from "./pages/home";
import Browse from "./browse/Browse";
import Dashboard from "./pages/dashboard";
import Matches from "./pages/matches";
import ReportItem from "./pages/ReportItem";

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
            <Route path="/" element={<Home />} />

            <Route path="/browse" element={<Browse />} />

            <Route element={<GuestRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/report" element={<ReportItem />} />
            </Route>

            <Route path="/matches" element={<Matches />} />
          </Routes>

          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
