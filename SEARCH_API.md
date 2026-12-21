# Search and Filtering API

## Endpoint

GET /api/items/

## Description

Returns a list of active lost and found items.
Users can search using keywords and filter results using different parameters.

## Query Parameters

| Parameter | Description |
|---|---|
| keyword | Search in item title and description |
| report_type | Filter by lost or found |
| category | Filter by item category |
| location | Filter by location |
| color | Filter by item color |
| date_from | Filter items from a specific date |
| date_to | Filter items until a specific date |
| sort | Sort by newest or oldest |
| page | Page number (default: 1) |
| limit | Number of results per page (default: 10, maximum: 100) |

## Examples

Search by keyword:

GET /api/items/?keyword=wallet

Filter by report type:

GET /api/items/?report_type=lost

Filter by category:

GET /api/items/?category=Electronics

Combine filters:

GET /api/items/?report_type=lost&location=Cairo&color=Black

Sort oldest first:

GET /api/items/?sort=oldest

Pagination:

GET /api/items/?page=1&limit=10

## Validation

- Invalid date ranges return HTTP 400.
- Invalid query parameters return HTTP 422.
- Only active items are returned.

## Frontend Pagination

- Displays 10 items per page.
- Supports Previous and Next navigation.
- Preserves selected filters and sorting between pages.
- Resets to the first page when search or filters change.
- Disables navigation when no additional page is available.

## Phase 2 Testing Results

- Total backend test cases: 21
- Passed: 21
- Failed: 0
- Frontend production build: Successful
- Live integration testing: Pending

Testing covers keyword search, individual and combined
filters, sorting, pagination, input validation, special
characters, and empty search results.

## Phase 2 Improvements

- Improved handling of special characters in search.
- Expanded automated test coverage.
- Added frontend pagination controls.
- Prevented outdated API responses from overriding newer
  search results.