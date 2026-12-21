
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function handleResponse(response, errorMessage) {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.detail || errorMessage);
  }

  return data;
}

export async function getItems(filters = {}) {
  const queryParams = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      queryParams.append(key, value);
    }
  });

  const queryString = queryParams.toString();

  const url = queryString
    ? `${API_BASE_URL}/api/items/?${queryString}`
    : `${API_BASE_URL}/api/items/`;

  const response = await fetch(url);

  return handleResponse(response, "Failed to load items");
}

export async function getStatistics() {
  const response = await fetch(
    `${API_BASE_URL}/api/items/statistics`
  );

  return handleResponse(response, "Failed to load statistics");
}

// Get matching results calculated by Member 4's C++ engine
export async function getItemMatches(itemId) {
  const response = await fetch(
    `${API_BASE_URL}/api/items/${itemId}/matches`
  );

  const data = await handleResponse(
    response,
    "Failed to load matching results"
  );

  if (!Array.isArray(data.matches)) {
    throw new Error("Invalid matching response from backend");
  }

  return data.matches;
}

// Get matches for all active lost reports
export async function getMatchesForItems(items = []) {
  const lostItems = items.filter(
    (item) =>
      item.report_type === "lost" &&
      item.status === "active"
  );

  const results = await Promise.allSettled(
    lostItems.map(async (lostItem) => {
      const candidates = await getItemMatches(lostItem.id);

      return candidates.map((candidate) => {
        const score = Number(candidate.score);

        return {
          lost: lostItem,

          found: {
            id: candidate.item_id,
            title: candidate.item_name || "Found Item",
            category: candidate.category || "",
            color: candidate.color || "",
            description: candidate.description || "",
            location: candidate.location || "",
            event_date: candidate.date || "",
            report_type: "found",
          },

          score: Number.isFinite(score) ? score : 0,

          // Use the label returned by the matching engine.
          label: candidate.match_label || "Possible Match",

          scoreBreakdown: candidate.score_breakdown || {},
        };
      });
    })
  );

  const matches = [];
  const failedItemIds = [];

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      matches.push(...result.value);
    } else {
      failedItemIds.push(lostItems[index].id);
    }
  });

  matches.sort((a, b) => b.score - a.score);

  return {
    matches,
    failedItemIds,
  };
}

export async function getMatches(itemId) {
  const response = await fetch(
    `${API_BASE_URL}/api/items/${itemId}/matches`
  );

  if (!response.ok) {
    throw new Error("Failed to load potential matches");
  }

  return await response.json();
}
