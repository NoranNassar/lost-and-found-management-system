
import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  getItems,
  getMatches,
  getMatchesForItems,
} from "../api";
import "./matches.css";

function Matches() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const itemId = searchParams.get("itemId");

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

        if (itemId) {
          if (!/^\d+$/.test(itemId)) {
            throw new Error("No valid item was selected.");
          }

          const data = await getMatches(itemId);

          if (!cancelled) {
            setMatches(
              Array.isArray(data.matches) ? data.matches : []
            );
          }
        } else {
          const items = await getItems({
            sort: "newest",
            limit: 100,
          });

          const activeItems = Array.isArray(items)
            ? items.filter((item) => item.status === "active")
            : [];

          const result = await getMatchesForItems(activeItems);

          if (!cancelled) {
            setMatches(result.matches);

            if (result.failedItemIds.length > 0) {
              setMatchingError(
                "Some matching results could not be loaded from the backend."
              );
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.message || "Unable to load suggested matches."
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
  }, [itemId]);

  function getMatchType(score) {
    if (score >= 80) return "high";
    if (score >= 50) return "possible";
    return "low";
  }

  function getScore(match) {
    const score = Number(match.score);
    return Number.isFinite(score) ? score : 0;
  }

  return (
    <main className="matches-page">
      <div className="matches-header">
        <span>FINDIT MATCHING SYSTEM</span>

        <h1>Suggested Matches</h1>

        <p>
          {itemId
            ? `Potential matches for item #${itemId}`
            : "Potential matches between Lost and Found reports"}
        </p>
      </div>

      <div className="matches-container">
        {loading && (
          <p className="matches-message">
            Finding potential matches...
          </p>
        )}

        {!loading && error && (
          <p className="matches-error">{error}</p>
        )}

        {!loading && !error && matchingError && (
          <p className="matches-error">{matchingError}</p>
        )}

        {!loading && !error && matches.length === 0 && (
          <p className="matches-message">
            No potential matches found.
          </p>
        )}

        {!loading &&
          !error &&
          matches.map((match, index) => {
            const score = getScore(match);
            const label =
              match.match_label ||
              match.label ||
              "Possible Match";

            const breakdown =
              match.score_breakdown ||
              match.scoreBreakdown ||
              match.breakdown;

            return (
              <div
                className="match-card"
                key={
                  itemId
                    ? match.item_id
                    : `${match.lost.id}-${match.found.id}`
                }
              >
                <div className="match-card-header">
                  <h3>
                    {itemId
                      ? `Item #${match.item_id}`
                      : `Match #${index + 1}`}
                  </h3>

                  <span
                    className={`match-status ${getMatchType(score)}`}
                  >
                    {label}
                  </span>
                </div>

                <div className="match-items">
                  {itemId ? (
                    <div className="match-item">
                      <span>POTENTIAL MATCH</span>
                      <h3>{match.item_name}</h3>
                      <p>Category: {match.category}</p>
                      <p>Color: {match.color}</p>
                      <p>Location: {match.location}</p>
                      <p>Date: {match.date}</p>
                      <p>Description: {match.description}</p>
                    </div>
                  ) : (
                    <>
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
                    </>
                  )}
                </div>

                <div className="match-score">
                  <div className="score-info">
                    <span>Match Score</span>
                    <strong>{score.toFixed(2)}%</strong>
                  </div>

                  <div className="score-bar">
                    <div
                      className="score-fill"
                      style={{
                        width: `${Math.min(100, Math.max(0, score))}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {breakdown && (
                  <div className="score-breakdown">
                    <h4>Similarity Breakdown</h4>

                    {Object.entries(breakdown).map(
                      ([attribute, value]) => (
                        <p key={attribute}>
                          <span>{attribute}</span>
                          <strong>
                            {Number(value).toFixed(1)}%
                          </strong>
                        </p>
                      )
                    )}
                  </div>
                )}
              </div>
            );
          })}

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
