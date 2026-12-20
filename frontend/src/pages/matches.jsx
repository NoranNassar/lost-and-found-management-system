
import { useEffect, useState } from "react";
import {
  getItems,
  getMatchesForItems,
} from "../api";
import "./matches.css";

function Matches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [matchingError, setMatchingError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadMatches() {
      try {
        setLoading(true);
        setError("");
        setMatchingError("");

        const items = await getItems({
          sort: "newest",
          limit: 100,
        });

        const activeItems = Array.isArray(items)
          ? items.filter((item) => item.status === "active")
          : [];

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
          setError(
            err.message || "Could not load suggested matches."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMatches();

    return () => {
      cancelled = true;
    };
  }, []);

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

        {error && (
          <p className="error-message">{error}</p>
        )}

        {!loading && !error && matchingError && (
          <p className="error-message">{matchingError}</p>
        )}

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
                    match.label === "High Potential Match"
                      ? "high"
                      : "possible"
                  }`}
                >
                  {match.label}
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
                  <strong>{match.score.toFixed(2)}%</strong>
                </div>

                <div className="score-bar">
                  <div
                    className="score-fill"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, match.score)
                      )}%`,
                    }}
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
