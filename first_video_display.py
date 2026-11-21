
#======================================================================================
#  FIRST VIDEO  DISPLAY
#======================================================================================

import streamlit as st
import html
from All_in_One_Utility import Utility_Category ,initialize_video_services
import os
import streamlit as st
from copy import deepcopy
from urllib.parse import urlparse,parse_qs
import re
from typing import Any 

def ionex_video_system_ui():
    st.markdown("""
    <style>

    /* =========================================
       IONEX VIDEO SYSTEM — GLOBAL DESIGN
    ========================================= */

    :root {
        --ionex-bg: #070B18;
        --ionex-surface: #0D1427;
        --ionex-card: #111C30;
        --ionex-border: rgba(136,116,255,0.20);
        --ionex-cyan: #55D8FF;
        --ionex-violet: #8874FF;
        --ionex-blue: #7798FF;
        --ionex-text: #F3F6FF;
        --ionex-muted: #A8B5D0;
    }

    /* MAIN BACKGROUND */

    .stApp {
        background: var(--ionex-bg) !important;
        color: var(--ionex-text) !important;
    }

    [data-testid="stAppViewContainer"] {
        background:
            radial-gradient(
                ellipse at 15% 0%,
                rgba(85,216,255,0.055),
                transparent 38%
            ),
            radial-gradient(
                ellipse at 90% 15%,
                rgba(136,116,255,0.075),
                transparent 35%
            ),
            #070B18 !important;
    }

    [data-testid="stHeader"] {
        background: rgba(7,11,24,0.92) !important;
    }

    [data-testid="stMain"] {
        background: transparent !important;
    }

    .main .block-container {
        max-width: 1450px;
        padding-top: 2rem;
        padding-bottom: 4rem;
    }

    /* SIDEBAR */

    [data-testid="stSidebar"] {
        background: #0A1020 !important;
        border-right: 1px solid rgba(85,216,255,0.12);
    }

    [data-testid="stSidebar"] > div:first-child {
        background: transparent !important;
    }

    [data-testid="stSidebar"] * {
        color: var(--ionex-text);
    }

    [data-testid="stSidebar"] [data-testid="stMarkdownContainer"] p {
        color: var(--ionex-muted);
    }

    /* HEADINGS AND TEXT */

    h1, h2, h3, h4 {
        color: var(--ionex-text) !important;
        letter-spacing: -0.5px;
    }

    p, label, .stMarkdown {
        color: var(--ionex-text);
    }

    [data-testid="stCaptionContainer"] {
        color: var(--ionex-muted) !important;
    }

    /* SEARCH INPUT AND TEXT INPUT */

    div[data-testid="stTextInput"] input {
        background: #0D1427 !important;
        color: #FFFFFF !important;
        border: 1px solid rgba(136,116,255,0.30) !important;
        border-radius: 16px !important;
        min-height: 54px !important;
        padding: 12px 18px !important;
        transition: all 0.2s ease;
    }

    div[data-testid="stTextInput"] input:focus {
        border-color: var(--ionex-cyan) !important;
        box-shadow: 0 0 0 2px rgba(85,216,255,0.12) !important;
    }

    div[data-testid="stTextInput"] input::placeholder {
        color: #8290AA !important;
    }

    /* SELECTBOX */

    div[data-testid="stSelectbox"] div[data-baseweb="select"] > div {
        background: #0D1427 !important;
        color: #FFFFFF !important;
        border: 1px solid rgba(85,216,255,0.25) !important;
        border-radius: 13px !important;
        min-height: 48px !important;
    }

    div[data-testid="stSelectbox"] svg {
        fill: var(--ionex-cyan) !important;
    }

    /* SELECTBOX DROPDOWN */

    div[data-baseweb="popover"] {
        background: #111C30 !important;
        border: 1px solid var(--ionex-border) !important;
        border-radius: 12px !important;
    }

    div[data-baseweb="menu"] {
        background: #111C30 !important;
    }

    div[data-baseweb="menu"] li {
        color: #F3F6FF !important;
    }

    div[data-baseweb="menu"] li:hover {
        background: rgba(85,216,255,0.12) !important;
    }

    /* TEXT AREA / DESCRIPTION */

    div[data-testid="stTextArea"] textarea {
        background: #0D1427 !important;
        color: #FFFFFF !important;
        border: 1px solid rgba(136,116,255,0.28) !important;
        border-radius: 14px !important;
        padding: 14px !important;
        min-height: 120px !important;
    }

    div[data-testid="stTextArea"] textarea:focus {
        border-color: var(--ionex-violet) !important;
        box-shadow: 0 0 0 2px rgba(136,116,255,0.12) !important;
    }

    /* BUTTONS */

    div[data-testid="stButton"] button {
        background: linear-gradient(
            115deg,
            #8874FF,
            #55D8FF
        ) !important;
        color: #070B18 !important;
        border: none !important;
        border-radius: 12px !important;
        font-weight: 650 !important;
        min-height: 43px !important;
        transition: all 0.2s ease;
    }

    div[data-testid="stButton"] button:hover {
        box-shadow: 0 0 20px rgba(85,216,255,0.20);
        transform: translateY(-1px);
    }

    div[data-testid="stButton"] button:active {
        transform: scale(0.98);
    }

    /* SECONDARY BUTTONS */

    div[data-testid="stButton"] button[kind="secondary"] {
        background: #111C30 !important;
        color: #DCE7FF !important;
        border: 1px solid rgba(85,216,255,0.22) !important;
    }

    /* VIDEO CARDS / BORDERED CONTAINERS */

    [data-testid="stVerticalBlockBorderWrapper"] {
        background: rgba(17,28,48,0.78) !important;
        border: 1px solid rgba(136,116,255,0.17) !important;
        border-radius: 17px !important;
        transition: border-color 0.2s ease,
                    box-shadow 0.2s ease;
    }

    [data-testid="stVerticalBlockBorderWrapper"]:hover {
        border-color: rgba(85,216,255,0.40) !important;
        box-shadow: 0 5px 24px rgba(0,0,0,0.18);
    }

    /* TABS */

    div[data-testid="stTabs"] button {
        color: #A8B5D0 !important;
        border-radius: 10px !important;
    }

    div[data-testid="stTabs"] button[aria-selected="true"] {
        color: var(--ionex-cyan) !important;
        border-bottom: 2px solid var(--ionex-cyan) !important;
    }

    /* EXPANDERS */

    [data-testid="stExpander"] {
        background: #0D1427 !important;
        border: 1px solid var(--ionex-border) !important;
        border-radius: 13px !important;
    }

    /* CHECKBOXES */

    [data-testid="stCheckbox"] label {
        color: var(--ionex-text) !important;
    }

    /* DIVIDERS */

    hr {
        border-color: rgba(136,116,255,0.15) !important;
    }

    /* SCROLLBAR */

    ::-webkit-scrollbar {
        width: 7px;
    }

    ::-webkit-scrollbar-track {
        background: #070B18;
    }

    ::-webkit-scrollbar-thumb {
        background: #344466;
        border-radius: 10px;
    }

    ::-webkit-scrollbar-thumb:hover {
        background: #7798FF;
    }

    /* REMOVE UNNECESSARY INPUT INSTRUCTIONS */

    [data-testid="InputInstructions"] {
        display: none !important;
    }

    /* MOBILE RESPONSIVENESS */

    @media (max-width: 768px) {
        .main .block-container {
            padding: 1rem 0.8rem 3rem 0.8rem;
        }

        div[data-testid="stTextInput"] input {
            min-height: 49px !important;
        }

        h1 {
            font-size: 1.8rem !important;
        }
    }

    </style>
    """, unsafe_allow_html=True)

st.set_page_config(
    page_title="Ionex", 
    page_icon="⚡",
    layout="wide",
)
ionex_video_system_ui()
if "page" not in st.session_state:
    st.session_state.page="Videos"
    
if "Ionex_video_page"not in st.session_state:
      st.session_state["Ionex_video_page"]="Videos"
    
page=st.session_state.page

#---------------------UI of Video-Stystem-----------------------------------------------
st.markdown(
    """
    <style>

    /* MAIN CONTENT WIDTH AND SPACING */
    .block-container {
        padding-top: 0.5rem;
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
MUTED="#9AA6BD"
TEXT="#F3F6FF"

#Categories

categories=[
    "Utility",
    "Education",
    "Skills_Projects",
    "Motivation",
    "Career_Growth",
    "University_Advanced knowledge",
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
        "Education",
        "Skills_Projects",
        "Motivation",
        "Career_Growth",
        "University_Advanced knowledge",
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
#------------------------------------------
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
    st.session_state.page="Videos"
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
nav_columns=st.columns(1)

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
        <a href="?page=Videos" target="_self">Videos</a>
    </div>
    """,
    unsafe_allow_html=True,
)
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

    if not videos:
        st.info("No videos available yet.")

    columns = st.columns(2, gap="medium")

    for index, video in enumerate(videos):

        if isinstance(video, dict):
            get = video.get
        else:
            get = lambda key, default=None: getattr(
                video, key, default
            )
        channel = html.escape(
            str(get("channel_name", get("channel", "Unknown channel")))
        )
        category = html.escape(str(get("category", "Knowledge")))
        thumbnail = html.escape(str(get("thumbnail_url", "")), quote=True)
        video_url = html.escape(str(get("source_url", "")), quote=True)
        title = html.escape(str(get("title", "Untitled video")))

        with columns[index % 2]:
            st.markdown(
                f"""
                <div class="ionex-video-card">
                <img
                class="ionex-thumbnail"
                    src="{thumbnail}"
                    alt="Video thumbnail">
                    <div class="ionex-video-info">
                        <div class="ionex-video-category">{category}</div>
                        <div class="ionex-video-title">{title}</div>
                        <div class="ionex-video-channel">{channel}</div>
                    </div>
                </div>
            """,
            unsafe_allow_html=True,
            )
# ==========================================
# IONEX VIDEO DISCOVERY INTEGRATION
# ==========================================

query=st.text_input(
    "Search what you want to learn ?",
    placeholder="Enter any skill , conecpt  or idea you wanna learn...",
    key="Ionex_search_query",
)
search_query = query.strip() or "Success Motivation & Sonu Sharma "
    
def ionex_load_first_video(
    category = None,
    query = None,
    max_results = 50,
):
    database,ingestion=initialize_video_services()

    result = ingestion.discover_videos(
        category=category,
        query = query,
        max_results=max_results,
        page_token = None,
    ) 
    if not isinstance(query,str) or not query.strip():
        raise ValueError("Search query must be a non-empty string.")
        
    if not isinstance(result, dict):
        raise TypeError(
            "Video discovery must return a dictionary."
        )

    videos = result.get("items",[])

    if not videos:
        return []

    return videos

def ionex_play_video(video):

    if isinstance(video, dict):
        video_url = video.get("source_url")
    else:
        video_url = getattr(video, "source_url", None)

    if not video_url:
        st.error("Video source URL is missing.")
        return

    st.video(video_url) 
    
categories = {
    "UTILITY":Utility_Category.UTILITY,
    "Education": Utility_Category.EDUCATION,
    "Skills Projects": Utility_Category.SKILLS_PROJECTS,
    "Motivation": Utility_Category.MOTIVATION,
    "Career Growth": Utility_Category.CAREER_GROWTH,
    "Science & Research": Utility_Category.SCIENCE_RESEARCH,
    "Innovation & Ideas": Utility_Category.INNOVATION_IDEAS,
    "Technology & Engineering": Utility_Category.TECHNOLOGY_ENGINEERING,
    "Knowledge Documentaries": Utility_Category.KNOWLEDGE_DOCUMENTARIES,
    "University & Advanced Knowledge": Utility_Category.UNIVERSITY_ADVANCED_KNOWLEDGE,
    }   
selected_category = st.selectbox(
    "Choose category",
    options=categories.keys(),
    key="Ionex_Video_Category",
) 

selected_category = categories[selected_category]

def render_ionex_load_first_videos(
    category,
    query,
):
    videos= ionex_load_first_video(
        category=category,
        query=query,
        max_results=50,
)
    if not videos:
        st.info("No videos found.")
        return

    selected_video = videos[0]

    if "ionex_selected_video" not in st.session_state:
        st.session_state["ionex_selected_video"]=selected_video
    
    st.markdown("### Enjoy Learning")
    
    video = st.session_state.get("ionex_selected_video")
    
    st.markdown("### Explore More")
        
    render_ionex_discover(videos)

def ionex_hero(eyebrow, title, description):
    st.markdown(
        f"""
        <section class="ionex-hero">
            <div class="ionex-hero-content">
                <div class="ionex-hero-eyebrow">{html.escape(eyebrow)}</div>
                <h1>{html.escape(title)}</h1>
                <p>{html.escape(description)}</p>
            </div>
        </section>

        <style>
        .ionex-hero {{
            width: 100%;
            padding: 38px 34px;
            margin: 12px 0 30px 0;
            background: linear-gradient(
                120deg,
                #0D111C 0%,
                #15152B 55%,
                #10202C 100%
            );
            border: 1px solid rgba(167, 139, 250, 0.20);
            border-radius: 22px;
        }}

        .ionex-hero-content {{
            max-width: 850px;
        }}

        .ionex-hero-eyebrow {{
            color: #67E8F9;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 3px;
            margin-bottom: 14px;
        }}

        .ionex-hero h1 {{
            color: #F3F6FF;
            font-size: clamp(28px, 4vw, 46px);
            font-weight: 750;
            line-height: 1.15;
            margin: 0 0 14px 0;
        }}

        .ionex-hero p {{
            color: #AAB5CC;
            font-size: 16px;
            line-height: 1.7;
            margin: 0;
        }}

        @media (max-width: 640px) {{
            .ionex-hero {{
                padding: 26px 20px;
                border-radius: 16px;
            }}
        }}
        </style>
        """,
        unsafe_allow_html=True,
    )
   # IONEX CHATGPT-STYLE SEARCH COMPOSER
st.markdown("""
<style>

/* Remove Streamlit textarea wrapper appearance */
div[data-testid="stTextArea"] {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
}

/* Remove extra wrapper styling */
div[data-testid="stTextArea"] > div {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
}

/* IONEX composer */
div[data-testid="stTextArea"] textarea {
    background: #0D1427 !important;
    color: #FFFFFF !important;
    border: 1px solid rgba(136,116,255,0.35) !important;
    border-radius: 24px !important;
    padding: 20px !important;
    min-height: 105px !important;
    font-size: 16px !important;
    resize: none !important;
    box-shadow: none !important;
}

/* Focus */
div[data-testid="stTextArea"] textarea:focus {
    border: 1px solid #8874FF !important;
    box-shadow: 0 0 0 2px rgba(136,116,255,0.12) !important;
}

/* Hide Streamlit keyboard instructions */
div[data-testid="InputInstructions"] {
    display: none !important;
}

/* =================================
   IONEX INPUT SYSTEM
================================= */

/* TEXT INPUT - VIOLET */
div[data-testid="stTextInput"] input {
    background: #151329 !important;
    color: #FFFFFF !important;
    border: 1px solid rgba(136,116,255,0.40) !important;
    border-radius: 14px !important;
    min-height: 48px !important;
}

div[data-testid="stTextInput"] input:focus {
    border-color: #8874FF !important;
    box-shadow: 0 0 0 2px rgba(136,116,255,0.13) !important;
}

/* SELECTBOX - CYAN */
div[data-testid="stSelectbox"] div[data-baseweb="select"] > div {
    background: #101E29 !important;
    border: 1px solid rgba(85,216,255,0.40) !important;
    border-radius: 13px !important;
    color: #FFFFFF !important;
    min-height: 46px !important;
}

div[data-testid="stSelectbox"] svg {
    fill: #55D8FF !important;
}


/* NUMBER INPUT - GREEN */
div[data-testid="stNumberInput"] input {
    background: #10231F !important;
    color: #FFFFFF !important;
    border: 1px solid rgba(52,211,153,0.40) !important;
    border-radius: 13px !important;
}

div[data-testid="stNumberInput"] button {
    background: #10231F !important;
    color: #34D399 !important;
    border: none !important;
}


/* MULTISELECT - AMBER */
div[data-testid="stMultiSelect"] div[data-baseweb="select"] > div {
    background: #251D11 !important;
    border: 1px solid rgba(245,185,66,0.40) !important;
    border-radius: 13px !important;
    color: #FFFFFF !important;
}

/* TEXTAREA - BLUE */
div[data-testid="stTextArea"] textarea {
    background: #101A30 !important;
    color: #FFFFFF !important;
    border: 1px solid rgba(119,152,255,0.40) !important;
    border-radius: 16px !important;
    padding: 16px !important;
    resize: vertical !important;
}

div[data-testid="stTextArea"] textarea:focus {
    border-color: #7798FF !important;
    box-shadow: 0 0 0 2px rgba(119,152,255,0.13) !important;
}


/* DATE INPUT - PURPLE */
div[data-testid="stDateInput"] input {
    background: #20152C !important;
    color: #FFFFFF !important;
    border: 1px solid rgba(192,132,252,0.40) !important;
    border-radius: 13px !important;
}


/* PLACEHOLDER COLORS */
div[data-testid="stTextInput"] input::placeholder,
div[data-testid="stTextArea"] textarea::placeholder {
    color: #9296AA !important;
    opacity: 1 !important;
}

</style>
""", unsafe_allow_html=True)

with st.container():
    search_col, action_col = st.columns([8, 1])

    with search_col:
        ionex_search_query = st.text_area(
            "IONEX Search",
            placeholder="Search knowledge, skills, research, technology...",
            key="ionex_library_search",
            label_visibility="collapsed",
            height=90
        )

    with action_col:
        st.write("")
        search_clicked = st.button(
            "↑",
            key="ionex_search_submit"
        )

if search_clicked:
    query = ionex_search_query.strip()

    if not query:
        st.warning("Enter something to search.")
    else:
        st.session_state["ionex_search_query"] = query
        st.session_state["ionex_search_submitted"] = True
        st.rerun()
        
def ionex_page_discover(): 
    """
    Render the IONEX Discover page.

    Displays the Discover page hero section and presents
    useful learning videos retrieved from the IONEX content
    discovery and database systems.

    Allows users to explore available videos, inspect
    their information and select a video for further
    learning in the IONEX Video Workspace.

    Returns:
        None:
            Renders the Discover page through Streamlit components.

    Notes:
        Retrieves approved video records from the IONEX database.

        Video selection is maintained through Streamlit
        session state using the appropriate video identifier.

        Full video playback, learning notes and detailed
        interaction belong to the IONEX Video Workspace.

        Video discovery, database persistence and presentation
        are handled by their respective application components.
    """
    
# UT-VL — Learning Universe Hero

st.markdown("""
    <style>

/* HERO CONTAINER */

.ionex-hero {
    background:
        radial-gradient(
            circle at 90% 15%,
            rgba(139, 116, 255, 0.09),
            transparent 38%
        ),
        linear-gradient(
            115deg,
            #101222,
            #111C2B
        );

    border: 1px solid rgba(174, 157, 255, 0.17);
    border-radius: 28px;

    padding: 58px 66px 62px 66px;
    margin-bottom: 28px;

    font-family: Inter, "Segoe UI", sans-serif;
}

/* EYEBROW TITLE */

.ionex-eyebrow {
    color: #C4B3FF;

    font-family: Inter, "Segoe UI", sans-serif;
    font-size: 14px;
    font-weight: 650;

    letter-spacing: 3px;
    line-height: 1.6;

    margin-bottom: 34px;
}

/* MAIN HEADLINE */

.ionex-headline {
    color: #F4F3FC;

    font-family: Inter, "Segoe UI", sans-serif;
    font-size: clamp(36px, 4.2vw, 53px);

    font-weight: 720;
    letter-spacing: -1.5px;
    line-height: 1.2;

    margin: 0 0 27px 0;
}

/* DESCRIPTION */

.ionex-description {
    color: #B2B9CD;

    font-family: Inter, "Segoe UI", sans-serif;
    font-size: 19px;
    font-weight: 400;

    line-height: 1.85;
    letter-spacing: 0.05px;

    max-width: 1050px;
    margin: 0;
}

/* MOBILE */

@media (max-width: 768px) {

    .ionex-hero {
        padding: 34px 24px;
        border-radius: 21px;
    }

    .ionex-eyebrow {
        font-size: 12px;
        letter-spacing: 2.4px;
        margin-bottom: 25px;
    }

    .ionex-headline {
        font-size: 34px;
        letter-spacing: -0.8px;
        margin-bottom: 20px;
    }

    .ionex-description {
        font-size: 16px;
        line-height: 1.7;
    }
}
/* STREAMLIT MARKDOWN SPACING */

.stMarkdown:has(.ionex-hero) {
    margin-top: 0 !important;
    margin-bottom: 0 !important;
}

.ionex-hero {
    width: 100%;
    box-sizing: border-box;
}
</style>
""", 
unsafe_allow_html=True
)
st.markdown(
    """
    <div class="ionex-hero">

        <div class="ionex-eyebrow">
            YOUR LEARNING UNIVERSE
        </div>

        <h1 class="ionex-headline">
            Think beyond. Build without limits.
        </h1>

        <p class="ionex-description">
            Discover useful knowledge, develop valuable skills,
            and turn focused learning into meaningful progress.
        </p>

    </div>
            
    """, 
unsafe_allow_html=True
)

if page == "Videos":
    st.markdown("### Explore IONEX")

video=st.session_state.get("ionex_selected_video")
    
if not video:
    st.info("Open a video from the Homepage to load it in the Workspace.")
    
ionex_play_video(video)

if isinstance(video,dict):
    st.markdown(f"{video.get('title','selected video')}")
    
render_ionex_load_first_videos(
    category=selected_category,
    query=search_query
    )
def render_utility_interface():
    query_col,category_col = st.columns(2)

    with query_col:st.text_input(
        "Search",
        key="ionex_search_bar",
    )
    with category_col:st.selectbox(
        "Category",
        VIDEO_CATEGORIES,
        key="ionex_category",
    )  

filter_col,duration_col,mood_col = st.columns(3)

with filter_col:
    st.selectbox(
        "Learning Objective",
        [
            "Explore",
            "Understand a concept",
            "Build a Project",
            "Learn a new Skill",
            "Career Development",
            "Research a Topic",
        ],
        key="ionex_video_goal",
    )

# Available learning time
with duration_col:
    st.selectbox(
        "Available Time",
        [
            "Under 5 Min",
            "5-15 Min",
            "15-30 Min",
            "30-60 Min",
            "Over an Hour",
            "No Preference",
        ],
        key="ionex_video_duration",

    )

# Optional mood preference
with mood_col:
    st.selectbox(
        "How are you Today ?",
        [
            "No Preference",
            "Curious",
            "Relaxed",
            "Low Energy",
            "Frustrated",
            "Other/Prefer Not to Say",
        ],
        key="ionex_mood_system",
    )
    
    st.text_area(
        "Tell what you want ?",
        placeholder=(
            "Describe what you'd like to learn "
            "Tell what is your mind working on..."
        ),
        key="ionex_video_context",
    )

video_page = st.session_state.Ionex_video_page

if video_page == "Videos":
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
