
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./home.css";
import { getItems } from "../api";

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
    (item) => item.name.toLowerCase() === (category || "").toLowerCase()
  );

  return found ? found.icon : "📦";
}

function Home() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");

  async function loadItems(filters = {}) {
    try {
      setLoading(true);
      setError("");

      const data = await getItems({
        sort: "newest",
        limit: 5,
        ...filters,
      });

      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Could not load recent reports.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  function handleSearch(event) {
    event.preventDefault();

    loadItems(
      keyword.trim() ? { keyword: keyword.trim() } : {}
    );
  }

  function handleCategory(category) {
    loadItems({ category });
  }

  return (
    <div className="home">

      {/* Hero Section */}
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

          {/* Search */}
          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder='Search "black phone", "ID card"...'
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />

            <button type="submit">Search</button>
          </form>

          {/* Categories */}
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

          {/* Hero Buttons */}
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

      {/* Statistics */}
      <section className="statistics">
        <div className="stat-card">
          <h2>133</h2>
          <p>Items reported lost</p>
        </div>

        <div className="stat-card">
          <h2>146</h2>
          <p>Items found</p>
        </div>

        <div className="stat-card">
          <h2>96</h2>
          <p>Returned to owners</p>
        </div>
      </section>

      {/* Recent Reports */}
      <section className="recent-items" id="recent-items">

        <div className="recent-heading">
          <h2>Recently reported</h2>
          <a href="#recent-items" className="see-all-button">
            See all
          </a>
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
                    className={`item-type ${
                      (item.report_type || "").toLowerCase()
                    }`}
                  >
                    {item.report_type}
                  </span>
                </div>

                <div className="item-details">
                  <span className="item-id">
                    LF-{String(item.id).padStart(4, "0")}
                  </span>

                  <h3>{item.title}</h3>

                  <p>
                    {getItemIcon(item.category)} {item.category}
                    {"  "} • 📍 {item.location}
                  </p>

                  <p>▣ {item.event_date}</p>

                  <button type="button" className="details-button">
                    View details
                  </button>
                </div>

              </div>
            ))}

          </div>
        )}

      </section>

    </div>
  );
}

export default Home;
