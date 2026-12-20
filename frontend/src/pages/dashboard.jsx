
import { useEffect, useState } from "react";
import {
  getItems,
  getMatchesForItems,
} from "../api";
import "./dashboard.css";

function formatDate(value) {
  if (!value) return "N/A";

  return new Date(`${value}T00:00:00`).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );
}

function Dashboard() {
  const [items, setItems] = useState([]);
  const [matches, setMatches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [matchingError, setMatchingError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");
        setMatchingError("");

        const data = await getItems({
          sort: "newest",
          limit: 100,
        });

        if (cancelled) return;

        const activeItems = Array.isArray(data)
          ? data.filter((item) => item.status === "active")
          : [];

        setItems(activeItems);

        // Fetch matching results from Member 4's backend.
        const result = await getMatchesForItems(activeItems);

        if (cancelled) return;

        setMatches(result.matches);

        if (result.failedItemIds.length > 0) {
          setMatchingError(
            "Some matching results could not be loaded from the backend."
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load dashboard.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  const lostItems = items.filter(
    (item) => item.report_type === "lost"
  );

  const foundItems = items.filter(
    (item) => item.report_type === "found"
  );

  const recentReports = [...items]
    .sort(
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    )
    .slice(0, 4);

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <span>MY ACCOUNT</span>
        <h1>Student Dashboard</h1>
        <p>Welcome to your personal FindIt dashboard!</p>
      </div>

      {loading && <p>Loading dashboard...</p>}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {!loading && !error && (
        <>
          <div className="dashboard-stats">
            <div className="dashboard-stat">
              <h3>Lost Items</h3>
              <p>{lostItems.length}</p>
            </div>

            <div className="dashboard-stat">
              <h3>Found Items</h3>
              <p>{foundItems.length}</p>
            </div>

            <div className="dashboard-stat">
              <h3>Suggested Matches</h3>
              <p>{matches.length}</p>
            </div>
          </div>

          <section className="dashboard-reports">
            <h2>Recent Reports</h2>

            <div className="reports-container">
              {recentReports.length === 0 ? (
                <p>No reports available.</p>
              ) : (
                recentReports.map((report) => (
                  <div
                    className="report-card"
                    key={report.id}
                  >
                    <span
                      className={`report-type ${report.report_type}`}
                    >
                      {report.report_type}
                    </span>

                    <h3>{report.title}</h3>
                    <p>Category: {report.category}</p>
                    <p>Location: {report.location}</p>
                    <p>Date: {formatDate(report.event_date)}</p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="dashboard-matches">
            <h2>Suggested Matches</h2>

            {matchingError && (
              <p className="error-message">{matchingError}</p>
            )}

            <div className="matches-container">
              {matches.length === 0 ? (
                <p>No suggested matches available.</p>
              ) : (
                matches.slice(0, 4).map((match) => (
                  <div
                    className="match-card"
                    key={`${match.lost.id}-${match.found.id}`}
                  >
                    <div className="match-info">
                      <h3>
                        {match.lost.title} ↔ {match.found.title}
                      </h3>

                      <p>
                        {match.lost.category} • {match.lost.location}
                      </p>

                      <span
                        className={`match-label ${
                          match.label === "High Potential Match"
                            ? "high"
                            : "possible"
                        }`}
                      >
                        {match.label}
                      </span>
                    </div>

                    <div className="match-score">
                      <strong>{match.score.toFixed(2)}%</strong>
                      <p>Match Score</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;
