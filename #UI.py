#UI.py
#----------------------------------Initial Mechanism-------------------------------
from __future__ import annotations
import os
import streamlit as st
from copy import deepcopy
from urllib.parse import urlparse,parse_qs
import re
from typing import Any 

st.set_page_config(
    page_title="Ionex", 
    page_icon="⚡",
    layout="wide",
)
if "page"not in st.session_state:
      st.session_state.page="Home"
      
page=st.session_state.page

st.title("IONEX")
st.subheader("Zero Distraction for Continuous Learning & Career Growth.")
st.subheader("How can I help you today ?")

#------------------------------IONEX NAVIGATION------------------------------------

navigation = st.container()

with navigation:
    st.markdown("""
        <style>

        /* ============================================================
           IONEX MASTER NAVIGATION
        ============================================================ */

        .ionex-navigation {
            width: 100%;
            padding: 14px;
            margin: 10px 0 35px 0;
            background: rgba(0, 0, 0, 0.88);
            border: 1px solid rgba(255, 255, 255, 0.12);
            border-radius: 14px;
            box-shadow:
                0 0 10px rgba(255, 255, 255, 0.05),
                inset 0 0 20px rgba(255, 255, 255, 0.03);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
        }

        /* NAVIGATION TITLE */

        .ionex-nav-title {
            text-align: center;
            color: white;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 3px;
            margin-bottom: 10px;
        }

        /* GLOWING LINE */

        .ionex-nav-line {
            width: 70%;
            height: 1px;
            margin: 0 auto 14px auto;
            background: rgba(255, 255, 255, 0.7);
            box-shadow:
                0 0 5px rgba(255, 255, 255, 0.5),
                0 0 12px rgba(255, 255, 255, 0.25);
        }

        /* NAVIGATION LAYOUT */

        .ionex-nav {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            align-items: center;
            gap: 12px;
        }

        /* COMMON NAVIGATION BUTTON */

        .ionex-nav a {
            position: relative;
            display: inline-block;
            padding: 11px 18px;
            color: white;
            background: rgba(0, 0, 0, 0.85);
            font-size: 14px;
            font-weight: 600;
            letter-spacing: 0.3px;
            text-decoration: none;
            border: 1px solid;
            border-radius: 11px;
            transition:
                transform 0.2s ease,
                box-shadow 0.2s ease,
                background 0.2s ease;
        }

        .ionex-nav a:hover {
            color: white;
            transform: translateY(-3px);
        }

        /* ============================================================
           01 - HOME | CYAN
        ============================================================ */

        .ionex-home {
            border-color: #00F7FF !important;
            box-shadow:
                0 0 5px #00F7FF,
                0 0 12px rgba(0, 247, 255, 0.55);
        }

        .ionex-home:hover {
            background: rgba(0, 247, 255, 0.12);
            box-shadow:
                0 0 8px #00F7FF,
                0 0 18px #00F7FF,
                0 0 35px rgba(0, 247, 255, 0.65),
                inset 0 0 12px rgba(0, 247, 255, 0.2);
        }

        /* ============================================================
           02 - LEARNING | BLUE
        ============================================================ */

        .ionex-learning {
            border-color: #008CFF !important;
            box-shadow:
                0 0 5px #008CFF,
                0 0 12px rgba(0, 140, 255, 0.55);
        }

        .ionex-learning:hover {
            background: rgba(0, 140, 255, 0.12);
            box-shadow:
                0 0 8px #008CFF,
                0 0 18px #008CFF,
                0 0 35px rgba(0, 140, 255, 0.65),
                inset 0 0 12px rgba(0, 140, 255, 0.2);
        }

        /* ============================================================
           03 - LABS | VIOLET
        ============================================================ */

        .ionex-labs {
            border-color: #A855F7 !important;
            box-shadow:
                0 0 5px #A855F7,
                0 0 12px rgba(168, 85, 247, 0.55);
        }

        .ionex-labs:hover {
            background: rgba(168, 85, 247, 0.12);
            box-shadow:
                0 0 8px #A855F7,
                0 0 18px #A855F7,
                0 0 35px rgba(168, 85, 247, 0.65),
                inset 0 0 12px rgba(168, 85, 247, 0.2);
        }

        /* ============================================================
           04 - CAREER & BUSINESS | MAGENTA
        ============================================================ */

        .ionex-career {
            border-color: #FF00FF !important;
            box-shadow:
                0 0 5px #FF00FF,
                0 0 12px rgba(255, 0, 255, 0.55);
        }

        .ionex-career:hover {
            background: rgba(255, 0, 255, 0.12);
            box-shadow:
                0 0 8px #FF00FF,
                0 0 18px #FF00FF,
                0 0 35px rgba(255, 0, 255, 0.65),
                inset 0 0 12px rgba(255, 0, 255, 0.2);
        }

        /* ============================================================
           05 - IDEAS & FUTURE | HOT MAGENTA
        ============================================================ */

        .ionex-future {
            border-color: #FF1493 !important;
            box-shadow:
                0 0 5px #FF1493,
                0 0 12px rgba(255, 20, 147, 0.55);
        }

        .ionex-future:hover {
            background: rgba(255, 20, 147, 0.12);
            box-shadow:
                0 0 8px #FF1493,
                0 0 18px #FF1493,
                0 0 35px rgba(255, 20, 147, 0.65),
                inset 0 0 12px rgba(255, 20, 147, 0.2);
        }

        /* ============================================================
           06 - LIBRARY | ELECTRIC BLUE
        ============================================================ */

        .ionex-library {
            border-color: #245BFF !important;
            box-shadow:
                0 0 5px #245BFF,
                0 0 12px rgba(36, 91, 255, 0.55);
        }

        .ionex-library:hover {
            background: rgba(36, 91, 255, 0.12);
            box-shadow:
                0 0 8px #245BFF,
                0 0 18px #245BFF,
                0 0 35px rgba(36, 91, 255, 0.65),
                inset 0 0 12px rgba(36, 91, 255, 0.2);
        }

        /* ============================================================
           07 - PROGRESS | DEEP VIOLET
        ============================================================ */

        .ionex-progress {
            border-color: #8B00FF !important;
            box-shadow:
                0 0 5px #8B00FF,
                0 0 12px rgba(139, 0, 255, 0.55);
        }

        .ionex-progress:hover {
            background: rgba(139, 0, 255, 0.12);
            box-shadow:
                0 0 8px #8B00FF,
                0 0 18px #8B00FF,
                0 0 35px rgba(139, 0, 255, 0.65),
                inset 0 0 12px rgba(139, 0, 255, 0.2);
        }

        /* ============================================================
           08 - VIDEOS | BRIGHT CYAN
        ============================================================ */

        .ionex-videos {
            border-color: #00E5FF !important;
            box-shadow:
                0 0 5px #00E5FF,
                0 0 12px rgba(0, 229, 255, 0.55);
        }

        .ionex-videos:hover {
            background: rgba(0, 229, 255, 0.12);
            box-shadow:
                0 0 8px #00E5FF,
                0 0 18px #00E5FF,
                0 0 35px rgba(0, 229, 255, 0.65),
                inset 0 0 12px rgba(0, 229, 255, 0.2);
        }

        /* RESPONSIVE LAYOUT */

        @media (max-width: 768px) {
            .ionex-nav {
                gap: 8px;
            }

            .ionex-nav a {
                padding: 9px 12px;
                font-size: 12px;
            }
        }

        </style>
        """,
        unsafe_allow_html=True
    )

#------------------------------IONEX NAVIGATION------------------------------------
       
if page == "Home":
        st.title("🏠 Welcome to IONEX")

        st.subheader("⚡ Learn. Build. Innovate.")
        st.write("Prove your ⚡ Lightning Fast Intelligence.")
        st.write("🧠 Learn powerful concepts.")
        st.write("🧪 Experiment with real-world ideas.")
        st.write("💻 Build practical projects.")
        st.write("🚀 Explore the technologies of tomorrow.")
        st.write("🎯 Turn knowledge into action.")

        st.divider()

        st.write("🌌 Your workspace for continuous learning and innovation.")
        
elif page=="Learning":
        st.title("🧠 Learning ")
        st.subheader("Learning & Development")
    
        st.write("Build knowledge , understand concept and develop skills ")
        st.write("• Learning ")
        st.write("• Books & Study Material")
        st.write("• Courses & Resources")
        st.write("• Study Plans & Cycles of acheivements")
        st.write("• Practice")
    
elif page == "Videos":
    st.title("🎬 Videos")
    st.subheader("IONEX Video Discovery & Knowledge")
    
    video_page = st.session_state.Ionex_video_page

    if video_page == "Discover":
        ionex_page_discover()

    elif video_page == "Video Workspace":
        ionex_page_workspace()

    elif video_page == "History":
        ionex_page_history()

    elif video_page == "Shorts & Clips":
        ionex_page_sparks()

    elif video_page == "Creator Studio":
        render_creator_studio()

    elif video_page == "Saved & Playlists":
        ionex_page_saved()

    elif video_page == "Live & Community":
        ionex_page_community()

    elif video_page == "IONEX Premium":
        ionex_page_premium()

    ionex_page_discover()
    
elif page=="Labs":
        st.title("🧪 Labs")
        st.subheader("Practical Intelligence Environment")

        st.write("Experiment , simulate , build & test ideas")

        st.write("• 💻 Coding ")
        st.write("• 📈 Trading ")
        st.write("• ⚛️ Physics")
        st.write("• 🤖 Robotics")
        st.write("• 🚀 Aerospace")
        st.write("• 🔬 Scientific Laboratory")
        st.write("• ⚡ Electronics")


elif page == "Career & Business":
        st.title("💼 Career & Business")
        st.subheader("Career, Business & Market Intelligence")

        st.write("• 📈 Stock Market")
        st.write("• 💼 Business")
        st.write("• 🎯 Career")
        st.write("• 🚀 Projects")
        st.write("• 🪙 Investment")


elif page == "Ideas & Future":

        st.title("🚀 Ideas & Future")
        st.subheader("Innovation & Future Technology")

        st.write("• 💡 Ideas")
        st.write("• 🔬 Research")
        st.write("• 🌌 Future Technologies")
        st.write("• 🛠️ Project Concepts")

elif page == "Library":

        st.title("📚 Library")
        st.subheader("Active Knowledge Collection")
        st.write("• 📖 Books")
        st.write("• 📄 PDFs")
        st.write("• 📝 Notes")
        st.write("• 🔖 Saved Resources")


elif page == "Progress":

        st.title("📊 Progress")
        st.subheader("Development & Execution Dashboard")

        st.write("• 🧠 Learning Progress")
        st.write("• 🧪 Lab Activity")
        st.write("• 🚀 Project Progress")
        st.write("• 📚 Reading Consistency")
        st.write("• 🎯 Skill Development")
        st.write("• 🏦 Investment Rise and Decay")

#-------------------------Back stage-------------------------------------------

st.markdown(
    """
    <style>
.stApp {
    
        background: #000000;
        text_input:#FFFFFF;

        }
    </style>
    """,
    
    unsafe_allow_html=True
)

#--------------------------Greeting----------------------------------------------

st.write("Have a great day ahead !")
st.write("Innovation is the greatest driver of progress. Let's innovate together and create a better future for Humanity.")

#------------------------------Question Insertion Mechanism----------------------
question=st.chat_input("Ask IONEX  Anything about learning , innovation , practicality ...")
if question:
    st.session_state.messages.append({
        "role":"user",
        "content":question,
    })
with st.chat_message("user"):
     st.markdown(question)

with st.chat_message("assistant"):
    with st.spinner("Preparing..."):
        st.info("IONEX will response soon.")
        
#for message in st.session_state.message

if "messages" not in st.session_state:
    st.session_state.messages = []
    
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.write(message["content"])
    
#---------------------UI of Video-Stystem-----------------------------------------------
st.markdown(
    """
    <style>

    /* MAIN APPLICATION BACKGROUND */
    .stApp {
        background: #070910;
        color: #F4F7FF;
    }

    /* MAIN CONTENT WIDTH AND SPACING */
    .block-container {
        padding-top: 2rem;
        padding-bottom: 3rem;
        max-width: 1500px;
    }

    /* HEADINGS */
    h1, h2, h3 {
        color: #F4F7FF !important;
        letter-spacing: 0.4px;
    }

    /* BODY TEXT */
    p, label, .stMarkdown {
        color: #D7DEEE;
    }

    /* CHAT INPUT CONTAINER */
    [data-testid="stChatInput"] {
        border: 1px solid #263448;
        border-radius: 10px;
        background: #0D111C;
        box-shadow: 0 0 12px rgba(103, 232, 249, 0.08);
    }

    [data-testid="stChatInput"]:focus-within {
        border-color: #67E8F9;
        box-shadow:
            0 0 8px rgba(103, 232, 249, 0.25),
            0 0 22px rgba(103, 232, 249, 0.08);
    }

    [data-testid="stChatInput"] textarea {
        color: #F4F7FF !important;
        caret-color: #67E8F9;
    }

    [data-testid="stChatInput"] textarea::placeholder {
        color: #8290A8 !important;
    }

    /* CHAT MESSAGE CARDS */
    [data-testid="stChatMessage"] {
        background: #0D111C;
        border: 1px solid #1D293A;
        border-radius: 8px;
        padding: 16px;
        margin-bottom: 12px;
    }

    /* USER MESSAGE ACCENT */
    [data-testid="stChatMessage"]:has(
        [data-testid="chatAvatarIcon-user"]
    ) {
        border-left: 3px solid #67E8F9;
    }

    /* ASSISTANT MESSAGE ACCENT */
    [data-testid="stChatMessage"]:has(
        [data-testid="chatAvatarIcon-assistant"]
    ) {
        border-left: 3px solid #B9A1FF;
    }

    /* DIVIDERS */
    hr {
        border-color: #202B3D !important;
    }

    /* ALERTS AND STATUS PANELS */
    [data-testid="stAlert"] {
        background: #101624;
        border: 1px solid #263448;
        border-radius: 8px;
        color: #E7EEFF;
    }

    /* TEXT INPUTS AND SELECTS */
    input, textarea {
        color: #F4F7FF !important;
    }

    /* SELECTION COLOR */
    ::selection {
        background: #24576B;
        color: #FFFFFF;
    }

    /* REMOVE EXCESSIVE TOP-LEVEL DECORATION */
    #MainMenu {
        visibility: hidden;
    }

    footer {
        visibility: hidden;
    }

    </style>
    """,
    unsafe_allow_html=True
)

st.markdown(
    """
    <style>
    /* IONEX APP-STYLE NAVIGATION */

    .creator-nav a {
        display: block;
        padding: 12px 14px;
        color: #B8C2D8;
        text-decoration: none !important;
        border: none;
        border-radius: 6px;
        font-size: 15px;
        font-weight: 500;
        transition: background 150ms ease, color 150ms ease;
    }

    /* Hover or selected option */
    .creator-nav a:hover,
    .creator-nav a.active {
        background: #192333;
        color: #67E8F9;
        text-decoration: none !important;
    }

    /* Keyboard focus visibility */
    .creator-nav a:focus-visible {
        outline: 2px solid #67E8F9;
        outline-offset: 2px;
    }

    :root {
        --ionex-bg: #0e1117;
        --ionex-panel: #161b22;
        --ionex-blue: #1f6feb;
        --ionex-violet: #8957e5;
        --ionex-cyan: #39d353;
        --ionex-text: #c9d1d9;
    }

    .stApp {
        background:
            radial-gradient(
                ellipse at 12% 0%,
                rgba(184, 161, 234, 0.35),
                transparent 35%
            ),
            radial-gradient(
                ellipse at 92% 9%,
                rgba(47, 131, 190, 0.11),
                transparent 31%
            ),
            var(--ionex-bg);
        color: var(--ionex-text);
    }
    </style>
    """,
    unsafe_allow_html=True,
)

# ---------------------------------------------------------------------------
# Design system
# ---------------------------------------------------------------------------

BG="#070910"
PANEL="#0D111C"
PANEL_AT="#111827"
BORDER="rgba(167,139,250,0.19)" 
VIOLET="#B9A1FF"
CYAN="#67E8F9"
BLUE="#7798FF"
MUTED="#9AAA6BD"
TEXT="#F3F6FF"

#Categories

categories=[
    "All",
    "Education",
    "Skills_Projects",
    "Motivation",
    "Career_Growth",
    "University_Advanced_knowledge",
    "Science_Research",
    "Innovation_Ideas",
    "Technology_Engineering",
    "Knowledge_Documentaries",
]

pages=[
    ("clapperboard","shorts & clips"),
    ("gem","Ionex Premium "),
    ("workflow","Creator studio"),
    ("orbit","Discover"),
    ("history","History"),
    ("bookmark_checked","Saved & Playlists"),
    ("Play_square","video_workspace"),
    ("radio tower","Live_community"),
]
def __init__(self) -> None:
    defaults:dict[str,Any]={
        "Ionex_video_page":"Discover",
        "Ionex_video_query":"",
        "Ionex_video_history":[],

        "Ionex_video_saved":[],
        "Ionex_video_playlists":{"Growth_Queu":[]},
        "Ionex_video_clip_start":0,

        "Ionex_video_clip_end":120,
        "Ionex_video_goal":"Understand unique information for time productivity",
        "Ionex_video_mood":"Curious",

        "Ionex_video_duration":"Any_Duration",
        "Ionex_video_notes": {},
        "Ionex_video_category": "All",

    "Ionex_video_custom_categories": [
        "All",
        "Education",
        "Skills_Projects",
        "Motivation",
        "Career_Growth",
        "University_Advanced_knowledge",
        "Science_Research",
        "Innovation_Ideas",
        "Technology_Engineering",
        "Knowledge_Documentaries",
    ],
    }
def inject_style(
    BG: str = BG,
    PANEL: str = PANEL,
    BLUE: str = BLUE,
    VIOLET: str = VIOLET,
    CYAN: str = CYAN,
    TEXT: str = TEXT,
) -> None:

    st.markdown(
        f"""
        <style>
        :root {{
            --ionex-bg: {BG};
            --ionex-panel: {PANEL};
            --ionex-blue: {BLUE};
            --ionex-violet: {VIOLET};
            --ionex-cyan: {CYAN};
            --ionex-text: {TEXT};
        }}

        .stApp {{
            background:
                radial-gradient(ellipse at 12% 0%,
                    rgba(184, 161, 234, 0.18), transparent 35%),
                radial-gradient(ellipse at 92% 9%,
                    rgba(47, 131, 190, 0.11), transparent 31%),
                var(--ionex-bg);
            color: var(--ionex-text);
        }}
        </style>
        """,
        unsafe_allow_html=True,
    )
#======================================================================================
#  FIRST VIDEO  DISPLAY
#======================================================================================

import streamlit as st
import html


def render_ionex_discover(videos):

    st.markdown("""
    <style>
    .ionex-discover {
        color: #E8ECF8;
        font-family: Inter, sans-serif;
    }

    .ionex-heading {
        font-size: 27px;
        font-weight: 700;
        letter-spacing: 1px;
        margin-bottom: 5px;
    }

    .ionex-subheading {
        color: #8995B2;
        font-size: 13px;
        margin-bottom: 25px;
    }

    .ionex-video-card {
        background: #0D111C;
        border: 1px solid #20283B;
        border-radius: 14px;
        overflow: hidden;
        margin-bottom: 20px;
        transition: border-color .2s ease;
    }

    .ionex-video-card:hover {
        border-color: #718BFF;
    }

    .ionex-thumbnail {
        width: 100%;
        aspect-ratio: 16 / 9;
        object-fit: cover;
        display: block;
    }

    .ionex-video-info {
        padding: 14px;
    }

    .ionex-video-title {
        color: #F1F4FF;
        font-size: 15px;
        font-weight: 650;
        line-height: 1.5;
        margin-bottom: 8px;
    }

    .ionex-video-channel {
        color: #929DB7;
        font-size: 12px;
    }

    .ionex-video-category {
        color: #79DFFF;
        font-size: 10px;
        letter-spacing: 1px;
        margin-bottom: 8px;
        text-transform: uppercase;
    }

    .ionex-video-open {
        display: block;
        text-decoration: none;
        color: inherit;
    }
    </style>
    """, unsafe_allow_html=True)

    st.markdown(
        """
        <div class="ionex-discover">
        <div class="ionex-heading">IONEX</div>
        <div class="ionex-subheading">
            Discover knowledge. Explore ideas. Build your future.
        </div>
    </div>
    """, 
    unsafe_allow_html=True
)

    if not videos:
        st.info("No videos available yet.")
        return

    columns = st.columns(3, gap="medium")

    for index,video in enumerate(videos):
        with columns[index%3]:
            if isinstance(video, dict):
                get = video.get
            else:
                get = lambda key, default=None: getattr(
                    video, key, default
                )

        title = html.escape(str(get("title", "Untitled video")))
        channel = html.escape(str(get("channel_title", get("channel", "Unknown channel"))))
        category = html.escape(str(get("category", "Knowledge")))
        thumbnail = html.escape(str(get("thumbnail_url", get("thumbnail", ""))), quote=True)
        video_url = html.escape(str(get("video_url", get("url", ""))), quote=True)

        with columns[index % 3]:

            st.markdown(
                """
                <div class="ionex-video-card">
                <a class="ionex-video-open"
                   href="{video_url}"
                   target="_blank"
                   rel="noopener noreferrer">
                    <img class="ionex-thumbnail"
                         src="{thumbnail}"
                         alt="Video thumbnail">
                    <div class="ionex-video-info">
                        <div class="ionex-video-category">
                            {category}
                        </div>
                        <div class="ionex-video-title">
                            {title}
                        </div>
                        <div class="ionex-video-channel">
                            {channel}
                        </div>
                    </div>
                </a>
            </div>
            """, 
unsafe_allow_html=True
)
with columns[index % 3]:
    st.markdown(
        """
        <div class="ionex-video-card">
        <a class="ionex-video-open"
        href="{video_url}"
        target="_blank"
        rel="noopener noreferrer">
        <img class="ionex-thumbnail"
        src="{thumbnail}"
        alt="Video thumbnail">

        <div class="ionex-video-info">
        <div class="ionex-video-category">
        {category}
        </div>

        <div class="ionex-video-title">
        {title}
        </div>

        <div class="ionex-video-channel">
        {channel}
        </div>
    </div>
</a>
</div>
""",
unsafe_allow_html=True,
)
# -----------------------------------------
# IONEX MAIN NAVIGATION
# -----------------------------------------

MAIN_NAVIGATION = [
    ("Home", "ionex-home"),
    ("Learning", "ionex-learning"),
    ("Labs", "ionex-labs"),
    ("Career & Business", "ionex-career"),
    ("Ideas & Future", "ionex-future"),
    ("Library", "ionex-library"),
    ("Progress", "ionex-progress"),
    ("Videos", "ionex-videos"),
]
if "page" not in st.session_state:
    st.session_state.page="Home"
# -----------------------------------------
# IONEX TOP NAVIGATION
# -----------------------------------------

st.markdown(
    """
    <div class="ionex-navigation">
        <div class="ionex-nav-title">IONEX</div>
        <div class="ionex-nav-line"></div>
    </div>
    """,
    unsafe_allow_html=True,
)
nav_columns=st.columns(8)

st.markdown(
    """
    <style>
    .ionex-nav {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
        width: 100%;
        white-space: nowrap;
    }

    .ionex-nav a {
        text-decoration: none;
        display: inline-block;
    }
    </style>
    """,
    unsafe_allow_html=True,
)

st.markdown(
    """
    <div class="ionex-nav">
        <a href="?page=Home" target="_self">Home</a>
        <a href="?page=Learning" target="_self">Learning</a>
        <a href="?page=Labs" target="_self">Labs</a>
        <a href="?page=Career%20%26%20Business" target="_self">Career & Business</a>
        <a href="?page=Ideas%20%26%20Future" target="_self">Ideas & Future</a>
        <a href="?page=Library" target="_self">Library</a>
        <a href="?page=Progress" target="_self">Progress</a>
        <a href="?page=Videos" target="_self">Videos</a>
    </div>
    """,
    unsafe_allow_html=True,
)

page=st.session_state.page
