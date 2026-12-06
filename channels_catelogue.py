CHANNEL_CATALOGUE = [
  {"name":"Sonu Sharma","id":"UCwrzhaGy4oAHu8clPCVol3g","approved":True},
  {"name":"Sandeep Maheshwari","id":"UCBqFKDipsnzvJdt6UT0lMIg","approved":True},
  {"name":"Vigyan Show","id":"UCbiWtizyCIzKEccZ2MGA2cA","approved":True},
  {"name":"MIT OpenCourseWare","id":"UCEBb1b_L6zDS3xTUrIALZOw","approved":True},
  {"name":"TED-Ed","id":"UCsooa4yRKGN_zEE8iknghZA","approved":True},
  {"name":"Veritasium","id":"UCHnyfMqiRRG1u-2MsSQLbXA","approved":True},
  {"name":"3Blue1Brown","id":"UCYO_jab_esuFRV4b17AJtAw","approved":True},
  {"name":"Computerphile","id":"UC9-y-6csu5WGm29I7JiwpnA","approved":True}
]

# UT-VL CHANNEL APPROVAL RULES

APPROVED_CATEGORIES = {
    "AI", "MACHINE_LEARNING", "MATHEMATICS",
    "SCIENCE", "PHYSICS", "ENGINEERING",
    "TECHNOLOGY", "COMPUTER_SCIENCE",
    "BUSINESS", "FINANCE", "ENTREPRENEURSHIP",
    "CAREER", "SKILLS", "PRODUCTIVITY",
    "UNIVERSITY", "RESEARCH", "KNOWLEDGE",
    "MOTIVATION"
}

APPROVED_CHANNEL_IDS = {
    channel["id"]
    for channel in CHANNEL_CATALOGUE
    if channel.get("approved", True)
  
}
if isinstance(channel,APPROVED_CATEGORY):
  print("Channel not proper.")
