import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./LogoutButton.css";

/** Drop this anywhere (e.g. the navbar) for a signed-in user: <LogoutButton /> */
export default function LogoutButton({ className = "" }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    await logout(); // revokes the token on the server, then clears the saved session
    navigate("/login", { replace: true });
  }

  return (
    <button type="button" className={`logout-btn ${className}`} onClick={handleClick} disabled={busy}>
      {busy ? "Logging out…" : "Log out"}
    </button>
  );
}
