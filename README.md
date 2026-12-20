# Lost and Found Management System

University Lost and Found Management System.

## Project Description

A web-based system that helps university students report lost and found items and search for missing belongings.

## Search and Filtering (Member 3)

API Endpoint: GET /api/items/

### Supported Features

- Search by keyword in title and description.
- Filter by report type, category, location, color, and date range.
- Sort by newest or oldest.
- Pagination using page and limit.
- Combine multiple filters.
- Return active items only.

### Example Requests

- GET /api/items/?keyword=wallet
- GET /api/items/?report_type=lost
- GET /api/items/?category=Electronics
- GET /api/items/?sort=oldest
- GET /api/items/?page=1&limit=10

### Validation

- Invalid date ranges return HTTP 400.
- Invalid query parameters return HTTP 422.
- Page must be at least 1.
- Limit must be between 1 and 100.

See SEARCH_API.md for complete API documentation.

## Testing

Run: python -m pytest backend/tests -v
