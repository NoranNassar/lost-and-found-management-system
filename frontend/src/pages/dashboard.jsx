
import { useEffect, useState } from "react";
import "./dashboard.css";

const API_URL = "http://127.0.0.1:8000/api/items/";

function calculateScore(lost, found) {
  let score = 0;

  if (lost.category?.toLowerCase() === found.category?.toLowerCase()) {
    score += 35;
  }

  if (lost.color?.toLowerCase() === found.color?.toLowerCase()) {
    score += 25;
  }

  if (lost.location?.toLowerCase() === found.location?.toLowerCase()) {
    score += 20;
  }

  const words1 = new Set(
    (lost.description || "").toLowerCase().split(/\W+/).filter(w => w.length > 2)
  );

  const words2 = new Set(
    (found.description || "").toLowerCase().split(/\W+/).filter(w => w.length > 2)
  );

  const common = [...words1].filter(w => words2.has(w)).length;
  const total = new Set([...words1, ...words2]).size;

  if (total > 0) score += Math.round((common / total) * 10);

  if (lost.event_date && found.event_date) {
    const days = Math.abs(
      new Date(lost.event_date) - new Date(found.event_date)
    ) / 86400000;

    if (days <= 1) score += 10;
    else if (days <= 3) score += 7;
    else if (days <= 7) score += 4;
  }

  return Math.min(score, 100);
}

function generateMatches(items) {
  const lost = items.filter(
    item => item.report_type === "lost" && item.status === "active"
  );

  const found = items.filter(
    item => item.report_type === "found" && item.status === "active"
  );

  const results = [];

  lost.forEach(l => {
    found.forEach(f => {
      const score = calculateScore(l, f);

      if (score >= 40) {
        results.push({ lost: l, found: f, score });
      }
    });
  });

  return results.sort((a, b) => b.score - a.score);
}

function Dashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(API_URL)
      .then(response => {
        if (!response.ok) throw new Error("Failed to load reports");
        return response.json();
      })
      .then(data => setItems(Array.isArray(data) ? data : []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const activeItems = items.filter(item => item.status === "active");
  const lostItems = activeItems.filter(item => item.report_type === "lost");
  const foundItems = activeItems.filter(item => item.report_type === "found");
  const matches = generateMatches(activeItems);

  const recentReports = [...activeItems]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 4);

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <span>MY ACCOUNT</span>
        <h1>Student Dashboard</h1>
        <p>Welcome to your personal FindIt dashboard!</p>
      </div>

      {loading && <p>Loading dashboard...</p>}
      {error && <p className="error-message">{error}</p>}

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
                recentReports.map(report => (
                  <div className="report-card" key={report.id}>
                    <span className={`report-type ${report.report_type}`}>
                      {report.report_type}
                    </span>
                    <h3>{report.title}</h3>
                    <p>Category: {report.category}</p>
                    <p>Location: {report.location}</p>
                    <p>Date: {report.event_date}</p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="dashboard-matches">
            <h2>Suggested Matches</h2>

            <div className="matches-container">
              {matches.length === 0 ? (
                <p>No suggested matches available.</p>
              ) : (
                matches.slice(0, 4).map(match => (
                  <div
                    className="match-card"
                    key={`${match.lost.id}-${match.found.id}`}
                  >
                    <div className="match-info">
                      <h3>{match.lost.title} ↔ {match.found.title}</h3>
                      <p>{match.lost.category} • {match.lost.location}</p>
                      <span className={`match-label ${
                        match.score >= 70 ? "high" : "possible"
                      }`}>
                        {match.score >= 70
                          ? "High Potential Match"
                          : "Possible Match"}
                      </span>
                    </div>

                    <div className="match-score">
                      <strong>{match.score}%</strong>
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
