import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchMe, loginUser, logoutUser, registerUser } from "../api/authApi";

const TOKEN_KEY = "lf_token";
const AuthContext = createContext(null);

// Read the expiry time (ms) from the JWT so the UI logs out exactly when the token dies.
function tokenExpiry(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload.exp * 1000;
  } catch { return null; }
}

const readToken = () => {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
};
const writeToken = (t) => {
  try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(readToken())); // true while restoring a saved session

  const clearSession = useCallback(() => {
    writeToken(null);
    setToken(null);
    setUser(null);
  }, []);

  // Restore the session on page load.
  useEffect(() => {
    if (!token || user) { setLoading(false); return; }
    let cancelled = false;
    fetchMe(token)
      .then((u) => !cancelled && setUser(u))
      .catch(() => !cancelled && clearSession())
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [token, user, clearSession]);

  // Auto-logout when the token expires (tokens last 3 hours at most).
  useEffect(() => {
    if (!token) return;
    const exp = tokenExpiry(token);
    if (!exp) return;
    const ms = exp - Date.now();
    if (ms <= 0) { clearSession(); return; }
    const id = setTimeout(clearSession, ms);
    return () => clearTimeout(id);
  }, [token, clearSession]);

  const login = useCallback(async (email, password) => {
    const { access_token } = await loginUser({ email, password });
    const me = await fetchMe(access_token);
    writeToken(access_token);
    setToken(access_token);
    setUser(me);
    return me;
  }, []);

  const register = useCallback(async ({ fullName, email, password }) => {
    await registerUser({ full_name: fullName, email, password });
    return login(email, password);
  }, [login]);

  const logout = useCallback(async () => {
    try { if (token) await logoutUser(token); } catch { /* token may already be expired */ }
    clearSession();
  }, [token, clearSession]);

  const value = useMemo(
    () => ({ user, token, loading, isAuthenticated: Boolean(user), login, register, logout }),
    [user, token, loading, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
