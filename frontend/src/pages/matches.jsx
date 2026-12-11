
import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { getMatches } from "../api";
import "./matches.css";

function Matches() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const itemId = searchParams.get("itemId");

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMatches() {
      if (!itemId || !/^\d+$/.test(itemId)) {
        setError("No valid item was selected.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getMatches(itemId);
        setMatches(Array.isArray(data.matches) ? data.matches : []);
      } catch (err) {
        setError(
          "Unable to load potential matches. Please try again later."
        );
      } finally {
        setLoading(false);
      }
    }

    loadMatches();
  }, [itemId]);

  function getMatchType(score) {
    if (score >= 80) return "high";
    if (score >= 50) return "possible";
    return "low";
  }

  return (
    <main className="matches-page">
      <div className="matches-header">
        <span>FINDIT MATCHING SYSTEM</span>
        <h1>Suggested Matches</h1>
        <p>
          Potential matches for item #{itemId || "Unknown"}
        </p>
      </div>

      <div className="matches-container">
        {loading && (
          <p className="matches-message">Finding potential matches...</p>
        )}

        {!loading && error && (
          <p className="matches-error">{error}</p>
        )}

        {!loading && !error && matches.length === 0 && (
          <p className="matches-message">
            No potential matches found for this item.
          </p>
        )}

        {!loading &&
          !error &&
          matches.map((match) => (
            <div className="match-card" key={match.item_id}>
              <div className="match-card-header">
                <h3>Item #{match.item_id}</h3>

                <span
                  className={`match-status ${getMatchType(match.score)}`}
                >
                  {match.match_label}
                </span>
              </div>

              <div className="match-items">
                <div className="match-item">
                  <span>POTENTIAL MATCH</span>
                  <h3>{match.item_name}</h3>
                  <p>Category: {match.category}</p>
                  <p>Color: {match.color}</p>
                  <p>Location: {match.location}</p>
                  <p>Date: {match.date}</p>
                  <p>Description: {match.description}</p>
                </div>
              </div>

              <div className="match-score">
                <div className="score-info">
                  <span>Match Score</span>
                  <strong>{Number(match.score).toFixed(2)}%</strong>
                </div>

                <div className="score-bar">
                  <div
                    className="score-fill"
                    style={{
                      width: `${Math.min(100, Math.max(0, match.score))}%`,
                    }}
                  ></div>
                </div>
              </div>

              {match.score_breakdown && (
                <div className="score-breakdown">
                  <h4>Similarity Breakdown</h4>

                  {Object.entries(match.score_breakdown).map(
                    ([attribute, score]) => (
                      <p key={attribute}>
                        <span>{attribute}</span>
                        <strong>{Number(score).toFixed(1)}%</strong>
                      </p>
                    )
                  )}
                </div>
              )}
            </div>
          ))}

        <button
          type="button"
          className="details-btn"
          onClick={() => navigate("/browse")}
        >
          Back to Browse
        </button>
      </div>
    </main>
  );
}

export default Matches;
