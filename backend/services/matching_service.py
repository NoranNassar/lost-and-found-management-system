
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
MATCHING_BUILD = PROJECT_ROOT / "matching_engine" / "build"

for matching_path in (MATCHING_BUILD, MATCHING_BUILD / "Release"):
    if matching_path.is_dir() and str(matching_path) not in sys.path:
        sys.path.insert(0, str(matching_path))


def get_matching_module():
    import matching_module
    return matching_module


def get_value(item, field):
    if isinstance(item, dict):
        return item[field]
    return getattr(item, field)


def convert_to_cpp_item(item):
    matching_module = get_matching_module()

    return matching_module.Item(
        int(get_value(item, "id")),
        str(get_value(item, "title")),
        str(get_value(item, "category")),
        str(get_value(item, "color")),
        str(get_value(item, "description")),
        str(get_value(item, "location")),
        str(get_value(item, "event_date")),
        str(get_value(item, "report_type"))
    )


def find_matches(target_item, candidate_items):
    matching_module = get_matching_module()

    cpp_target = convert_to_cpp_item(target_item)

    cpp_candidates = [
        convert_to_cpp_item(item)
        for item in candidate_items
    ]

    engine = matching_module.MatchingEngine()
    results = engine.find_matches(cpp_target, cpp_candidates)

    matches = []

    for result in results:
        item = result.get_item()

        matches.append({
            "item_id": item.get_id(),
            "item_name": item.get_name(),
            "category": item.get_category(),
            "color": item.get_color(),
            "description": item.get_description(),
            "location": item.get_location(),
            "date": item.get_date(),
            "score": round(result.get_score(), 2),
            "match_label": result.get_match_label(),
            "score_breakdown": {
                "category": result.get_category_score(),
                "color": result.get_color_score(),
                "description": result.get_description_score(),
                "location": result.get_location_score(),
                "date": result.get_date_score()
            }
        })

    return matches
