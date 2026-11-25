`
#======================================================================================
#  FIRST VIDEO  DISPLAY
#======================================================================================
from dataclasses import dataclass,field
import html
from enum import Enum
from typing import Optional
import math
import streamlit as st
import logging
import socket   
import random
import time
from html import escape
from email.utils import parsedate_to_datetime
from datetime import datetime, timezone
import json
from pathlib import Path
import os
import requests
import psycopg
from psycopg_pool import ConnectionPool
from contextlib import contextmanager
import sqlite3
import re
from urllib.error import HTTPError,URLError
from urllib.parse import urlencode,parse_qs,quote,urlparse
from urllib.request import Request,urlopen
from copy import deepcopy
from typing import Any 


import streamlit as st

st.set_page_config(
    page_title="utvl", 
    page_icon="⚡",
    layout="wide",
)

def utvl_home_ui():

# ============================================================
# UT-VL | PREMIUM VIDEO EXPERIENCE
# Video-only home and discovery interface
# ============================================================

import streamlit as st
import base64
from pathlib import Path

# ------------------------------------------------------------
# IMAGE ASSET
# ------------------------------------------------------------

hero_path = Path("assets/utvl_hero.png")

hero_background = ""

if hero_path.exists():
    hero_data = base64.b64encode(
        hero_path.read_bytes()
    ).decode("utf-8")

    hero_background = (
        f"url('data:image/png;base64,{hero_data}')"
    )


# ------------------------------------------------------------
# DESIGN SYSTEM
# ------------------------------------------------------------

st.markdown(f"""
<style>

:root {{
    --background: #050711;
    --panel: #0D1021;
    --purple: #A43CFF;
    --violet: #8B5CFF;
    --cyan: #00DFFF;
    --magenta: #E34BFF;
    --white: #F8F7FF;
    --muted: #A0A6C1;
}}

.stApp {{
    background:
        radial-gradient(ellipse at 70% 0%,
        rgba(87,37,170,.13), transparent 40%),
        #050711;
    color: var(--white);
}}

[data-testid="stHeader"] {{
    background: transparent;
}}

[data-testid="stMainBlockContainer"] {{
    max-width: 1650px;
    padding-top: 1rem;
    padding-bottom: 3rem;
}}

#MainMenu, footer {{
    visibility: hidden;
}}

/* SIDEBAR */

[data-testid="stSidebar"] {{
    background: #080B19;
    border-right: 1px solid rgba(148,100,255,.17);
}}

[data-testid="stSidebar"] > div:first-child {{
    padding: 24px 15px;
}}

.utvl-logo {{
    font-size: 32px;
    font-weight: 900;
    letter-spacing: 2px;
    color: white;
    margin-left: 8px;
}}

.utvl-logo span {{
    color: #B64BFF;
}}

.utvl-caption {{
    font-size: 9px;
    letter-spacing: 1.8px;
    color: #9BA3C2;
    margin: 4px 0 35px 9px;
}}

.utvl-nav-label {{
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 2px;
    color: #858DBB;
    margin: 23px 0 12px 8px;
}}

[data-testid="stSidebar"] .stButton button {{
    background: transparent;
    color: #D1D3E7;
    border: 1px solid transparent;
    border-radius: 30px;
    text-align: left;
    font-size: 13px;
    font-weight: 550;
    padding: 11px 14px;
    transition: .25s ease;
}}

[data-testid="stSidebar"] .stButton button:hover {{
    background: linear-gradient(
        100deg,
        rgba(161,48,255,.32),
        rgba(45,118,255,.18)
    );
    border-color: rgba(174,93,255,.65);
    color: white;
    box-shadow: 0 0 20px rgba(145,56,255,.2);
}}

/* TOP BAR */

.utvl-top {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 0 0 24px;
}}

.utvl-top-label {{
    color: #A5A9C5;
    font-size: 10px;
    letter-spacing: 2px;
    font-weight: 750;
}}

/* SEARCH */

.stTextInput input {{
    background: #11142A !important;
    color: white !important;
    border: 1px solid rgba(160,119,255,.4) !important;
    border-radius: 30px !important;
    min-height: 47px;
    padding-left: 18px;
    font-size: 13px;
}}

.stTextInput input:focus {{
    border-color: #B84BFF !important;
    box-shadow: 0 0 17px rgba(158,66,255,.2) !important;
}}

/* HERO */

.utvl-hero {{
    position: relative;
    isolation: isolate;
    overflow: hidden;
    min-height: 420px;
    border-radius: 20px;
    border: 1px solid rgba(155,112,255,.4);
    margin: 10px 0 25px;

    background-color: #101124;
    background-image:
        linear-gradient(
            90deg,
            rgba(5,7,19,.98) 0%,
            rgba(7,8,25,.91) 35%,
            rgba(7,8,25,.12) 100%
        ),
        {hero_background if hero_background else "radial-gradient(circle at 80% 40%, #423078, #101124 55%)"};

    background-size: cover;
    background-position: center;
}}

.utvl-hero-content {{
    position: relative;
    z-index: 2;
    padding: 52px 32px;
    max-width: 720px;
}}

.utvl-hero-tag {{
    display: inline-block;
    padding: 8px 13px;
    border: 1px solid rgba(0,220,255,.5);
    border-radius: 30px;
    background: rgba(0,220,255,.08);
    color: #42E8FF;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1.5px;
}}

.utvl-hero h1 {{
    font-size: clamp(39px,5vw,67px);
    line-height: 1.05;
    font-weight: 900;
    letter-spacing: -2.5px;
    color: white;
    margin: 24px 0 12px;
}}

.utvl-hero h1 span {{
    background: linear-gradient(
        90deg,
        #D45AFF,
        #9D71FF,
        #00DFFF
    );
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}}

.utvl-hero-description {{
    font-size: 14px;
    color: #D0D0E1;
    line-height: 1.8;
    max-width: 490px;
    margin-top: 18px;
}}

.utvl-hero-motto {{
    color: #C7B4FF;
    font-size: 10px;
    letter-spacing: 2px;
    font-weight: 750;
    margin-top: 28px;
}}

/* SECTION HEADINGS */

.utvl-section-title {{
    color: white;
    font-size: 22px;
    font-weight: 850;
    margin: 28px 0 4px;
}}

.utvl-section-subtitle {{
    color: #9299B5;
    font-size: 11px;
    margin-bottom: 17px;
}}

/* VIDEO CARDS */

.utvl-video-card {{
    background: linear-gradient(
        145deg,
        #11162C,
        #0B1020
    );
    border: 1px solid rgba(151,110,255,.28);
    border-radius: 14px;
    padding: 12px;
    min-height: 140px;
    transition: .25s ease;
}}

.utvl-video-card:hover {{
    border-color: #9B58FF;
    box-shadow: 0 0 23px rgba(139,75,255,.16);
    transform: translateY(-3px);
}}

.utvl-video-title {{
    color: #F5F4FF;
    font-size: 13px;
    font-weight: 750;
    margin: 9px 0 6px;
}}

.utvl-video-meta {{
    color: #9DA4BD;
    font-size: 10px;
    line-height: 1.7;
}}

.utvl-video-tag {{
    color: #56DFFF;
    font-size: 9px;
    letter-spacing: 1.3px;
    font-weight: 800;
}}

/* ACTIVITY PANEL */

.utvl-activity {{
    background: linear-gradient(
        145deg,
        #171333,
        #101A30
    );
    border: 1px solid rgba(0,213,255,.48);
    border-radius: 17px;
    padding: 22px;
    box-shadow: 0 0 25px rgba(0,170,255,.07);
}}

.utvl-activity-label {{
    font-size: 10px;
    color: #69E9FF;
    letter-spacing: 2px;
    font-weight: 800;
}}

.utvl-activity-title {{
    font-size: 20px;
    font-weight: 850;
    color: white;
    margin: 15px 0 8px;
}}

.utvl-activity-description {{
    color: #B4B9D0;
    font-size: 11px;
    line-height: 1.8;
}}

/* BUTTONS */

.stButton button {{
    background: linear-gradient(
        100deg,
        #A83DFF,
        #664AFF
    );
    border: 1px solid rgba(204,160,255,.5);
    border-radius: 25px;
    color: white;
    font-weight: 750;
    transition: .25s ease;
}}

.stButton button:hover {{
    background: linear-gradient(
        100deg,
        #C44DFF,
        #387DFF
    );
    border-color: #8AEAFF;
    box-shadow: 0 0 18px rgba(151,75,255,.35);
    color: white;
}}

/* PLAYER */

[data-testid="stVideo"] {{
    border: 1px solid rgba(153,104,255,.35);
    border-radius: 15px;
    overflow: hidden;
}}

@media(max-width:768px) {{
    .utvl-hero {{
        min-height: 360px;
        background-position: 65% center;
    }}

    .utvl-hero-content {{
        padding: 35px 22px;
    }}

    .utvl-hero h1 {{
        font-size: 39px;
    }}
}}

</style>
""", unsafe_allow_html=True)


# ============================================================
# SIDEBAR
# ============================================================

with st.sidebar:

    st.markdown("""
    <div class="utvl-logo">UT<span>·</span>VL</div>
    <div class="utvl-caption">
        USE OF TIME FOR VALUE OF LIFE
    </div>
    <div class="utvl-nav-label">VIDEO EXPERIENCE</div>
    """, unsafe_allow_html=True)

# =========================================================
# UT-VL — CUSTOM NEON NAVIGATION ICONS
# =========================================================

UTVL_NAV_ICONS = {
    "Home": """
    <path d="M3 10.5 12 3l9 7.5"/>
    <path d="M5.5 9.5V21h13V9.5"/>
    <path d="M9 21v-7h6v7"/>
    """,

    "Discover Videos": """
    <circle cx="12" cy="12" r="8.5"/>
    <ellipse cx="12" cy="12" rx="3.5" ry="8.5"/>
    <path d="M3.5 12h17"/>
    <circle cx="17.5" cy="6.5" r="1.5"/>
    """,

    "Video Workspace": """
    <rect x="3" y="4" width="18" height="14" rx="2"/>
    <path d="m10 8 5 3-5 3z"/>
    <path d="M8 22h8M12 18v4"/>
    """,

    "Sparks": """
    <path d="m13 2-9 12h7l-1 8 10-13h-7z"/>
    """,

    "Saved Videos": """
    <path d="M6 3h12v18l-6-4-6 4z"/>
    """,

    "History": """
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
    <path d="M3 3v5h5"/>
    <path d="M12 7v5l3 2"/>
    """,

    "Account": """
    <circle cx="12" cy="12" r="3"/>
    <path d="m19.4 15 .1.1 1.4 1.1-1.5 2.6-1.7-.7a8 8 0 0 1-1.8 1l-.3 1.9h-3l-.3-1.9a8 8 0 0 1-1.8-1l-1.7.7-1.5-2.6 1.4-1.1a8 8 0 0 1 0-2l-1.4-1.1 1.5-2.6 1.7.7a8 8 0 0 1 1.8-1L12 6.2h3l.3 1.9a8 8 0 0 1 1.8 1l1.7-.7 1.5 2.6-1.4 1.1a8 8 0 0 1 0 2z"/>
    """
}


def utvl_icon_svg(name):
    paths = UTVL_NAV_ICONS[name]

    return f"""
    <svg width="27" height="27" viewBox="0 0 24 24"
         fill="none" stroke="url(#utvlGradient)"
         stroke-width="1.6" stroke-linecap="round"
         stroke-linejoin="round"
         xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="utvlGradient"
                x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#C084FC"/>
                <stop offset="55%" stop-color="#818CF8"/>
                <stop offset="100%" stop-color="#67E8F9"/>
            </linearGradient>
        </defs>
        {paths}
    </svg>
    """


# =========================================================
# UT-VL — SIDEBAR NAVIGATION
# =========================================================

def utvl_navigation():

    pages = [
        "Home",
        "Discover Videos",
        "Video Workspace",
        "Sparks",
        "Saved Videos",
        "History",
        "Account",
    ]

    if "utvl_active_page" not in st.session_state:
        st.session_state.utvl_active_page = "Home"

    st.sidebar.markdown("""
        <div style="padding:12px 8px 25px 8px;">
            <div style="
                font-size:29px;
                font-weight:800;
                letter-spacing:2px;
                color:#F4F0FF;">
                UT<span style="color:#A78BFA;">·</span>VL
            </div>
            <div style="
                font-size:9px;
                letter-spacing:2px;
                color:#9CA3AF;
                margin-top:5px;">
                USE OF TIME FOR VALUE OF LIFE
            </div>
        </div>
    """, unsafe_allow_html=True)

    st.sidebar.markdown("""
        <style>
        section[data-testid="stSidebar"] {
            background: #080B16;
            border-right: 1px solid rgba(167,139,250,0.15);
        }

        section[data-testid="stSidebar"] .stButton > button {
            background: transparent;
            color: #AEB4C8;
            border: 1px solid transparent;
            border-radius: 12px;
            width: 100%;
            min-height: 48px;
            text-align: left;
            font-size: 14px;
            font-weight: 500;
            transition: all 0.2s ease;
        }

        section[data-testid="stSidebar"] .stButton > button:hover {
            background: rgba(139,92,246,0.12);
            color: #FFFFFF;
            border: 1px solid rgba(167,139,250,0.3);
        }
        </style>
    """, unsafe_allow_html=True)

    for page in pages:

        selected = st.session_state.utvl_active_page == page

        icon_col, button_col = st.sidebar.columns([0.8, 4])

        with icon_col:
            st.markdown(
                f"""
                <div style="
                    height:48px;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    filter:drop-shadow(0 0 5px rgba(139,92,246,.45));
                ">
                    {utvl_icon_svg(page)}
                </div>
                """,
                unsafe_allow_html=True
            )

        with button_col:
            if st.button(
                page,
                key=f"utvl_nav_{page.lower().replace(' ', '_')}",
                use_container_width=True,
                type="primary" if selected else "secondary"
            ):
                st.session_state.utvl_active_page = page
                st.rerun()

    return st.session_state.utvl_active_page

    for symbol, page in video_navigation:

        if st.button(
            f"{symbol}   {page}",
            key=f"utvl_video_nav_{page}",
            use_container_width=True
        ):
            st.session_state.page = page
            st.rerun()

    st.markdown("""
    <div class="utvl-nav-label">PERSONAL</div>
    """, unsafe_allow_html=True)

    if st.button(
        "⚙   Account",
        key="utvl_video_account",
        use_container_width=True
    ):
        st.session_state.page = "Account"
        st.rerun()


# ============================================================
# TOP SEARCH BAR
# ============================================================

top_left, top_right = st.columns([7, 1])

with top_left:
    st.markdown("""
    <div class="utvl-top-label">
        YOUR KNOWLEDGE. YOUR UNIVERSE.
    </div>
    """, unsafe_allow_html=True)

with top_right:
    st.markdown("""
    <div style="
        text-align:right;
        color:#67E8F9;
        font-size:12px;
        padding-top:4px;">
        ✦ UT-VL
    </div>
    """, unsafe_allow_html=True)

search_query = st.text_input(
    "Search videos",
    placeholder="⌕  Search for videos, topics, courses and ideas...",
    key="utvl_video_search",
    label_visibility="collapsed"
)


# ============================================================
# HERO
# ============================================================

st.markdown("""
<section class="utvl-hero">

    <div class="utvl-hero-content">

        <div class="utvl-hero-tag">
            ✦ YOUR VIDEO UNIVERSE
        </div>

        <h1>
            Think beyond.<br>
            <span>Build without limits.</span>
        </h1>

        <div class="utvl-hero-description">
            Discover extraordinary ideas.
            Explore educational videos.
            Learn from knowledge that moves
            your world forward.
        </div>

        <div class="utvl-hero-motto">
            DREAM. LEARN. CREATE.
        </div>

    </div>

</section>
""", unsafe_allow_html=True)


# ============================================================
# VIDEO DATA ADAPTER
# Accepts dictionaries or Utility_Video dataclass objects
# ============================================================

def utvl_value(video, field, default=None):

    if isinstance(video, dict):
        return video.get(field, default)

    return getattr(video, field, default)


def utvl_video_id(video):

    return str(
        utvl_value(video, "video_id")
        or utvl_value(video, "id")
        or utvl_value(video, "source_url")
        or ""
    )


def utvl_video_url(video):

    return (
        utvl_value(video, "playable_url")
        or utvl_value(video, "video_url")
        or utvl_value(video, "source_url")
        or ""
    )


# ============================================================
# VIDEO DISCOVERY
# Pass your existing approved video list as `videos`.
# ============================================================

all_videos = videos if isinstance(videos, list) else []

# Only show approved videos when approval data is available.
visible_videos = [
    video for video in all_videos
    if utvl_value(video, "approved", True) is True
]

# Search actual video metadata.
if search_query.strip():

    query = search_query.strip().lower()

    visible_videos = [
        video for video in visible_videos
        if query in " ".join([
            str(utvl_value(video, "title", "")),
            str(utvl_value(video, "description", "")),
            str(utvl_value(video, "category", "")),
            str(utvl_value(video, "channel_name", "")),
            str(utvl_value(video, "topics", "")),
        ]).lower()
    ]


# ============================================================
# VIDEO PLAYER
# ============================================================

selected_video_id = st.session_state.get(
    "utvl_selected_video"
)

selected_video = next(
    (
        video for video in all_videos
        if utvl_video_id(video) == selected_video_id
    ),
    None
)

if selected_video is not None:

    st.markdown(
        '<div class="utvl-section-title">Now Playing</div>',
        unsafe_allow_html=True
    )

    st.markdown(
        f'<div class="utvl-section-subtitle">'
        f'{utvl_value(selected_video, "title", "Selected video")}'
        f'</div>',
        unsafe_allow_html=True
    )

    player_url = utvl_video_url(selected_video)

    if player_url:
        st.video(player_url)
    else:
        st.warning(
            "A playable video URL is not available for this video."
        )

    if st.button(
        "Close Player",
        key="utvl_close_player"
    ):
        st.session_state.utvl_selected_video = None
        st.rerun()


# ============================================================
# FEATURED VIDEO DISCOVERIES
# ============================================================

st.markdown("""
<div class="utvl-section-title">
    ✦ Featured Discoveries
</div>

<div class="utvl-section-subtitle">
    Explore educational videos and discover something new
</div>
""", unsafe_allow_html=True)


if not visible_videos:

    st.info(
        "No approved videos are currently available. "
        "Your video ingestion system will populate this section."
    )

else:

    video_columns = st.columns(4)

    for index, video in enumerate(visible_videos):

        with video_columns[index % 4]:

            thumbnail = utvl_value(
                video, "thumbnail_url"
            )

            title = utvl_value(
                video, "title", "Untitled video"
            )

            channel = utvl_value(
                video, "channel_name", "Educational source"
            )

            duration = utvl_value(
                video, "duration_seconds"
            )

            category = utvl_value(
                video, "category", "EDUCATION"
            )

            description = utvl_value(
                video, "description", ""
            )

            st.markdown(
                '<div class="utvl-video-card">',
                unsafe_allow_html=True
            )

            if thumbnail:
                st.image(
                    thumbnail,
                    use_container_width=True
                )
            else:
                st.markdown("""
                <div style="
                    height:150px;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    background:linear-gradient(
                        135deg,#21163D,#102B43
                    );
                    border-radius:10px;
                    color:#AFA0FF;
                    font-size:32px;">
                    ▷
                </div>
                """, unsafe_allow_html=True)

            st.markdown(
                f'<div class="utvl-video-tag">'
                f'{category}</div>',
                unsafe_allow_html=True
            )

            st.markdown(
                f'<div class="utvl-video-title">'
                f'{title}</div>',
                unsafe_allow_html=True
            )

            st.markdown(
                f'<div class="utvl-video-meta">'
                f'{channel}</div>',
                unsafe_allow_html=True
            )

            if duration:
                minutes = int(duration) // 60
                seconds = int(duration) % 60

                st.caption(
                    f"Duration: {minutes}:{seconds:02d}"
                )

            st.markdown("</div>", unsafe_allow_html=True)

            if st.button(
                "▶  Play video",
                key=f"utvl_play_{utvl_video_id(video)}",
                use_container_width=True
            ):

                st.session_state.utvl_selected_video = (
                    utvl_video_id(video)
                )

                st.rerun()


# ============================================================
# VIDEO ACTIVITY PANEL
# ============================================================

st.markdown("---")

activity_left, activity_right = st.columns([1.4, 1])

with activity_left:

    st.markdown("""
    <div class="utvl-section-title">
        Your Video Journey
    </div>

    <div class="utvl-section-subtitle">
        Continue exploring and discovering new ideas.
    </div>
    """, unsafe_allow_html=True)

    st.markdown(
        f"""
        <div class="utvl-activity">
            <div class="utvl-activity-label">
                UT-VL VIDEO WORKSPACE
            </div>

            <div class="utvl-activity-title">
                Every video opens a new possibility.
            </div>

            <div class="utvl-activity-description">
                Discover educational content,
                explore different subjects and
                turn your time into valuable learning.
            </div>
        </div>
        """,
        unsafe_allow_html=True
    )

with activity_right:

    st.markdown("""
    <div class="utvl-section-title">
        Video Library
    </div>
    """, unsafe_allow_html=True)

    st.metric(
        "Available approved videos",
        len(visible_videos)
    )

    st.caption(
        "Count based on the videos currently loaded."
    )

# ============================================================
# END UT-VL VIDEO EXPERIENCE
# ============================================================

    search_query = st.text_input(
        "Explore the knowledge universe",
        placeholder="Search knowledge, courses, technology, science and ideas...",
        key="utvl_home_search"
    )

class ContentSource(Enum):
    """
    From where the content is sourced.
    """
    MIT_OCW="mit_ocw"
    
class Utility_Category(Enum):
    """
    Utility Categories for IONEX Utility Platform.
    Unified top-level categories for IONEX videos."""

    UTILITY="utility"

    EDUCATION = "education"

    SKILLS_PROJECTS = "skills_projects"

    BUSINESS_FINANCE = "business_finance"

    CAREER_GROWTH = "career_growth"

    TECHNOLOGY_ENGINEERING = "technology_engineering"

    SCIENCE_RESEARCH = "science_research"

    INNOVATION_IDEAS = "innovation_ideas"

    KNOWLEDGE_DOCUMENTARIES = "knowledge_documentaries"

    MOTIVATION = "motivation"

    UNIVERSITY_ADVANCED_KNOWLEDGE = "university_advanced_knowledge"

# --------------------------------------------------------
# Useful Video Definition & Utility Stages
# --------------------------------------------------------
MINIMUM_IONEX_SCORE:float=60.0

FEATURED_IONEX_SCORE:float=85.0

@dataclass
class Utility_Video:
    """
    Represent a Video Content  which is 100% useful to the users by UT-VL
    """

# --------------------------------------------------------
# IDENTITY
# -------------------------------------------------------
    video_id:str

    source:ContentSource

    source_url:str
        
    title:str

    published_at:datetime

# --------------------------------------------------------
# BASIC CONTENT
# --------------------------------------------------------

    description:str

    channel_name:str

    category:Utility_Category=Utility_Category.UTILITY

    topics:list[str]=field(default_factory=list)

    language:str=""

# --------------------------------------------------------
# SOURCE INFORMATION
# --------------------------------------------------------

    thumbnail_url:Optional[str]=None

    duration_seconds:int=0

# --------------------------------------------------------
# UTVL QUALITY / USEFULNESS
# --------------------------------------------------------

    usefulness_score:float=0.0

    relevance_score:float=0.0

    quality_score:float=0.0

# --------------------------------------------------------
# UTVL STATUS
# --------------------------------------------------------

    approved:bool=False

    featured:bool=False

# --------------------------------------------------------
# USER ACTIVITY
# --------------------------------------------------------

    save_count:int=0
        
    useful_count:int=0

    not_useful_count:int=0

# --------------------------------------------------------
# TIMESTAMPS
# --------------------------------------------------------

    discovered_at:datetime = field(
        default_factory=lambda:datetime.now(timezone.utc))

    updated_at:datetime = field(
        default_factory = lambda:datetime.now(timezone.utc))
      
    # --------------------------------------------------------
    # VALIDATION
    # --------------------------------------------------------
    def validate(self)->None:
        """
        Validate required video fields and numeric ranges.
        """

        #Display

        if not isinstance(self.title,str)or not self.title.strip():
            raise ValueError("Title cannot be empty.")

        #Identity
        if not isinstance(self.video_id,str)or not self.video_id.strip():
            raise ValueError("Video ID cannot be empty.")

        if not isinstance(self.source,ContentSource):
            raise TypeError ("Source must be a ContentSource.")

        #Source Information

        if not  isinstance(self.source_url,str) or not self.source_url.strip():
            raise ValueError ("Source URL cannot be empty.")

        #Time

        if not isinstance(self.published_at,datetime):
            raise ValueError("Published at must be a datetime object.")

        if not isinstance(self.channel_name, str) or not self.channel_name.strip():
            raise ValueError("Channel name cannot be empty.")

        if not isinstance(self.category, Utility_Category):
            raise TypeError("category must be a Utility_Category.")
    
        #Scores

        if not 0.0 <=self.usefulness_score<=100.0:
            raise ValueError("Usefulness score must be between 0.0 and 100.0.")

        if not 0.0 <=self.relevance_score<=100.0:
            raise ValueError("Relevance score must be between 0.0 and 100.0.")

        if not 0.0 <=self.quality_score<=100.0:
            raise ValueError("Quality score must be between 0.0 and 100.0.")

        #Duration

        if self.duration_seconds<0:
            raise ValueError("Duration seconds cannot be negative.")

        #User Statistics

        if self.save_count<0:
            raise ValueError("Save count cannot be negative.")

        if self.useful_count<0:
            raise ValueError("Useful count cannot be negative.")

        if self.not_useful_count<0:
            raise ValueError("Not useful count cannot be negative.")

# --------------------------------------------------------
# OVERALL IONEX SCORE
# --------------------------------------------------------

    def calculate_overall_utvl_score(self)->float:
        return round(
            self.usefulness_score*0.50
            +self.relevance_score*0.30
            +self.quality_score*0.20
            ,2)

    def meet_publication_threshold(self)->bool:
        return self.calculate_overall_utvl_score() >= MINIMUM_IONEX_SCORE

    # --------------------------------------------------------
    # USER FEEDBACK
    # --------------------------------------------------------

    def mark_useful_count(self)->None:
        """ 
        Records useful user feedback.
        """ 
        self.useful_count += 1
        self.updated_at = datetime.now(timezone.utc)

    def mark_not_useful_count(self)->None:
        """ 
        Records not useful user feedback.
        """ 
        self.not_useful_count += 1
        self.updated_at = datetime.now(timezone.utc)

    def mark_save_count(self)->None:
        """ 
        Records save user feedback.
        """ 
        self.save_count += 1
        self.updated_at = datetime.now(timezone.utc)
        
BEHAVIOUR_SCHEMA = """
CREATE TABLE IF NOT EXISTS user_video_sessions (
    session_id UUID PRIMARY KEY,
    user_id TEXT NOT NULL,

    started_at TIMESTAMPTZ NOT NULL,
    ended_at TIMESTAMPTZ,

    context JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_video_session_user
        UNIQUE (session_id, user_id),

    CONSTRAINT chk_video_session_time
        CHECK (
            ended_at IS NULL
            OR ended_at >= started_at
        )
);


CREATE TABLE IF NOT EXISTS user_video_events (
    event_id UUID PRIMARY KEY,
    idempotency_key UUID NOT NULL,

    user_id TEXT NOT NULL,
    session_id UUID NOT NULL,

    video_source TEXT,
    video_id TEXT,

    event_type TEXT NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL,

    watch_seconds DOUBLE PRECISION,
    position_seconds DOUBLE PRECISION,
    completion_percentage DOUBLE PRECISION,

    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,

    CONSTRAINT uq_video_event_idempotency
        UNIQUE (user_id, idempotency_key),

    CONSTRAINT fk_video_event_session
        FOREIGN KEY (session_id, user_id)
        REFERENCES user_video_sessions (session_id, user_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_video_event_video
        FOREIGN KEY (video_source, video_id)
        REFERENCES utility_videos (source, video_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_video_event_type
        CHECK (
            event_type IN (
                'impression',
                'open',
                'watch_start',
                'watch_progress',
                'complete',
                'save',
                'unsave',
                'useful',
                'not_useful',
                'share',
                'search'
            )
        ),

    CONSTRAINT chk_video_event_video_reference
        CHECK (
            (video_source IS NULL AND video_id IS NULL)
            OR
            (video_source IS NOT NULL AND video_id IS NOT NULL)
        ),

    CONSTRAINT chk_video_event_video_requirement
        CHECK (
            (event_type = 'search'
                AND video_source IS NULL
                AND video_id IS NULL)
            OR
            (event_type <> 'search'
                AND video_source IS NOT NULL
                AND video_id IS NOT NULL)
        ),

    CONSTRAINT chk_video_event_watch_seconds
        CHECK (
            watch_seconds IS NULL
            OR watch_seconds BETWEEN 0 AND 86400
        ),

    CONSTRAINT chk_video_event_position
        CHECK (
            position_seconds IS NULL
            OR position_seconds BETWEEN 0 AND 86400
        ),

    CONSTRAINT chk_video_event_completion
        CHECK (
            completion_percentage IS NULL
            OR completion_percentage BETWEEN 0 AND 100
        )
);

CREATE INDEX IF NOT EXISTS idx_video_events_user_time
    ON user_video_events (user_id, occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_video_events_video
    ON user_video_events (video_source, video_id);

CREATE INDEX IF NOT EXISTS idx_video_events_session
    ON user_video_events (session_id);

CREATE INDEX IF NOT EXISTS idx_video_sessions_user
    ON user_video_sessions (user_id, started_at DESC);
"""
MIT_OPEN_COURSE_WARE_LINK = "https://ocw.mit.edu/courses/collections/courses-with-video/"

DATABASE_URL = (
    os.environ.get("DATABASE_URL")
    or st.secrets.get("DATABASE_URL")
)

class UTVLDatabase:
    def __init__(
        self,
        database_url: str,
        min_pool_size: int = 2,
        max_pool_size: int = 10,
        acquire_timeout: float= 10.0,
    ):
        if not isinstance(database_url,str) or not database_url.strip():
            raise ValueError("Database URL cannot be empty.")      

        if (
            isinstance(min_pool_size,bool) 
            or not isinstance(min_pool_size,int)
        ):
            raise TypeError("min_pool_size  should be an integer.")
            
        if min_pool_size < 0:
            raise ValueError("Minimum pool size cannot be negative.")

        if (isinstance(max_pool_size,bool) 
            or not isinstance(max_pool_size,int)):
                raise TypeError("max_pool_size  should be an integer.")
            
        if max_pool_size<1:
            raise ValueError("Maximum pool size has to be atleast one.")

        if min_pool_size>max_pool_size:
            raise ValueError("Minimum pool size cannot be greater than maximum pool size.")

        if isinstance(acquire_timeout,bool) or not isinstance (acquire_timeout,(int,float)):
            raise TypeError("Acquired Timeout must be integer or float.")

        if not math.isfinite(acquire_timeout) or acquire_timeout<=0:
            raise ValueError("The must be a positive integer.")

        self.database_url = database_url
        self.acquire_timeout = acquire_timeout
        self._closed = False

        self.pool = ConnectionPool(
            conninfo=database_url,
            min_size=min_pool_size,
            max_size=max_pool_size,
            timeout=acquire_timeout,
            open=False,
        )
    def open(self)->None:
        """
        Opens the database connection pool.
        """
        if self._closed:
            raise RuntimeError("Database connection pool /Manager is closed.")
        self.pool.open(wait=True)

    @contextmanager
    def connection(self):
        """ 
        Borrow a connection and return it to the pool.
        """
        if self._closed:
            raise RuntimeError("Database connection pool /Manager is closed.")

        with self.pool.connection(
            timeout=self.acquire_timeout
        ) as conn:
            yield conn

    @contextmanager
    def transaction(self):
        """
        Commit successful database work and rollback on error.
        """
        with self.connection() as conn:
            with conn.transaction():
                yield conn

    def close(self)->None:
        """
       Close database connection pool
        """
        if not self._closed:
            self.pool.close()
            self._closed=True

    def initialize(self) -> None:
        """
        Create Utility Video tables and their indexes.
        """

        with self.transaction() as connection:

            connection.execute("""
            CREATE TABLE IF NOT EXISTS utility_videos (
                video_id TEXT NOT NULL,
                source TEXT NOT NULL,
                source_url TEXT NOT NULL,
                title TEXT NOT NULL,
                published_at TIMESTAMPTZ NOT NULL,

                description TEXT NOT NULL DEFAULT '',
                category TEXT NOT NULL DEFAULT 'education',
                topics JSONB NOT NULL DEFAULT '[]'::jsonb,
                language TEXT NOT NULL DEFAULT '',
                channel_name TEXT NOT NULL DEFAULT '',

                thumbnail_url TEXT,
                duration_seconds INTEGER,

                usefulness_score DOUBLE PRECISION NOT NULL DEFAULT 0
                    CHECK (usefulness_score BETWEEN 0 AND 100),

                quality_score DOUBLE PRECISION NOT NULL DEFAULT 0
                    CHECK (quality_score BETWEEN 0 AND 100),

                relevance_score DOUBLE PRECISION NOT NULL DEFAULT 0
                    CHECK (relevance_score BETWEEN 0 AND 100),

                approved BOOLEAN NOT NULL DEFAULT FALSE,
                featured BOOLEAN NOT NULL DEFAULT FALSE,

                save_count INTEGER NOT NULL DEFAULT 0
                    CHECK (save_count >= 0),

                useful_count INTEGER NOT NULL DEFAULT 0
                    CHECK (useful_count >= 0),

                not_useful_count INTEGER NOT NULL DEFAULT 0
                    CHECK (not_useful_count >= 0),

                discovered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

                PRIMARY KEY (source, video_id),

                CHECK (
                    duration_seconds IS NULL
                    OR duration_seconds >= 0
                )
            );
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
                idx_utility_videos_category
            ON utility_videos (category);
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
                idx_utility_videos_approved_featured
            ON utility_videos (approved, featured);
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
                idx_utility_videos_updated
            ON utility_videos (updated_at DESC);
        """)

        connection.execute(BEHAVIOUR_SCHEMA)

    def insert_video(self, video: Utility_Video) -> bool:        
        """
        Insert a validated video into the utility_videos table.

        Returns True if a new record is inserted.
        Returns False if the video already exists.

        Does not automatically approve or score videos.
        """
        video.validate()

        with self.transaction() as connection:
            cursor = connection.execute(
                """
                INSERT INTO utility_videos (
                    video_id,
                    source,
                    source_url,
                    title,
                    published_at,
                    description,
                    category,
                    topics,
                    language,
                    channel_name,
                    thumbnail_url,
                    duration_seconds,
                    usefulness_score,
                    quality_score,
                    relevance_score,
                    approved,
                    featured,
                    save_count,
                    useful_count,
                    not_useful_count,
                    discovered_at,
                    updated_at
                )
                VALUES (
                    %s, %s, %s, %s, %s, %s, %s, %s::jsonb,
                    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s,
                    %s, %s, %s, %s
                )
                ON CONFLICT (source, video_id) DO NOTHING
                RETURNING video_id
                """,
                (
                    video.video_id,
                    video.source.value,
                    video.source_url,
                    video.title,
                    video.published_at,
                    video.description,
                    video.category.value,
                    json.dumps(video.topics),
                    video.language,
                    video.channel_name,
                    video.thumbnail_url,
                    video.duration_seconds,
                    video.usefulness_score,
                    video.quality_score,
                    video.relevance_score,
                    video.approved,
                    video.featured,
                    video.save_count,
                    video.useful_count,
                    video.not_useful_count,
                    video.discovered_at,
                    video.updated_at,
                ),
            )

            return cursor.fetchone() is not None

    def update_feedback(
        self,
        video_id: str,
        feedback: str,
        source: ContentSource=ContentSource.MIT_OCW
    )->bool:
        """
        Atomically update a video's feedback counter in the
        IONEX PostgreSQL database.

        Normalizes and validates the supplied feedback value,
        maps it to the corresponding database counter and
        increments that counter within a database transaction.

        Updates the record's updated_at timestamp whenever
        a matching video record is found.

        Args:
            video_id (str):
                Unique identifier of the video whose
                feedback counter must be updated.

            feedback (str):
                Feedback action to record. Supported values:
                "useful", "not useful" and "save".

            source (ContentSource, optional):
                Content source associated with the video.
                Defaults to ContentSource.YOUTUBE.

        Returns:
            bool:
                True if a matching video record was updated;
                False if no matching record exists.

        Raises:
            TypeError:
                If source is not a ContentSource instance,
                video_id is not a string, or feedback is
                not a string.

            ValueError:
                If video_id is empty or feedback is not
                one of the supported feedback values.

            RuntimeError:
                If the database update operation fails.

            Notes:
                Uses a database transaction to ensure that
                the feedback counter is incremented atomically.

                The SQL counter column is selected from a fixed
                allowlist of permitted database column names.

                This method updates feedback statistics only.
                It does not retrieve video content, modify
                video metadata or perform video playback.
        """
        if not isinstance(source, ContentSource):
            raise TypeError("Source must be ContentSource.")

        if not isinstance(video_id,str):
            raise TypeError("Video ID must be string.")

        if not video_id.strip():
            raise ValueError("Video ID cannot be empty.")

        if not isinstance(feedback,str):
            raise TypeError("Feedback must be a string.")

        normalized_feedback = " ".join(feedback.strip().lower().split())
    
        counters = {
            "useful": "useful_count",
            "not useful": "not_useful_count",
            "save": "save_count"
        } 
        counter = counters.get(normalized_feedback)

        if counter is None:
            raise ValueError("feedback must be one of: useful, not useful, save")
            
        source_value=source.value

        try:
            with self.transaction() as connection:
                cursor = connection.execute(
                    f"""
                    UPDATE utility_videos
                    SET {counter} = {counter} + 1,
                        updated_at = NOW ()
                    WHERE source = %s 
                        AND video_id = %s
                    RETURNING video_id, source
                    """,
                    (source_value, video_id.strip()),
                )
                return cursor.fetchone() is not None

        except psycopg.Error as exc:
            raise RuntimeError(
                "Failed to update video feedback."
            ) from exc
        
    def update_video(
        self,
        updates:dict,
        video_id:str,
        source:ContentSource=ContentSource.MIT_OCW)->bool:
        """
        Update permitted metadata fields of an existing video
        in the IONEX PostgreSQL database.

        Validates the supplied video identifier, content source,
        and update fields before executing the database update.

        Only explicitly permitted video metadata columns can
        be modified. Unsupported fields are rejected to prevent
        unintended database modifications.

        Args:
            updates (dict):
                Dictionary containing the video metadata fields
                to update and their corresponding new values.

            video_id (str):
                Unique identifier of the video to update.

            source (ContentSource, optional):
                Content source associated with the video.
                Defaults to ContentSource.YOUTUBE.

        Returns:
            bool:
                True if an existing video record was updated;
                False if no matching video record exists.

        Raises:
            TypeError:
                If updates is not a dictionary or the supplied
                video identifier or source has an invalid type.

            ValueError:
                If the video identifier is empty, the updates
                dictionary is empty, or an unsupported field
                or invalid metadata value is supplied.

            RuntimeError:
                If the database update operation fails.

            Notes:
                Updates only the specified permitted metadata fields.
                The updated_at timestamp is refreshed automatically.

                This method does not insert new videos, update
                feedback counters, retrieve video content or
                perform video playback.
        """
        allowed={
            "title",
            "thumbnail_url",
            "topics",
            "usefulness_score",
            "relevance_score",
            "quality_score",
            "featured",
            "approved",
            "duration_seconds",
            "description",
            "category",
            "language",
            "channel_name"
        }
        if not isinstance(updates, dict):
            raise TypeError("Updates must be a dictionary.")

        if not updates or not set(updates).issubset(allowed):
            raise ValueError("Invalid or empty video updates.")

        if not isinstance(video_id, str) or not video_id.strip():
            raise ValueError("Video ID cannot be empty.")

        if not isinstance(source, ContentSource):
            raise TypeError("Source must be ContentSource.")

        values=dict(updates)

        if "category" in values:
            if not isinstance(values["category"], Utility_Category):
                raise TypeError("Category must be Utility_Category.")

        for field in values:

            if field in ("title", "thumbnail_url", "description", "language", "channel_name"):
                if values[field] is not None and not isinstance(values[field], str):
                    raise TypeError(f"{field} must be a string.")
           
                if field in ("title", "channel_name") and not values[field].strip():
                    raise ValueError(f"{field} cannot be empty.")

            if field in ("usefulness_score", "relevance_score", "quality_score"):
                score = values[field]

                if isinstance(score, bool) or not isinstance(score, (int, float)):
                    raise TypeError(f"{field} must be a number.")

                if not math.isfinite(score) or not 0 <= score <= 100:
                    raise ValueError(f"{field} must be between 0 and 100.")

            if field == "duration_seconds":
                duration=values["duration_seconds"]

                if isinstance(duration, bool) or not isinstance(duration, int):
                    raise TypeError("duration_seconds must be an integer.")

                if duration < 0:
                    raise ValueError("Duration cannot be negative.")

            if field in ("approved","featured"):
                if field in values and not isinstance(values[field],bool):
                    raise TypeError(f"{field} must be a boolean.")
    

        if "topics" in values:
            topics=values["topics"]

            if not isinstance(topics,list) or not all (isinstance(topic,str)for topic in topics):
                raise TypeError("Topics must be a list of strings.")

            values["topics"] = json.dumps(values["topics"])
            
        if "category" in values:
            values["category"] = values["category"].value

        assignments = ",".join(
            f"{field}=%s::jsonb" if field == "topics" 
            else f"{field}=%s"
            for field in values
        )

        source_value = source.value

        with self.transaction() as connection:
            cursor = connection.execute(
                f"""
                UPDATE utility_videos
                SET {assignments},
                    updated_at=NOW()
                WHERE source= %s AND video_id = %s
                RETURNING video_id
                """,
                [
                    *values.values (),
                    source_value,video_id.strip()
                    ]
            )

            return cursor.fetchone() is not None

class MITopencoursewareingestion:
    def __init__(self, database, timeout=15):
        self.database = database
        self.timeout = timeout
        
    def retrieve_mit_video(self):
        """
        Retrieve MIT videos classified for learning.
        Returns the original MIT API response dictionary.
        """
        endpoint=(
            "https://video.odl.mit.edu/api/v0/public/videos/"
        )
        params={
            "include_in_learn":"true",
            "for_shorts":"false"
        }
        response=requests.get(
            endpoint,
            params=params,
            timeout=self.timeout
            )
        response.raise_for_status()
        
        result=response.json()

        if not isinstance(result,dict):
            raise TypeError("MIT response must be a dictionary.")

        return result
        
    @staticmethod
    def get_mit_video_resource(video):
        """
        Extract the playable HLS source from an MIT video record.
        """
        if not isinstance(video,dict):
            raise TypeError("Videos must be in a dictionary.")
        
        sources=video.get("sources" , [] )

        if not isinstance(sources,list):
            raise TypeError("MIT video sources must be a list.")
            
        for source in sources:
            url=source.get("src")
            
            if url and source.get("type")=="application/x-mpegURL":
                return url
                
        raise ValueError("No playable MIT HLS source found.")

    @staticmethod
    def utvl_play_video(video):
        if not video:
            st.info("Select a video to start learning.")
            return

        try:
            st.write("Playback test: starting")

            video_url = MITopencoursewareingestion.get_mit_video_resource(video)

            st.write("HLS extraction successful:", bool(video_url))
            st.write("HLS URL:", video_url)

            if not video_url:
                raise ValueError("MIT returned an empty video URL.")

            st.write("Playback test: initializing Streamlit player")

            st.video(video_url)

            st.write("Playback test: player initialized")

        except Exception as exc:
            logging.exception("MIT video playback failed.")
            st.error(f"Playback failure: {type(exc).__name__}")

def initialize_video_services():
    """
    Initialize and reuse UT-VL database infrastructure.

    Returns:
        database: PostgreSQL database manager
    """
    if not DATABASE_URL:
        raise RuntimeError("UT-VL DATABASE_URL is not configured.")

    database = UTVLDatabase(
        database_url=DATABASE_URL,
        min_pool_size=2,
        max_pool_size=10,
        acquire_timeout=10.0,
    )

    database.open()
    database.initialize()

    ingestion = MITopencoursewareingestion(database)

    return database , ingestion 
    
st.markdown("""
    <style>
    [class*="st-key-ionex_tap_"] button {
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        padding: 0.15rem 0 !important;
        justify-content: flex-start !important;
        text-align: left !important;
        font-weight: 600 !important;
    }    
    [class*="st-key-ionex_tap_"] button:hover {
        background: transparent !important;
        text-decoration: underline !important;
    }
    </style>
    """, unsafe_allow_html=True
)

UTVL_CYAN = "#67E8F9"
UTVL_VIOLET = "#B9A1FF"
UTVL_BLUE = "#7798FF"

VIDEO_PAGES = [
    "Discover",
    "Video Workspace",
    "Shorts & Clips",
    "Creator Studio",
    "Live & Community",
    "History",
    "Saved & Playlists",
    "IONEX Premium",
]

VIDEO_CATEGORIES = [
    "Utility",
    "Education",
    "Skills & Projects",
    "Business & Finance",
    "Career Growth",
    "Technology & Engineering",
    "Science & Research",
    "Innovation & Ideas",
    "Knowledge Documentaries",
    "Motivation",
    "University & Advanced Knowledge",
]

def select_utvl_video(video):
    st.session_state["utvl_selected_video"]=video
    st.session_state["utvl_video_page"]="Video Workspace"
    

def utvl_tap(label, action, key):
    """Reusable text-style tap that can trigger UTVL Python actions."""
    with st.container(key=f"utvl_tap_{key}"):
        return st.button(
            label,
            key=f"utvl_tap_button_{key}",
            on_click=action,
            type="tertiary",
        )
def utvl_hero(eyebrow, title, description):
    st.markdown(
        f"""
        <div class="utvl-hero">
            <div class="utvl-eyebrow">{escape(eyebrow)}</div>
            <h1>{escape(title)}</h1>
            <div class="utvl-description">
                {escape(description)}
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )

def utvl_card(tag, title, description):
    st.markdown(
        f"""
        <div class="utvl-card">
            <div class="utvl-card-tag">{escape(tag)}</div>
            <div class="utvl-card-title">{escape(title)}</div>
            <div class="utvl-card-copy">{escape(description)}</div>
        </div>
        """,
        unsafe_allow_html=True,
    )

def utvl_service_notice(feature):
    st.info(
        f"{feature} interface is ready. Connect the existing "
        "UTVL service to make this action operational."
    )
    
    return utvl_video_cards

def format_views(value):
    if value is None:
        return None
    try:
        views = int(value)
    except (TypeError,ValueError):
        return None

    if views<=0:
        return None

    if views >= 1_000_000_000:
        return f"{views/1_000_000_000:.1f}B views"

    if views >= 1_000_000:
        return f"{views/1_000_000:.1f}M views"

    if views >= 1_000:
        return f"{views/1_000:.1f}K views"

    if views<1_000:
        return f"{views} views"

def video_published_age(value):
    """
    Convert a video's publication timestamp into a relative
    human-readable age.

    Parses the supplied publication timestamp, calculates
    the elapsed time between publication and the current
    UTC time, and formats the result into an appropriate
    time unit.

    Supported output units include minutes, hours, days,
    months and years.

    Args:
        value (str | datetime | None):
            Video publication timestamp. A valid ISO 8601
            timestamp string is expected by the current
            implementation. None indicates missing data.

    Returns:
        str | None:
            Human-readable publication age, such as
            "Just Now", "5 minutes ago" or "2 days ago".

            Returns None if the timestamp is missing
            or cannot be parsed.

    Raises:
        No exceptions are intentionally propagated.
            TypeError, ValueError and OverflowError
            encountered during parsing or calculation
            are handled internally.

    Notes:
        Uses timezone-aware UTC timestamps to calculate
        elapsed time consistently.

        This function formats publication age only.
        It does not retrieve publication dates or modify
        video records.
    """
    if value is None:
        return None

    try:
        published=datetime.fromisoformat(
            str(value).replace("z","+00:00")
        )

        if published.tzinfo is None:
            published=published.replace(tzinfo=timezone.utc)
            
        seconds=max(
            0,
            int(
                    (datetime.now(timezone.utc)-
                published).total_seconds()
            ),
        )

        if seconds < 60:
            return("Just Now.")

        elif seconds <= 3_600:
            return f"{seconds//60} minutes ago"

        elif seconds <= 86_400:
            return f"{seconds//3_600} hrs ago"

        elif seconds <= 2_592_000:
            return f"{seconds//86_400} days ago"

        elif seconds <= 31_536_000:
            return f"{seconds//2_592_000} months ago"
            
        else:
            return f"{seconds//31_536_000} years ago "

    except (TypeError,ValueError,OverflowError):
        return None

def utvl_video_cards(videos):
    """
    Render supplied video records as IONEX interface cards.

    Processes a collection of video metadata records and
    displays them in a two-column Streamlit layout.

    Extracts available video information, including title,
    category, description, channel, view count, publication
    date and thumbnail URL.

    Escapes dynamic text and URL values before inserting
    them into the HTML card markup.

    If no video records are supplied, displays an
    informational message and stops rendering.

    Args:
        videos (list[dict]):
            Collection of video records to display.
            Records may contain fields such as video_id,
            title, channel_name, category, description,
            source_url, view_count, published_at and
            thumbnail_url.

    Returns:
        None:
            Renders video cards directly through Streamlit.

    Raises:
        TypeError:
            If videos is not an iterable collection
            compatible with the expected video records.

        Exception:
            May propagate errors from Streamlit rendering
            or video metadata processing.

    Notes:
        Uses two columns to organize video cards.

        Supports metadata supplied by the IONEX video
        ingestion and discovery pipeline.

        This function displays video metadata and card
        markup. It does not discover videos, persist
        records, calculate recommendation scores or
        implement video playback.
    """
    st.error("DEBUG: UTVL_VIDEO_CARDS FUNCTION EXECUTED")
    st.write("INPUT TYPE:", type(videos))
    st.write("INPUT DATA:", videos)
    st.write("NORMALIZED TYPE:", type(videos))
    st.write("VIDEO COUNT:", len(videos) if isinstance(videos, list) else "Not a list")
    
    if isinstance(videos, dict):
        videos = videos.get("results", [])

    if not isinstance(videos, list) or not videos:
        st.info("No video results are available.")
        return

    for start in range(0, len(videos), 2):
        cols = st.columns(2)

        for col, video in zip(cols, videos[start : start + 2]):
            with col:
                title = str(video.get("title") or "Untitled Video")
                category = str(video.get("category") or "Learning")
                description = str(video.get("description") or "")

                channel = (
                    video.get("channel_name")
                    or video.get("channel_title")
                    or video.get("untitled_channel")
                    or video.get("unknown_title")
                    or "Unknown Channel"
                )

                views = (
                    video.get("view_count")
                    or video.get("view_Count")
                    or video.get("views:")
                )

                published = video.get("published_at") or video.get("published_date")

                # Extract thumbnail cleanly
                thumbnail = (
                    video.get("thumbnail_url")
                    or video.get("thumbnail")
                    or video.get("poster")
                )

                if not thumbnail:
                    thumbnails = video.get("videothumbnail_set", [])
                    if isinstance(thumbnails, list) and thumbnails:
                        thumbnail = thumbnails[0].get("cloudfront_url")

                video_url = (
                    video.get("source_url")
                    or video.get("url")
                    or video.get("video_url")
                )

                # Escape all dynamic values
                safe_title = html.escape(title)
                safe_category = html.escape(category)
                safe_channel = html.escape(str(channel))
                safe_views = html.escape(str(format_views(views) or "Views Unavailable"))
                safe_age = html.escape(str(video_published_age(published) or "Date Unavailable"))
                safe_description = html.escape(description[:80])

                # Build thumbnail HTML (with fallback placeholder if missing)
                if thumbnail:
                    safe_thumbnail = html.escape(str(thumbnail), quote=True)
                    thumbnail_html = (
                        f'<img src="{safe_thumbnail}" '
                        'class="utvl-video-thumbnail" '
                        'style="width:100%; border-radius:8px; object-fit:cover;" '
                        'alt="Video thumbnail">'
                    )
                else:
                    thumbnail_html = (
                        '<div class="utvl-video-thumbnail-placeholder" '
                        'style="width:100%; height:140px; background:#1F2937; '
                        'display:flex; align-items:center; justify-content:center; '
                        'color:#9CA3AF; border-radius:8px; font-size:13px;">'
                        'Thumbnail unavailable'
                        '</div>'
                    )

                # Wrap title in link if video_url exists
                if video_url:
                    safe_url = html.escape(str(video_url), quote=True)
                    title_html = f'<a href="{safe_url}" target="_blank" style="text-decoration:none; color:inherit;">{safe_title}</a>'
                else:
                    title_html = safe_title

                # Render single unified card
                st.markdown(
                    f"""
                    <div class="utvl-video-card">
                        {thumbnail_html}
                        <div class="utvl-video-content">
                            <div class="utvl-video-category">{safe_category}</div>
                            <div class="utvl-video-title">{title_html}</div>
                            <div class="utvl-video-meta">{safe_channel} · {safe_views}</div>
                            <div class="utvl-video-meta">{safe_age}</div>
                            <div class="utvl-video-description"
                                style="font-size:12px;
                                       line-height:1.4;
                                       color:#9CA3AF;
                                       max-height:2.8em;
                                       overflow:hidden;">
                                {safe_description}
                            </div>
                        </div>
                    </div>
                    """,
                    unsafe_allow_html=True,
                )
utvl_home_ui()

if "page" not in st.session_state:
    st.session_state.page="Videos"
    
if "utvl_video_page" not in st.session_state:
      st.session_state["utvl_video_page"]="Videos"
    
page=st.session_state.page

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
        "utvl_video_page":"Discover",
        "utvl_video_query":"",
        "utvl_video_history":[],

        "utvl_video_saved":[],
        "utvl_video_playlists":{"Growth_Queu":[]},
        "utvl_video_clip_start":0,

        "utvl_video_clip_end":120,
        "utvl_video_goal":"Understand unique information for time productivity",
        "utvl_video_mood":"Curious",

        "utvl_video_duration":"Any_Duration",
        "utvl_video_notes": {},
        "utvl_video_category": "UTILITY",

    "utvl_video_custom_categories": [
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
    
    for key,value in defaults.items():
        if key not in st.session_state:
            st.session_state[key]=value 
            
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
            --utvl-bg: {BG};
            --utvl-panel: {PANEL};
            --utvl-blue: {BLUE};
            --utvl-violet: {VIOLET};
            --utvl-cyan: {CYAN};
            --utvl-text: {TEXT};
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
    <div class="utvl-discover">
        <div class="utvl-heading">UT-VL</div>
        <div class="utvl-subheading">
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
    ("Home", "ut-vl-home"),
    ("Learning", "ut-vl-learning"),
    ("Labs", "ut-vl-labs"),
    ("Career & Business", "ut-vl-career"),
    ("Ideas & Future", "ut-vl-future"),
    ("Library", "ut-vl-library"),
    ("Progress", "ut-vl-progress"),
    ("Videos", "ut-vl-videos"),
]
if "page" not in st.session_state:
    st.session_state.page="Videos"
# -----------------------------------------
# IONEX TOP NAVIGATION
# -----------------------------------------

st.markdown(
    """
    <div class="utvl-navigation">
        <div class="utvl-nav-title">UT-VL</div>
        <div class="utvl-nav-line"></div>
    </div>
    """,
    unsafe_allow_html=True,
)
nav_columns=st.columns(1)

st.markdown(
    """
    <style>
    .utvl-nav {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
        width: 100%;
        white-space: nowrap;
    }

    .utvl-nav a {
        text-decoration: none;
        display: inline-block;
    }
    </style>
    """,
    unsafe_allow_html=True,
)

st.markdown(
    """
    <div class="utvl-nav">
        <a href="?page=Videos" target="_self">Videos</a>
    </div>
    """,
    unsafe_allow_html=True,
)

def render_utvl_discover(videos):

  if not videos:
        st.info("No videos available yet.")
        return 
        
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
      thumbnail = html.escape(str(get("thumbnail", "")), quote=True)
      video_url = html.escape(str(get("source_url", "")), quote=True)
      title = html.escape(str(get("title", "Untitled video")))
        
      video_id=(
          get("video_id")
          or get("identifier")
          or str(index)
      )
      with columns[index % 2]:
          st.markdown(
              f"""
                <div class="utvl-video-card">
                    <img class="utvl-thumbnail"
                         src="{thumbnail}"
                         alt="Video thumbnail">
                    <div class="utvl-video-info">
                        <div class="utvl-video-category">{category}</div>
                        <div class="utvl-video-title">{title}</div>
                        <div class="utvl-video-channel">{channel}</div>
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
          )
          if st.button(
              "▶",
              key=f"utvl_open_video_{video_id}",
              use_container_width=True,
              help="Play video",
            ):
                st.session_state["utvl_selected_video"] = video
                st.rerun()
                
    
# ==========================================
# IONEX VIDEO DISCOVERY INTEGRATION
# ==========================================

query=st.text_input(
    "Search what you want to learn ?",
    placeholder="Enter any skill , conecpt  or idea you wanna learn...",
    key="utvl_search_query",
) 
    
def utvl_load_first_video(
    category = None,
    query = None,
    max_results = 50,
):
    if not isinstance(query, str):
        raise ValueError("Search query must be a non-empty string.")
        
    query = query.strip()
    
    database,ingestion=initialize_video_services()
    
    st.write("INGESTION TYPE:", type(ingestion))
    st.write("INGESTION CLASS:", type(ingestion).__name__)
    st.write(
        "METHOD EXISTS:",
        hasattr(ingestion, "retrieve_mit_video")
    )
    st.write(
        "AVAILABLE METHODS:",
        [name for name in dir(ingestion) if "mit" in name.lower()]
    )

    if not hasattr(ingestion, "retrieve_mit_video"):
        raise AttributeError(
            "The initialized ingestion object does not contain retrieve_mit_video."
        )
        
    result = ingestion.retrieve_mit_video()

    if not isinstance(result, dict):
        raise TypeError("Video discovery must return a dictionary.")

    # Extract video records
    st.write("MIT response keys:", list(result.keys()))
    st.write("MIT API total count:", result.get("count"))

    videos = result.get("results",[])
    
    if not isinstance(result, dict):
        raise TypeError(
            "Video discovery must return a dictionary."
        )
        
    if not videos:
        return []
        
    return videos[:max_results]
    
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
    key="utvl_Video_Category",
) 

selected_category = categories[selected_category]

def render_utvl_load_first_video(
    category,
    query,
):
    st.error("DEBUG: render_utvl_load_first_video() EXECUTED")

    videos = utvl_load_first_video(
        category=category,
        query=query,
        max_results=50,
    )

    st.write("Category:", category)
    st.write("Query:", query)
    st.write("Videos retrieved:", len(videos))

    if videos:
        st.write("First video record:", videos[0])
        st.write("Available fields:", list(videos[0].keys()))
    
    if not videos:
        st.info("No videos found.")
        return 
        
    if "utvl_selected_video" not in st.session_state:
        st.session_state["utvl_selected_video"]=videos[0]
    
    st.markdown("### Enjoy Learning")
    
    selected_video=st.session_state["utvl_selected_video"]
    
    MITopencoursewareingestion.utvl_play_video(selected_video)
    
    st.markdown("### Explore More")

    render_utvl_discover(videos)
    
def utvl_hero(eyebrow, title, description):
    st.markdown("""
        <section class="utvl-hero">
            <div class="utvl-hero-content">
                <div class="utvl-hero-eyebrow">{html.escape(eyebrow)}</div>
                <h1>{html.escape(title)}</h1>
                <p>{html.escape(description)}</p>
            </div>
        </section>
        <style>
        .utvl-hero {{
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

        .utvl-hero-content {{
            max-width: 850px;
        }}

        .utvl-hero-eyebrow {{
            color: #67E8F9;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 3px;
            margin-bottom: 14px;
        }}

        .utvl-hero h1 {{
            color: #F3F6FF;
            font-size: clamp(28px, 4vw, 46px);
            font-weight: 750;
            line-height: 1.15;
            margin: 0 0 14px 0;
        }}

        .utvl-hero p {{
            color: #AAB5CC;
            font-size: 16px;
            line-height: 1.7;
            margin: 0;
        }}

        @media (max-width: 640px) {{
            .utvl-hero {{
                padding: 26px 20px;
                border-radius: 16px;
            }}
        }}
        </style>
        """,
        unsafe_allow_html=True,
    )
def get_mit_open_source_ware_video_url(identifier):
    if not identifier:
        return None
        
    api = f"https://ocw.mit.edu/courses/{quote(identifier.strip(), safe='')}/"
    
    response=requests.get(api, timeout=15)
    response.raise_for_status()
    
    files=response.json().get("files",[])
    
    for file in files:
        name=file.get("name" , "")
        
        if name.lower().endswith(".mp4"):
            return(
                f"{quote(identifier,safe='')}/"
                f"{quote(name,safe='/')}"
)
    return None

def play_video_discover():
    st.markdown(
    """
    <style>

    /* HERO CONTAINER */

    .utvl-hero {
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
        width: 100%;
        box-sizing: border-box;
    }

    .utvl-eyebrow {
        color: #C4B3FF;
        font-family: Inter, "Segoe UI", sans-serif;
        font-size: 14px;
        font-weight: 650;
        letter-spacing: 3px;
        line-height: 1.6;
        margin-bottom: 34px;
    }

    .utvl-headline {
        color: #F4F3FC;
        font-family: Inter, "Segoe UI", sans-serif;
        font-size: clamp(36px, 4.2vw, 53px);
        font-weight: 720;
        letter-spacing: -1.5px;
        line-height: 1.2;
        margin: 0 0 27px 0;
    }

    .utvl-description {
        color: #B2B9CD;
        font-family: Inter, "Segoe UI", sans-serif;
        font-size: 19px;
        font-weight: 400;
        line-height: 1.85;
        letter-spacing: 0.05px;
        max-width: 1050px;
        margin: 0;
    }

    @media (max-width: 768px) {
        .utvl-hero {
            padding: 34px 24px;
            border-radius: 21px;
        }

        .utvl-eyebrow {
            font-size: 12px;
            letter-spacing: 2.4px;
            margin-bottom: 25px;
        }

        .utvl-headline {
            font-size: 34px;
            letter-spacing: -0.8px;
            margin-bottom: 20px;
        }

        .utvl-description {
            font-size: 16px;
            line-height: 1.7;
        }
    }

        .stMarkdown:has(.utvl-hero) {
        margin-top: 0 !important;
        margin-bottom: 0 !important;
    }

    </style>
    """, unsafe_allow_html=True)
    
    if page == "Videos":
        st.markdown("### Explore UT-VL")

    video=st.session_state.get("utvl_selected_video")
    
    render_utvl_load_first_video(
        category=selected_category,
        query=query
    )
    
def render_utility_interface():
    query_col,category_col = st.columns(2)

    with query_col:st.text_input(
        "Search",
        key="utvl_search_bar",
    )
    with category_col:st.selectbox(
        "Category",
        VIDEO_CATEGORIES,
        key="utvl_category",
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
        key="utvl_video_goal",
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
        key="utvl_video_duration",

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
        key="ut-vl_mood_system",
    )
    
    st.text_area(
        "Tell what you want ?",
        placeholder=(
            "Describe what you'd like to learn ,Tell what is your mind working on..."),
        key="utvl_video_context",
    )
video_page = st.session_state.get("utvl_video_page","Videos")

if video_page == "Videos":
    play_video_discover()

elif video_page == "Video Workspace":
    utvl_page_workspace()

elif video_page == "History":
    utvl_page_history()

elif video_page == "Shorts & Clips":
    utvl_page_sparks()

elif video_page == "Creator Studio":
    render_creator_studio()

elif video_page == "Saved & Playlists":
    utvl_page_saved()

elif video_page == "Live & Community":
    utvl_page_community()

elif video_page == "UT-VL Premium":
    utvl_page_premium()

