
import { useEffect, useState } from "react";
import { getItems } from "../api";
import "./matches.css";

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function calculateScore(lost, found) {
  let score = 0;

  if (
    normalize(lost.category) &&
    normalize(lost.category) === normalize(found.category)
  ) {
    score += 35;
  }

  if (
    normalize(lost.color) &&
    normalize(lost.color) === normalize(found.color)
  ) {
    score += 25;
  }

  if (
    normalize(lost.location) &&
    normalize(lost.location) === normalize(found.location)
  ) {
    score += 20;
  }

  const words1 = new Set(
    normalize(lost.description)
      .split(/\W+/)
      .filter((word) => word.length > 2)
  );

  const words2 = new Set(
    normalize(found.description)
      .split(/\W+/)
      .filter((word) => word.length > 2)
  );

  const common = [...words1].filter((word) => words2.has(word)).length;
  const total = new Set([...words1, ...words2]).size;

  if (total > 0) {
    score += Math.round((common / total) * 10);
  }

  if (lost.event_date && found.event_date) {
    const days =
      Math.abs(
        new Date(lost.event_date) - new Date(found.event_date)
      ) / 86400000;

    if (days <= 1) score += 10;
    else if (days <= 3) score += 7;
    else if (days <= 7) score += 4;
  }

  return Math.min(score, 100);
}

function generateMatches(items) {
  const lostItems = items.filter(
    (item) => item.report_type === "lost" && item.status === "active"
  );

  const foundItems = items.filter(
    (item) => item.report_type === "found" && item.status === "active"
  );

  const results = [];

  lostItems.forEach((lost) => {
    foundItems.forEach((found) => {
      const score = calculateScore(lost, found);

      if (score >= 40) {
        results.push({ lost, found, score });
      }
    });
  });

  return results.sort((a, b) => b.score - a.score);
}

function Matches() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadItems() {
      try {
        const data = await getItems({
          sort: "newest",
          limit: 100,
        });

        setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        setError("Could not load suggested matches.");
      } finally {
        setLoading(false);
      }
    }

    loadItems();
  }, []);

  const matches = generateMatches(items);

  return (
    <div className="matches-page">
      <div className="matches-header">
        <span>FINDIT MATCHING SYSTEM</span>
        <h1>Suggested Matches</h1>
        <p>
          We found some items that may match your lost or found belongings.
        </p>
      </div>

      <div className="matches-container">
        {loading && <p>Loading suggested matches...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && matches.length === 0 && (
          <p>No suggested matches found yet.</p>
        )}

        {!loading &&
          !error &&
          matches.map((match, index) => (
            <div
              className="match-card"
              key={`${match.lost.id}-${match.found.id}`}
            >
              <div className="match-card-header">
                <h3>Match #{index + 1}</h3>

                <span
                  className={`match-status ${
                    match.score >= 70 ? "high" : "possible"
                  }`}
                >
                  {match.score >= 70
                    ? "High Potential Match"
                    : "Possible Match"}
                </span>
              </div>

              <div className="match-items">
                <div className="match-item">
                  <span>LOST ITEM</span>
                  <h3>{match.lost.title}</h3>
                  <p>{match.lost.category}</p>
                  <small>
                    {match.lost.color} - {match.lost.location}
                  </small>
                </div>

                <div className="match-arrow">↔</div>

                <div className="match-item">
                  <span>FOUND ITEM</span>
                  <h3>{match.found.title}</h3>
                  <p>{match.found.category}</p>
                  <small>
                    {match.found.color} - {match.found.location}
                  </small>
                </div>
              </div>

              <div className="match-score">
                <div className="score-info">
                  <span>Match Score</span>
                  <strong>{match.score}%</strong>
                </div>

                <div className="score-bar">
                  <div
                    className="score-fill"
                    style={{ width: `${match.score}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default Matches;
