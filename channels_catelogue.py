
CHANNEL_CATALOGUE = [
    {"name": "Sonu Sharma", "id": "UCwrzhaGy4oAHu8clPCVol3g", "approved": True},
    {"name": "Sandeep Maheshwari", "id": "UCBqFKDipsnzvJdt6UT0lMIg", "approved": True},
    {"name": "Vigyan Show", "id": "UCbiWtizyCIzKEccZ2MGA2cA", "approved": True},
    {"name": "MIT OpenCourseWare", "id": "UCEBb1b_L6zDS3xTUrIALZOw", "approved": True},
    {"name": "TED-Ed", "id": "UCsooa4yRKGN_zEE8iknghZA", "approved": True},
    {"name": "Veritasium", "id": "UCHnyfMqiRRG1u-2MsSQLbXA", "approved": True},
    {"name": "3Blue1Brown", "id": "UCYO_jab_esuFRV4b17AJtAw", "approved": True},
    {"name": "Computerphile", "id": "UC9-y-6csu5WGm29I7JiwpnA", "approved": True},
]

APPROVED_CATEGORIES = {
    "AI", "MACHINE_LEARNING", "MATHEMATICS",
    "SCIENCE", "PHYSICS", "ENGINEERING",
    "TECHNOLOGY", "COMPUTER_SCIENCE",
    "BUSINESS", "FINANCE", "ENTREPRENEURSHIP",
    "CAREER", "SKILLS", "PRODUCTIVITY",
    "UNIVERSITY", "RESEARCH", "KNOWLEDGE",
    "MOTIVATION"
}

APPROVED_CHANNEL_IDS = frozenset(
    channel["id"]
    for channel in CHANNEL_CATALOGUE
    if channel["approved"] is True
)

def is_channel_approved(channel_id: str) -> bool:
    return channel_id in APPROVED_CHANNEL_IDS

def is_category_approved(category: str) -> bool:
    if not isinstance(category, str):
        return False
    return category.strip().upper().replace(" ", "_") in APPROVED_CATEGORIES

def validate_catalogue_video(video: dict) -> bool:
    snippet = video.get("snippet") or {}
    channel_id = snippet.get("channelId") or video.get("channel_id", "")
    category = video.get("utvl_category") or video.get("category", "")

    return (
        is_channel_approved(channel_id)
        and is_category_approved(category)
    )
