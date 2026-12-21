import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api/client";
import "./auth.css";
import "./report.css";

const CATEGORIES = ["Keys", "Bags", "Electronics", "Documents", "Accessories", "Books", "Clothing", "Other"];

const EMPTY_FORM = {
  report_type: "lost",
  title: "",
  category: "",
  color: "",
  location: "",
  event_date: "",
  description: "",
};

// Today's date as YYYY-MM-DD in the user's own timezone (used as the date picker's maximum).
function todayLocal() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

export default function ReportItem() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const isComplete = Object.values(form).every((value) => value.trim() !== "");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiFetch("/api/items/", { method: "POST", body: form });
      navigate("/dashboard", { state: { message: "Your report was submitted." } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card report-card">
        <h1>Report an item</h1>

        {error && <div className="auth-error" role="alert">{error}</div>}

        <form onSubmit={onSubmit} noValidate>
          <fieldset className="report-type">
            <legend>I have…</legend>
            <label>
              <input type="radio" name="report_type" value="lost"
                     checked={form.report_type === "lost"} onChange={update} />
              Lost an item
            </label>
            <label>
              <input type="radio" name="report_type" value="found"
                     checked={form.report_type === "found"} onChange={update} />
              Found an item
            </label>
          </fieldset>

          <div className="auth-field">
            <label htmlFor="title">Item name</label>
            <input id="title" name="title" maxLength={150} placeholder="e.g. Black leather wallet"
                   value={form.title} onChange={update} />
          </div>

          <div className="auth-field">
            <label htmlFor="category">Category</label>
            <select id="category" name="category" value={form.category} onChange={update}>
              <option value="">Choose a category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="auth-field">
            <label htmlFor="color">Color</label>
            <input id="color" name="color" maxLength={50} placeholder="e.g. Black"
                   value={form.color} onChange={update} />
          </div>

          <div className="auth-field">
            <label htmlFor="location">Where?</label>
            <input id="location" name="location" maxLength={200} placeholder="e.g. Main Library, 2nd floor"
                   value={form.location} onChange={update} />
          </div>

          <div className="auth-field">
            <label htmlFor="event_date">When?</label>
            <input id="event_date" name="event_date" type="date" max={todayLocal()}
                   value={form.event_date} onChange={update} />
          </div>

          <div className="auth-field">
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" rows={4} maxLength={2000}
                      placeholder="Brand, size, stickers, what was inside…"
                      value={form.description} onChange={update} />
            <p className="auth-hint">More detail helps the matching engine find it.</p>
          </div>

          <button className="auth-submit" type="submit" disabled={submitting || !isComplete}>
            {submitting ? "Submitting…" : "Submit report"}
          </button>
        </form>
      </div>
    </main>
  );
}
