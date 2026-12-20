
from backend.services.matching_service import find_matches

lost_item = {
    "id": 1,
    "title": "Black Leather Wallet",
    "category": "Wallet",
    "color": "Black",
    "description": "Black leather wallet with several cards inside",
    "location": "Nile University",
    "event_date": "2026-12-10",
    "report_type": "lost"
}

found_items = [
    {
        "id": 2,
        "title": "Leather Wallet",
        "category": "Wallet",
        "color": "Black",
        "description": "Black leather wallet containing cards",
        "location": "Nile University",
        "event_date": "2026-12-10",
        "report_type": "found"
    },
    {
        "id": 3,
        "title": "Blue Backpack",
        "category": "Bag",
        "color": "Blue",
        "description": "Large blue backpack",
        "location": "Cairo",
        "event_date": "2026-12-09",
        "report_type": "found"
    }
]

matches = find_matches(lost_item, found_items)

for match in matches:
    print(match)
