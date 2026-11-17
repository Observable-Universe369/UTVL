First Video Display

#======================================================================================
#  FIRST VIDEO  DISPLAY
#======================================================================================

import streamlit as st
import html
from All_in_One_Utility import Utility_Category, initialize_video_services

#----------------------------------Initial Mechanism-------------------------------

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

st.write("Have a great day ahead !")
st.write("Innovation is the greatest driver of progress. Let's innovate together and create a better future for Humanity.")

if "page"not in st.session_state:
      st.session_state.page="Videos"
      
page=st.session_state.page
)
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

page=st.session_state.page

if page == "Videos":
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

    st.markdown("""
    <div class="ionex-discover">
        <div class="ionex-heading">IONEX</div>
        <div class="ionex-subheading">
            Discover knowledge. Explore ideas. Build your future.
        </div>
    </div>
    """, unsafe_allow_html=True)

    if not videos:
        st.info("No videos available yet.")
        return

    columns = st.columns(3, gap="medium")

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

        with columns[index % 3]:
            st.markdown(f"""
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
            """, unsafe_allow_html=True)

# ==========================================
# IONEX VIDEO DISCOVERY INTEGRATION
# ==========================================

def ionex_load_first_video(
    category,
    query = "growth",
    max_results = 50,
):
    database,ingestion=initialize_video_services()

    result = ingestion.discover_videos(
        category=category,
        query = query,
        max_results=max_results,
        page_token = None,
    ) 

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

def render_ionex_load_first_videos(
    category,
    query="growth",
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
    
    st.markdown("### Enjoy Learning")

    ionex_play_video(selected_video)

    st.markdown("### Explore More")
        
    render_ionex_discover(videos)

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
    ionex_hero(
        "YOUR LEARNING UNIVERSE",
        "Think beyond. Build without limits.",
        "Discover useful knowledge, develop valuable skills, "
        "and turn focused learning into meaningful progress.",
    )
    render_ionex_load_first_videos(
        category=Utility_Category.MOTIVATION,
        query="success and growth motivation",
    )
    
    video = st.session_state.get("ionex_selected_video")

    if not video:
        st.info("Open a video from the Homepage to load it in the Workspace.")
        return

    st.markdown(f"###{video.get('title','selected video')}")

    url = (
        video.get("url")
        or video.get("source_url")
        or video.get("video_url")
    )
    if url:
        st.video(url)
    else:
        st.warning("This record has no playback url connected.")

    video_id = str(
        video.get("video_id")
        or video.get("id")
        or video.get('title','selected_video')
    )
    notes_key = f"Notes ~ {video_id}"

    if notes_key not in st.session_state:
        st.session_state[notes_key] = " "
        
    notes_key = f"Notes ~ {video_id}"

    st.markdown(
        """
        <style>
        div[data-testid="stTextArea"] textarea {
            background-color: #0D111C !important;
            color: #FFFFFF !important;
            border: 1px solid #414653 !important;
            border-radius: 18px !important;
            padding: 14px 16px !important;
            font-family: Arial, sans-serif !important;
            font-size: 15px !important;
            line-height: 1.6 !important;
            transition: border-color 0.2s ease,
                        box-shadow 0.2s ease !important;
        }

        div[data-testid="stTextArea"] textarea:focus {
            border-color: #8874FF !important;
            box-shadow: 0 0 0 1px #8874FF !important;
        }

        div[data-testid="stTextArea"] textarea::placeholder {
            color: #8991A3 !important;
        }
        </style>
        """,
        unsafe_allow_html=True,
    )

    st.text_area(
        "Learning notes",
        placeholder="✍️ Capture a thought or precious idea...",
        key=notes_key,
        height="content",
        label_visibility="collapsed",
    )

    saved_notes = st.session_state[notes_key]
