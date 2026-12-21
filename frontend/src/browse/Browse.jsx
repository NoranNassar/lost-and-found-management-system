import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getItems } from "../api";
import "./Browse.css";

function Browse() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({
    keyword: "",
    report_type: "",
    category: "",
    color: "",
    location: "",
    date_from: "",
    date_to: "",
    sort: "newest",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);

  // Pagination
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState(filters);

  const requestId = useRef(0);
  const pageSize = 10;

  async function loadItems(
    currentFilters = filters,
    currentPage = 1
  ) {
    const currentRequest = ++requestId.current;

    try {
      setLoading(true);
      setError("");

      const data = await getItems({
        ...currentFilters,
        page: currentPage,
        limit: pageSize,
      });

      const result = Array.isArray(data) ? data : [];

      let nextPageExists = false;

      // Check if another page exists
      if (result.length === pageSize) {
        const nextPageData = await getItems({
          ...currentFilters,
          page: currentPage + 1,
          limit: pageSize,
        });

        nextPageExists =
          Array.isArray(nextPageData) &&
          nextPageData.length > 0;
      }

      // Ignore outdated requests
      if (currentRequest === requestId.current) {
        setItems(result);
        setPage(currentPage);
        setHasNextPage(nextPageExists);
        setAppliedFilters(currentFilters);
      }
    } catch (err) {
      if (currentRequest === requestId.current) {
        setError("Unable to load items. Please try again.");
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  function updateFilter(name, value) {
    const updatedFilters = { ...filters, [name]: value };

    setFilters(updatedFilters);
    loadItems(updatedFilters, 1);
  }

  function handleSearch(event) {
    event.preventDefault();
    loadItems(filters, 1);
  }

  function handleDateChange(value) {
    const updatedFilters = {
      ...filters,
      date_from: value,
      date_to: value,
    };

    setFilters(updatedFilters);
    loadItems(updatedFilters, 1);
  }

  function clearFilters() {
    const emptyFilters = {
      keyword: "",
      report_type: "",
      category: "",
      color: "",
      location: "",
      date_from: "",
      date_to: "",
      sort: "newest",
    };

    setFilters(emptyFilters);
    loadItems(emptyFilters, 1);
  }

  function getCategoryIcon(category) {
    const icons = {
      Keys: "🔑",
      Bags: "🎒",
      Electronics: "📱",
      Documents: "🪪",
      Accessories: "⌚",
      Books: "📚",
      Clothing: "🧥",
      Other: "📦",
    };

    return icons[category] || "📦";
  }

  function formatItemId(id) {
    if (typeof id === "number") {
      return `LF-${String(id).padStart(4, "0")}`;
    }

    return `LF-${id}`;
  }

  function formatDate(date) {
    if (!date) return "Date not available";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <main className="browse-page">
      <div className="browse-container">
        <h1>Browse items</h1>

        <form onSubmit={handleSearch}>
          <div className="browse-filters">
            <input
              className="keyword-input"
              type="text"
              placeholder="Search name or description"
              value={filters.keyword}
              onChange={(event) =>
                setFilters({
                  ...filters,
                  keyword: event.target.value,
                })
              }
            />

            <select
              value={filters.report_type}
              onChange={(event) =>
                updateFilter("report_type", event.target.value)
              }
            >
              <option value="">Lost &amp; Found</option>
              <option value="lost">Lost</option>
              <option value="found">Found</option>
            </select>

            <select
              value={filters.category}
              onChange={(event) =>
                updateFilter("category", event.target.value)
              }
            >
              <option value="">Category</option>
              <option value="Keys">Keys</option>
              <option value="Bags">Bags</option>
              <option value="Electronics">Electronics</option>
              <option value="Documents">Documents</option>
              <option value="Accessories">Accessories</option>
              <option value="Books">Books</option>
              <option value="Clothing">Clothing</option>
              <option value="Other">Other</option>
            </select>

            <select
              value={filters.color}
              onChange={(event) =>
                updateFilter("color", event.target.value)
              }
            >
              <option value="">Color</option>
              <option value="Black">Black</option>
              <option value="Blue">Blue</option>
              <option value="White">White</option>
              <option value="Red">Red</option>
              <option value="Grey">Grey</option>
              <option value="Green">Green</option>
              <option value="Silver">Silver</option>
            </select>

            <select
              value={filters.location}
              onChange={(event) =>
                updateFilter("location", event.target.value)
              }
            >
              <option value="">Location</option>
              <option value="Library">Main Library</option>
              <option value="Cafeteria">Cafeteria</option>
              <option value="Engineering Building">
                Engineering Building
              </option>
              <option value="Student Center">Student Center</option>
              <option value="Sports Hall">Sports Hall</option>
              <option value="Science Lab B">Science Lab B</option>
              <option value="Bus Stop Gate 2">Bus Stop Gate 2</option>
            </select>

            <input
              className="date-filter"
              type="date"
              value={filters.date_from}
              onChange={(event) =>
                handleDateChange(event.target.value)
              }
              aria-label="Filter by date"
            />
          </div>

          <div className="browse-toolbar">
            <span className="items-count">
              {items.length} items
            </span>

            <div className="toolbar-actions">
              <select
                className="sort-select"
                value={filters.sort}
                onChange={(event) =>
                  updateFilter("sort", event.target.value)
                }
                aria-label="Sort items"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>

              <button
                type="button"
                className="clear-btn"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            </div>
          </div>
        </form>

        {loading && (
          <p className="browse-message">Loading items...</p>
        )}

        {error && (
          <p className="browse-error">{error}</p>
        )}

        {!loading && !error && (
          <div className="items-grid">
            {items.length === 0 ? (
              <p className="browse-message">No items found.</p>
            ) : (
              items.map((item, index) => (
                <article className="item-card" key={item.id}>
                  <div
                    className={`item-image item-image-${index % 4}`}
                  >
                    <span
                      className={`status-badge ${item.report_type}`}
                    >
                      {item.report_type}
                    </span>

                    <span className="category-emoji">
                      {getCategoryIcon(item.category)}
                    </span>
                  </div>

                  <div className="item-info">
                    <span className="item-id">
                      {formatItemId(item.id)}
                    </span>

                    <h3>{item.title}</h3>

                    <p className="item-meta">
                      <span>{getCategoryIcon(item.category)}</span>
                      {item.category}
                      <span className="meta-separator">·</span>
                      <span>📍</span>
                      {item.location}
                    </p>

                    <p className="item-date">
                      <span>▣</span> {formatDate(item.event_date)}
                    </p>

                    <button
                      type="button"
                      className="details-btn"
                      onClick={() => setSelectedItem(item)}
                    >
                      View details
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && (page > 1 || hasNextPage) && (
          <div className="browse-pagination">
            <button
              type="button"
              className="clear-btn"
              disabled={page === 1}
              onClick={() =>
                loadItems(appliedFilters, page - 1)
              }
            >
              Previous
            </button>

            <span>Page {page}</span>

            <button
              type="button"
              className="clear-btn"
              disabled={!hasNextPage}
              onClick={() =>
                loadItems(appliedFilters, page + 1)
              }
            >
              Next
            </button>
          </div>
        )}
      </div>

      {selectedItem && (
        <div
          className="details-overlay"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="close-details"
              onClick={() => setSelectedItem(null)}
            >
              ×
            </button>

            <h2>{selectedItem.title}</h2>
            <p>{selectedItem.description}</p>
            <p>Type: {selectedItem.report_type}</p>
            <p>Category: {selectedItem.category}</p>
            <p>Color: {selectedItem.color}</p>
            <p>Location: {selectedItem.location}</p>
            <p>Date: {formatDate(selectedItem.event_date)}</p>
            <p>Status: {selectedItem.status}</p>

            <button
              type="button"
              className="details-btn"
              onClick={() =>
                navigate(`/matches?itemId=${selectedItem.id}`)
              }
            >
              Find Potential Matches
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default Browse;