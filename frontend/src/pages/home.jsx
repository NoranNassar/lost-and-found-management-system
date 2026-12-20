
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./home.css";
import { getItems, getStatistics } from "../api";

const categories = [
  { name: "Electronics", icon: "📱" },
  { name: "Bags", icon: "🎒" },
  { name: "Accessories", icon: "⌚" },
  { name: "Books", icon: "📚" },
  { name: "Clothing", icon: "👕" },
  { name: "Keys", icon: "🔑" },
  { name: "Documents", icon: "🪪" },
  { name: "Other", icon: "📦" },
];

function getItemIcon(category) {
  const found = categories.find(
    (item) =>
      item.name.toLowerCase() === (category || "").toLowerCase()
  );

  return found ? found.icon : "📦";
}

function Home() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [currentFilters, setCurrentFilters] = useState({});

  const [statistics, setStatistics] = useState({
    total_lost: 0,
    total_found: 0,
    total_resolved: 0,
  });

  async function loadItems(filters = {}, limit = 5, updateFilters = true) {
    try {
      setLoading(true);
      setError("");

      if (updateFilters) {
        setCurrentFilters(filters);
        setShowAll(false);
      }

      const data = await getItems({
        sort: "newest",
        limit,
        ...filters,
      });

      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Could not load recent reports.");
    } finally {
      setLoading(false);
    }
  }

  async function loadStatistics() {
    try {
      const data = await getStatistics();

      setStatistics({
        total_lost: data.total_lost ?? 0,
        total_found: data.total_found ?? 0,
        total_resolved: data.total_resolved ?? 0,
      });
    } catch (err) {
      console.error("Could not load statistics:", err);
    }
  }

  useEffect(() => {
    loadItems();
    loadStatistics();
  }, []);

  function handleSearch(event) {
    event.preventDefault();

    loadItems(
      keyword.trim() ? { keyword: keyword.trim() } : {}
    );
  }

  function handleCategory(category) {
    setKeyword("");
    loadItems({ category });
  }

  async function handleSeeAll() {
    const nextShowAll = !showAll;

    setShowAll(nextShowAll);

    await loadItems(
      currentFilters,
      nextShowAll ? 100 : 5,
      false
    );
  }

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1>
            Lost something?
            <br />
            Let's help you find it.
          </h1>

          <p>
            Report what you lost, publish what you found,
            and get matched with the person on campus
            looking for the same thing.
          </p>

          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder='Search "black phone", "ID card"...'
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />

            <button type="submit">Search</button>
          </form>

          <div className="category-container">
            {categories.map((category) => (
              <button
                type="button"
                className="category-card"
                key={category.name}
                onClick={() => handleCategory(category.name)}
              >
                {category.icon} {category.name}
              </button>
            ))}
          </div>

          <div className="hero-buttons">
            <Link to="/dashboard" className="primary-button">
              Report Lost Item
            </Link>

            <a href="#recent-items" className="secondary-button">
              Browse Items
            </a>
          </div>
        </div>
      </section>

      <section className="statistics">
        <div className="stat-card">
          <h2>{statistics.total_lost}</h2>
          <p>Items reported lost</p>
        </div>

        <div className="stat-card">
          <h2>{statistics.total_found}</h2>
          <p>Items found</p>
        </div>

        <div className="stat-card">
          <h2>{statistics.total_resolved}</h2>
          <p>Returned to owners</p>
        </div>
      </section>

      <section className="recent-items" id="recent-items">
        <div className="recent-heading">
          <h2>Recently reported</h2>

          <button
            type="button"
            className="see-all-button"
            onClick={handleSeeAll}
          >
            {showAll ? "Show recent" : "See all"}
          </button>
        </div>

        {loading && <p>Loading reports...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && items.length === 0 && (
          <p>No reports available yet.</p>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="items-container">
            {items.map((item) => (
              <div className="item-card" key={item.id}>
                <div className="item-image">
                  <span>{getItemIcon(item.category)}</span>

                  <span
                    className={`item-type ${(
                      item.report_type || ""
                    ).toLowerCase()}`}
                  >
                    {item.report_type?.toUpperCase()}
                  </span>
                </div>

                <div className="item-details">
                  <span className="item-id">
                    LF-{String(item.id).padStart(4, "0")}
                  </span>

                  <h3>{item.title}</h3>

                  <p>
                    {getItemIcon(item.category)} {item.category}
                    {" "} • 📍 {item.location}
                  </p>

                  <p>▣ {item.event_date}</p>

                  <button
                    type="button"
                    className="details-button"
                    onClick={() => setSelectedItem(item)}
                  >
                    View details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {selectedItem && (
        <div
          className="item-modal-overlay"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="item-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="item-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="item-modal-title">
              {selectedItem.title}
            </h2>

            <p>
              <strong>Report Type:</strong>{" "}
              {selectedItem.report_type}
            </p>

            <p>
              <strong>Category:</strong>{" "}
              {selectedItem.category}
            </p>

            <p>
              <strong>Color:</strong>{" "}
              {selectedItem.color || "Not specified"}
            </p>

            <p>
              <strong>Location:</strong>{" "}
              {selectedItem.location}
            </p>

            <p>
              <strong>Date:</strong>{" "}
              {selectedItem.event_date}
            </p>

            <p>
              <strong>Description:</strong>{" "}
              {selectedItem.description || "No description available."}
            </p>

            <button
              type="button"
              className="item-modal-close"
              onClick={() => setSelectedItem(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
