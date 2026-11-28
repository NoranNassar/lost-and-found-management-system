import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./auth.css";

// Mirrors the backend rules in schemas/user.py. The server is still the source of truth.
function validate({ fullName, email, password, confirm }) {
  const errors = {};
  if (fullName.trim().length < 2) errors.fullName = "Enter your full name.";
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = "Enter a valid email address.";
  if (password.length < 8) errors.password = "Use at least 8 characters.";
  else if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password))
    errors.password = "Include an uppercase letter, a lowercase letter, and a number.";
  if (confirm !== password) errors.confirm = "Passwords don't match.";
  return errors;
}

function Field({ id, label, error, hint, ...props }) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...props} />
      {error ? <p id={`${id}-error`} className="auth-field-error">{error}</p>
             : hint && <p id={`${id}-hint`} className="auth-hint">{hint}</p>}
    </div>
  );
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirm: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const errors = validate(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setSubmitting(true);
    try {
      await register({ fullName: form.fullName.trim(), email: form.email.trim(), password: form.password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.status === 409 ? "An account with this email already exists. Try logging in." : err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1>Create your account</h1>
        
        {error && <div className="auth-error" role="alert">{error}</div>}

        <form onSubmit={onSubmit} noValidate>
          <Field id="fullName" label="Full name" autoComplete="name" value={form.fullName}
                 onChange={update} error={fieldErrors.fullName} />
          <Field id="email" label="University email" type="email" autoComplete="email" placeholder="you@university.edu" value={form.email}
                 onChange={update} error={fieldErrors.email} />
          <Field id="password" label="Password" type="password" autoComplete="new-password" value={form.password}
                 onChange={update} error={fieldErrors.password}
                 hint="At least 8 characters with upper and lower case letters and a number." />
          <Field id="confirm" label="Confirm password" type="password" autoComplete="new-password"
                 value={form.confirm} onChange={update} error={fieldErrors.confirm} />
          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="auth-switch">Already registered? <Link to="/login">Log in</Link></p>
      </div>
    </main>
  );
}
