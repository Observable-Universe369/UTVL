
import time
import pprint
from googleapiclient.discovery import build

API_KEY = "YOUTUBE_API_KEY"
youtube = build("youtube", "v3", developerKey=API_KEY)

SEARCH_TOPICS = {

    # 01. General Learning
    "learning": [
        "science documentaries", "educational lectures",
        "general knowledge", "history explained",
        "educational discoveries", "knowledge documentaries",
        "academic lectures"
    ],

    # 02. Mathematics
    "mathematics": [
        "pure mathematics", "applied mathematics",
        "calculus", "linear algebra",
        "differential equations", "number theory",
        "discrete mathematics", "mathematical modelling",
        "statistics", "probability theory"
    ],

    # 03. Classical Physics
    "physics": [
        "classical mechanics", "electromagnetism",
        "thermodynamics", "optics",
        "fluid mechanics", "waves and oscillations",
        "modern physics", "physics experiments"
    ],

    # 04. Quantum Science
    "quantum_science": [
        "quantum mechanics", "quantum computing",
        "quantum physics", "quantum field theory",
        "quantum information", "quantum entanglement",
        "quantum algorithms", "quantum technologies"
    ],

    # 05. Astronomy
    "astronomy": [
        "observational astronomy", "black holes",
        "exoplanets", "galaxy formation",
        "stellar evolution", "neutron stars",
        "astronomical discoveries", "deep space astronomy"
    ],

    # 06. Space Exploration
    "space_exploration": [
        "space exploration", "NASA missions",
        "ISRO missions", "Mars exploration",
        "spacecraft engineering", "rocket science",
        "satellite technology", "space colonization",
        "space station research"
    ],

    # 07. Earth Sciences
    "earth_science": [
        "geology", "oceanography",
        "meteorology", "volcanology",
        "seismology", "tectonic plates",
        "earth systems science", "paleontology"
    ],

    # 08. Chemistry
    "chemistry": [
        "organic chemistry", "inorganic chemistry",
        "physical chemistry", "analytical chemistry",
        "electrochemistry", "chemical reactions",
        "biochemistry", "materials chemistry"
    ],

    # 09. Biology
    "biology": [
        "molecular biology", "genetics",
        "microbiology", "evolution",
        "cell biology", "bioinformatics",
        "ecology", "human physiology"
    ],

    # 10. Medicine and Health Sciences
    "medicine_health": [
        "medical science", "human anatomy",
        "physiology lectures", "medical research",
        "immunology", "pharmacology",
        "public health", "medical technology"
    ],

    # 11. Neuroscience
    "neuroscience": [
        "brain science", "neural networks",
        "cognitive neuroscience", "neurobiology",
        "brain development", "neuroplasticity",
        "nervous system research"
    ],

    # 12. Psychology
    "psychology": [
        "cognitive psychology", "social psychology",
        "behavioral psychology", "developmental psychology",
        "human behavior", "decision making",
        "behavioral economics"
    ],

    # 13. Environment and Climate
    "environment": [
        "climate science", "global warming",
        "renewable energy", "ecology",
        "environmental engineering", "biodiversity",
        "conservation science", "sustainability"
    ],

    # 14. Agriculture and Food Science
    "agriculture_food": [
        "agricultural technology", "food science",
        "precision agriculture", "hydroponics",
        "genetic crop improvement", "soil science",
        "food biotechnology", "vertical farming"
    ],

    # 15. Computer Science
    "computer_science": [
        "computer science lectures", "data structures",
        "algorithms", "operating systems",
        "database management", "computer architecture",
        "distributed systems", "software engineering"
    ],

    # 16. Programming
    "programming": [
        "python programming", "java programming",
        "C++ tutorials", "JavaScript programming",
        "backend development", "frontend development",
        "API development", "advanced programming",
        "competitive programming"
    ],

    # 17. Artificial Intelligence
    "artificial_intelligence": [
        "artificial intelligence", "machine learning",
        "deep learning", "neural networks",
        "natural language processing", "computer vision",
        "generative AI", "AI research",
        "large language models", "AI agents"
    ],

    # 18. Data Science
    "data_science": [
        "data science", "data analytics",
        "big data", "data visualization",
        "statistical modelling", "predictive analytics",
        "data engineering", "data mining"
    ],

    # 19. Cybersecurity
    "cybersecurity": [
        "cybersecurity fundamentals", "network security",
        "ethical hacking", "cryptography",
        "digital forensics", "information security",
        "penetration testing education"
    ],

    # 20. Cloud Computing and DevOps
    "cloud_devops": [
        "cloud computing", "AWS tutorials",
        "Google Cloud", "Microsoft Azure",
        "DevOps engineering", "Docker",
        "Kubernetes", "cloud architecture",
        "serverless computing"
    ],

    # 21. Robotics
    "robotics": [
        "robotics engineering", "industrial robotics",
        "autonomous robots", "robot motion planning",
        "robot control systems", "humanoid robotics",
        "robot perception", "robotic automation"
    ],

    # 22. Mechanical Engineering
    "mechanical_engineering": [
        "mechanical engineering", "fluid dynamics",
        "machine design", "thermodynamics engineering",
        "automotive engineering", "manufacturing processes",
        "mechanical systems", "CAD engineering"
    ],

    # 23. Electrical Engineering
    "electrical_engineering": [
        "electrical engineering", "power systems",
        "electrical machines", "circuit analysis",
        "control systems", "power electronics",
        "electrical transmission", "smart grids"
    ],

    # 24. Civil Engineering and Architecture
    "civil_architecture": [
        "civil engineering", "structural engineering",
        "construction technology", "architecture design",
        "geotechnical engineering", "transportation engineering",
        "building materials", "urban planning"
    ],

    # 25. Aerospace Engineering
    "aerospace_engineering": [
        "aerospace engineering", "aerodynamics",
        "aircraft design", "propulsion systems",
        "flight mechanics", "rocket propulsion",
        "spacecraft design", "aviation technology"
    ],

    # 26. Materials Science and Nanotechnology
    "materials_nanotechnology": [
        "materials science", "nanotechnology",
        "nanomaterials", "semiconductor materials",
        "advanced composites", "graphene research",
        "metamaterials", "material characterization"
    ],

    # 27. Electronics and Embedded Systems
    "electronics_embedded": [
        "electronics engineering", "embedded systems",
        "microcontrollers", "Arduino projects",
        "Raspberry Pi", "VLSI design",
        "semiconductor technology", "PCB design"
    ],

    # 28. Energy Technology
    "energy_technology": [
        "solar energy technology", "nuclear energy",
        "battery technology", "hydrogen energy",
        "energy storage", "fusion energy",
        "wind power engineering", "smart energy systems"
    ],

    # 29. Manufacturing and Automation
    "manufacturing_automation": [
        "industrial automation", "CNC machining",
        "3D printing", "smart manufacturing",
        "industrial engineering", "factory robotics",
        "Industry 4.0", "production engineering"
    ],

    # 30. Design and Creativity
    "design_creativity": [
        "graphic design", "product design",
        "industrial design", "creative thinking",
        "3D modelling", "visual communication",
        "design principles", "creative problem solving"
    ],

    # 31. UI and UX Design
    "ui_ux": [
        "UI design", "UX research",
        "user interface design", "user experience",
        "interaction design", "design systems",
        "wireframing", "prototyping"
    ],

    # 32. Digital Media and Production
    "digital_media": [
        "video editing", "motion graphics",
        "animation", "visual effects",
        "3D animation", "digital filmmaking",
        "audio production", "content production"
    ],

    # 33. Languages and Communication
    "communication_languages": [
        "English communication", "foreign languages",
        "public speaking", "linguistics",
        "professional communication", "negotiation",
        "presentation skills", "language learning"
    ],

    # 34. Writing and Literature
    "writing_literature": [
        "creative writing", "technical writing",
        "scientific writing", "literature analysis",
        "storytelling", "research writing",
        "academic writing", "critical reading"
    ],

    # 35. History and Culture
    "history_culture": [
        "ancient civilizations", "world history",
        "scientific history", "technological history",
        "archaeology", "cultural anthropology",
        "historical discoveries", "art history"
    ],

    # 36. Geography and Geopolitics
    "geography_geopolitics": [
        "physical geography", "human geography",
        "geopolitics", "international relations",
        "world geography", "geographical information systems",
        "global affairs", "geopolitical analysis"
    ],

    # 37. Society and Economics
    "society_economics": [
        "macroeconomics", "microeconomics",
        "behavioral economics", "sociology",
        "development economics", "social sciences",
        "economic history", "global economy"
    ],

    # 38. Law and Civics
    "law_civics": [
        "constitutional law", "international law",
        "human rights", "legal systems",
        "public administration", "political science",
        "civic education", "governance"
    ],

    # 39. Finance and Investing
    "finance": [
        "personal finance", "stock market investing",
        "financial literacy", "wealth management",
        "mutual funds", "portfolio management",
        "financial markets", "cryptocurrency education",
        "economics and finance"
    ],

    # 40. Entrepreneurship
    "entrepreneurship": [
        "startup building", "entrepreneurship",
        "business models", "venture capital",
        "startup fundraising", "business innovation",
        "startup strategy", "company building"
    ],

    # 41. Business and Management
    "business_management": [
        "business strategy", "business management",
        "leadership", "operations management",
        "project management", "product management",
        "organizational behavior", "business analytics"
    ],

    # 42. Marketing and Sales
    "marketing_sales": [
        "digital marketing", "marketing strategy",
        "brand management", "sales techniques",
        "consumer behavior", "market research",
        "growth marketing", "advertising strategy"
    ],

    # 43. Career and Professional Development
    "career_professional": [
        "career development", "interview preparation",
        "professional development", "research careers",
        "internship guidance", "workplace skills",
        "technical career guidance", "resume building"
    ],

    # 44. Productivity and Learning Science
    "productivity_learning": [
        "productivity systems", "effective studying",
        "memory techniques", "time management",
        "learning strategies", "deep work",
        "focus improvement", "knowledge management"
    ],

    # 45. Practical Life Skills
    "practical_life_skills": [
        "life skills", "problem solving",
        "critical thinking", "decision making",
        "personal organization", "everyday skills",
        "practical knowledge", "essential life skills"
    ],

    # 46. Repair and DIY
    "repair_diy": [
        "DIY repairs", "electronics repair",
        "computer troubleshooting", "home maintenance",
        "mechanical repairs", "tool tutorials",
        "practical engineering projects", "DIY engineering"
    ],

    # 47. Education and Research
    "education_research": [
        "university lectures", "academic research",
        "scientific methodology", "research methods",
        "open courseware", "experimental research",
        "academic conferences", "research techniques"
    ],

    # 48. Innovation and Future Technology
    "innovation_future": [
        "emerging technologies", "future technology",
        "scientific innovations", "future computing",
        "biotechnology innovations", "advanced materials",
        "future transportation", "technology forecasting"
    ],

    # 49. Philosophy and Ethics
    "philosophy_ethics": [
        "philosophy", "logic and reasoning",
        "ethics", "philosophy of science",
        "epistemology", "metaphysics",
        "scientific ethics", "critical philosophy"
    ],

    # 50. Motivation and Personal Growth
    "motivation_personal_growth": [
        "self improvement", "personal growth",
        "success mindset", "stoicism",
        "entrepreneurship motivation", "book summaries",
        "goal setting", "personal development"
    ]
}


def collect_5000_channel_ids(target_per_category=1000, min_subs=100_000):
    channels_dict = {cat: {} for cat in SEARCH_TOPICS}
    seen_ids = set()

    for category, queries in SEARCH_TOPICS.items():
        for query in queries:
            if len(channels_dict[category]) >= target_per_category:
                break

            next_page_token = None
            while len(channels_dict[category]) < target_per_category:
                try:
                    search_response = youtube.search().list(
                        q=query,
                        type="channel",
                        part="snippet",
                        maxResults=50,
                        pageToken=next_page_token
                    ).execute()
                except Exception as e:
                    print(f"Stopped on '{query}' (likely daily quota reached): {e}")
                    return channels_dict, len(seen_ids)

                candidate_ids = [
                    item["snippet"]["channelId"]
                    for item in search_response.get("items", [])
                    if item["snippet"]["channelId"] not in seen_ids
                ]

                if not candidate_ids:
                    break

                # Verify exact subscriber count (costs only 1 quota unit per 50 channels)
                stats_response = youtube.channels().list(
                    id=",".join(candidate_ids),
                    part="snippet,statistics"
                ).execute()

                for ch in stats_response.get("items", []):
                    ch_id = ch["id"]  # Exact UC... Channel ID
                    title = ch["snippet"]["title"]
                    subs = int(ch["statistics"].get("subscriberCount", 0))

                    if subs >= min_subs and ch_id not in seen_ids:
                        channels_dict[category][title] = ch_id
                        seen_ids.add(ch_id)

                next_page_token = search_response.get("nextPageToken")
                if not next_page_token:
                    break
                time.sleep(0.1)

    return channels_dict, len(seen_ids)

if __name__ == "__main__":
    data, total = collect_5000_channel_ids(target_per_category=1000, min_subs=100_000)
    with open("youtube_5000_ids.py", "w", encoding="utf-8") as f:
        f.write("youtube_channels = ")
        f.write(pprint.pformat(data, indent=4, width=120))
    print(f"Exported {total} verified Channel IDs to youtube_5000_ids.py")
