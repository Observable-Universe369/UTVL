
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

def utvl_home_ui():

    # =========================================================
    # UT-VL PREMIUM DESIGN SYSTEM
    # =========================================================

    st.markdown("""
    <style>

    /* GLOBAL BACKGROUND */

    .stApp {
        background: #070910;
        color: #F4F5FA;
    }

    [data-testid="stHeader"] {
        background: transparent;
    }

    [data-testid="stMainBlockContainer"] {
        max-width: 1500px;
        padding-top: 1.4rem;
        padding-bottom: 4rem;
    }

    #MainMenu, footer {
        visibility: hidden;
    }

    /* SIDEBAR */

    [data-testid="stSidebar"] {
        background: #0A0D17;
        border-right: 1px solid rgba(185,161,255,0.12);
    }

    [data-testid="stSidebar"] > div:first-child {
        padding-top: 25px;
    }

    .utvl-logo {
        font-size: 27px;
        font-weight: 850;
        letter-spacing: 3px;
        color: #F4F5FA;
        margin: 0 0 4px 5px;
    }

    .utvl-logo span {
        color: #B9A1FF;
    }

    .utvl-sidebar-caption {
        font-size: 9px;
        letter-spacing: 2px;
        color: #777F91;
        margin: 0 0 30px 7px;
    }

    .utvl-nav-label {
        color: #737C90;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 2px;
        margin: 25px 0 12px 7px;
    }

    [data-testid="stSidebar"] .stButton button {
        background: transparent;
        color: #A4A9B9;
        border: 1px solid transparent;
        border-radius: 10px;
        text-align: left;
        padding: 10px 13px;
        font-size: 13px;
        font-weight: 500;
        transition: all .2s ease;
    }

    [data-testid="stSidebar"] .stButton button:hover {
        background: #17182A;
        color: #C9B8FF;
        border-color: rgba(185,161,255,.2);
    }

    /* TOP BAR */

    .utvl-top-brand {
        font-size: 12px;
        color: #9299AA;
        letter-spacing: 1.5px;
        font-weight: 700;
        padding-top: 12px;
    }

    /* HERO SECTION */

    .utvl-hero {
        position: relative;
        overflow: hidden;
        min-height: 390px;
        padding: 55px 48px;
        border-radius: 23px;
        border: 1px solid rgba(185,161,255,.18);

        background:
            radial-gradient(
                ellipse at 80% 20%,
                rgba(119,152,255,.20),
                transparent 38%
            ),
            radial-gradient(
                ellipse at 95% 85%,
                rgba(136,116,255,.20),
                transparent 40%
            ),
            radial-gradient(
                ellipse at 10% 100%,
                rgba(103,232,249,.09),
                transparent 40%
            ),
            linear-gradient(
                115deg,
                #101321 0%,
                #111829 55%,
                #17162D 100%
            );

        margin-top: 22px;
        margin-bottom: 38px;
    }

    .utvl-hero:after {
        content: "";
        position: absolute;
        width: 300px;
        height: 300px;
        right: 5%;
        top: 10%;
        border-radius: 50%;
        border: 1px solid rgba(185,161,255,.10);
        box-shadow:
            0 0 80px rgba(136,116,255,.10),
            inset 0 0 70px rgba(103,232,249,.05);
        pointer-events: none;
    }

    .utvl-eyebrow {
        color: #67E8F9;
        font-size: 10px;
        letter-spacing: 3px;
        font-weight: 750;
        margin-bottom: 22px;
    }

    .utvl-hero h1 {
        font-size: clamp(38px, 5vw, 65px);
        line-height: 1.10;
        letter-spacing: -2.5px;
        font-weight: 850;
        color: #F4F5FA;
        margin: 0 0 10px 0;
    }

    .utvl-hero h1 span {
        background: linear-gradient(
            90deg,
            #C7B5FF,
            #9288FF,
            #67E8F9
        );
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
    }

    .utvl-hero-description {
        max-width: 560px;
        color: #A6ACBF;
        font-size: 14px;
        line-height: 1.9;
        margin-top: 18px;
    }

    .utvl-hero-label {
        display: inline-block;
        padding: 7px 12px;
        border: 1px solid rgba(103,232,249,.22);
        border-radius: 30px;
        color: #8BEAF5;
        font-size: 9px;
        letter-spacing: 2px;
        margin-bottom: 17px;
        background: rgba(103,232,249,.04);
    }

    /* SEARCH */

    .stTextInput input {
        background: #101421 !important;
        color: #F4F5FA !important;
        border: 1px solid rgba(185,161,255,.22) !important;
        border-radius: 11px !important;
        min-height: 48px;
        font-size: 13px;
    }

    .stTextInput input:focus {
        border-color: #B9A1FF !important;
        box-shadow: 0 0 0 1px rgba(185,161,255,.15) !important;
    }

    /* SECTION HEADINGS */

    .utvl-section-title {
        color: #F4F5FA;
        font-size: 23px;
        font-weight: 750;
        letter-spacing: -.5px;
        margin: 35px 0 7px 0;
    }

    .utvl-section-description {
        color: #858DA0;
        font-size: 12px;
        margin-bottom: 21px;
    }

    /* CATEGORY CARDS */

    .utvl-category {
        min-height: 145px;
        padding: 21px 18px;
        border-radius: 15px;
        border: 1px solid rgba(185,161,255,.12);
        background: linear-gradient(
            145deg,
            #151829,
            #101722
        );
        transition: all .25s ease;
        margin-bottom: 15px;
    }

    .utvl-category:hover {
        transform: translateY(-4px);
        border-color: rgba(103,232,249,.48);
        background: linear-gradient(
            145deg,
            #1C1C35,
            #121D2C
        );
    }

    .utvl-category-icon {
        font-size: 26px;
        margin-bottom: 13px;
    }

    .utvl-category h3 {
        color: #F1F2FA;
        font-size: 14px;
        font-weight: 700;
        margin: 0 0 7px 0;
    }

    .utvl-category p {
        color: #8E96A9;
        font-size: 11px;
        margin: 0;
    }

    /* FEATURED CONTENT */

    .utvl-feature {
        background: #111724;
        border: 1px solid rgba(185,161,255,.13);
        border-radius: 15px;
        overflow: hidden;
        transition: all .25s ease;
        margin-bottom: 15px;
    }

    .utvl-feature:hover {
        transform: translateY(-4px);
        border-color: rgba(103,232,249,.42);
    }

    .utvl-feature img {
        width: 100%;
        height: 180px;
        object-fit: cover;
        display: block;
    }

    .utvl-feature-content {
        padding: 17px;
    }

    .utvl-feature-tag {
        font-size: 9px;
        font-weight: 750;
        letter-spacing: 1.7px;
        color: #67E8F9;
    }

    .utvl-feature h3 {
        font-size: 15px;
        color: #F4F5FA;
        margin: 10px 0;
    }

    .utvl-feature p {
        font-size: 11px;
        color: #9299AA;
        line-height: 1.7;
        margin-bottom: 0;
    }

    /* SIDEBAR FOOTER */

    .utvl-sidebar-footer {
        color: #747D90;
        font-size: 9px;
        letter-spacing: 1.5px;
        padding: 20px 5px;
        border-top: 1px solid rgba(185,161,255,.12);
        margin-top: 30px;
    }

    /* BUTTONS */

    .stButton button {
        border-radius: 10px;
        background: #17182A;
        color: #C8BAFF;
        border: 1px solid rgba(185,161,255,.20);
        transition: .2s ease;
    }

    .stButton button:hover {
        background: #22203A;
        border-color: #B9A1FF;
        color: #FFFFFF;
    }

    /* RESPONSIVE */

    @media(max-width: 768px) {
        .utvl-hero {
            padding: 35px 22px;
            min-height: 330px;
        }

        .utvl-hero h1 {
            font-size: 38px;
        }

        .utvl-hero:after {
            opacity: .4;
            right: -100px;
        }

        .utvl-section-title {
            font-size: 20px;
        }

        .utvl-feature img {
            height: 150px;
        }
    }

    </style>
    """, unsafe_allow_html=True)


    # =========================================================
    # LEFT SIDEBAR
    # =========================================================

    with st.sidebar:

        st.markdown("""
        <div class="utvl-logo">UT<span>·</span>VL</div>
        <div class="utvl-sidebar-caption">
            USE OF TIME FOR VALUE OF LIFE
        </div>
        <div class="utvl-nav-label">WORKSPACE</div>
        """, unsafe_allow_html=True)

        navigation = [
            ("⌂", "Home"),
            ("◈", "Discover"),
            ("▷", "Video Workspace"),
            ("✦", "Sparks"),
            ("⬡", "Creator Studio"),
            ("▤", "Library"),
            ("◎", "Live & Community"),
        ]

        for icon, page in navigation:

            if st.button(
                f"{icon}   {page}",
                key=f"utvl_nav_{page}",
                use_container_width=True
            ):
                st.session_state.page = page
                st.rerun()

        st.markdown("""
        <div class="utvl-nav-label">PERSONAL</div>
        """, unsafe_allow_html=True)

        if st.button(
            "⚙   Account",
            key="utvl_account_navigation",
            use_container_width=True
        ):
            st.session_state.page = "Account"
            st.rerun()

        st.markdown("""
        <div class="utvl-sidebar-footer">
            UT-VL · LEARN. CREATE. GROW.
        </div>
        """, unsafe_allow_html=True)


    # =========================================================
    # TOP BAR
    # =========================================================

    top_left, top_right = st.columns([8, 1])

    with top_left:
        st.markdown("""
        <div class="utvl-top-brand">
            YOUR KNOWLEDGE. YOUR UNIVERSE.
        </div>
        """, unsafe_allow_html=True)

    with top_right:
        if st.button("⌕", key="utvl_top_search"):
            st.session_state.utvl_search_focus = True


    # =========================================================
    # HERO SECTION
    # =========================================================

    st.markdown("""
    <section class="utvl-hero">

        <div class="utvl-hero-label">
            YOUR LEARNING UNIVERSE
        </div>

        <div class="utvl-eyebrow">
            DISCOVER · LEARN · CREATE · GROW
        </div>

        <h1>
            Think beyond.<br>
            <span>Build without limits.</span>
        </h1>

        <div class="utvl-hero-description">
            Explore knowledge. Discover ideas.
            Develop skills. Turn your time into
            something valuable.
        </div>

    </section>
    """, unsafe_allow_html=True)


    # =========================================================
    # SEARCH
    # =========================================================

    search_query = st.text_input(
        "Explore the knowledge universe",
        placeholder="Search knowledge, courses, technology, science and ideas...",
        key="utvl_home_search"
    )

    if search_query:
        st.session_state.utvl_discovery_query = search_query

        if st.button(
            "Explore search results →",
            key="utvl_home_search_submit"
        ):
            st.session_state.page = "Discover"
            st.rerun()


    # =========================================================
    # KNOWLEDGE CATEGORIES
    # =========================================================

    st.markdown("""
    <div class="utvl-section-title">
        Explore knowledge
    </div>

    <div class="utvl-section-description">
        Discover new perspectives across different fields.
    </div>
    """, unsafe_allow_html=True)

    categories = [
        ("⚛", "Science & Research", "Discover the unknown"),
        ("⌘", "Technology", "Build the future"),
        ("◈", "Business & Finance", "Understand value"),
        ("✦", "Education", "Expand your knowledge"),
        ("◎", "Career Growth", "Develop your potential"),
        ("⬡", "Innovation", "Transform your ideas"),
    ]

    category_cols = st.columns(3)

    for index, (icon, title, description) in enumerate(categories):

        with category_cols[index % 3]:

            st.markdown(f"""
            <div class="utvl-category">

                <div class="utvl-category-icon">
                    {icon}
                </div>

                <h3>{title}</h3>

                <p>{description}</p>

            </div>
            """, unsafe_allow_html=True)

            if st.button(
                f"Explore →",
                key=f"utvl_category_{index}",
                use_container_width=True
            ):
                st.session_state.utvl_selected_category = title
                st.session_state.page = "Discover"
                st.rerun()


    # =========================================================
    # FEATURED DISCOVERIES
    # =========================================================

    st.markdown("""
    <div class="utvl-section-title">
        Featured discoveries
    </div>

    <div class="utvl-section-description">
        Knowledge and ideas worth exploring.
    </div>
    """, unsafe_allow_html=True)

    featured = [
        {
            "image": "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=900",
            "tag": "SCIENCE & RESEARCH",
            "title": "Understanding the Universe",
            "description": "Explore galaxies, cosmic evolution and the mysteries of space."
        },
        {
            "image": "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900",
            "tag": "ARTIFICIAL INTELLIGENCE",
            "title": "The Next Era of AI",
            "description": "Discover the technologies shaping intelligent systems."
        },
        {
            "image": "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900",
            "tag": "TECHNOLOGY",
            "title": "Inside Modern Computing",
            "description": "Explore the hardware and systems powering our world."
        }
    ]

    feature_cols = st.columns(3)

    for index, item in enumerate(featured):

        with feature_cols[index]:

            st.markdown(f"""
            <div class="utvl-feature">

                <img
                    src="{item['image']}"
                    loading="lazy"
                >

                <div class="utvl-feature-content">

                    <div class="utvl-feature-tag">
                        {item['tag']}
                    </div>

                    <h3>{item['title']}</h3>

                    <p>{item['description']}</p>

                </div>

            </div>
            """, unsafe_allow_html=True)

            if st.button(
                "Explore discovery →",
                key=f"utvl_feature_{index}",
                use_container_width=True
            ):
                st.session_state.utvl_selected_feature = item["title"]
                st.session_state.page = "Discover"
                st.rerun()


    # =========================================================
    # FOOTER
    # =========================================================

    st.markdown("""
    <div style="
        text-align:center;
        padding:45px 10px 15px 10px;
        margin-top:35px;
        border-top:1px solid rgba(185,161,255,.12);
        color:#777F91;
        font-size:10px;
        letter-spacing:2px;
    ">
        UT-VL · USE OF TIME FOR VALUE OF LIFE
        <br><br>
        THINK BEYOND. BUILD WITHOUT LIMITS.
    </div>
    """, unsafe_allow_html=True)

st.set_page_config(
    page_title="utvl", 
    page_icon="⚡",
    layout="wide",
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
# IONEX QUALITY / USEFULNESS
# --------------------------------------------------------

    usefulness_score:float=0.0

    relevance_score:float=0.0

    quality_score:float=0.0

# --------------------------------------------------------
# IONEX STATUS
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
            
class MITOpensourcewareingestion:
    COURSES_URL = "https://ocw.mit.edu/courses/"
    VIDEO_COURSES_URL = ("https://ocw.mit.edu/courses/collections/courses-with-video/")
    
    VIDEO_EXTENSIONS = (
    ".mp4",
    ".webm",
    ".m4v",
    ".mov",
    ".m3u8",
    )
    def __init__(self,database,timeout=15):
        self.database=database
        self.timeout=timeout

    def get_page(self,url):
        request=Request(
            url,
            headers={
                "User-Agent": "UT-VL/1.0 (Educational Video Discovery)"
            }
        )
        try:
            with urlopen(request,timeout=self.timeout)as response:
                content_type=response.headers.get(
                    "content-type",""
                    ).lower()

                if (
                    "text/html" not in content_type 
                    and "application/xhtml+xml" not in content_type 
                ):
                    raise RuntimeError(
                            f"Expected response was html but received {content-type}"
                            )

                return response.read().decode(
                    "utf-8" , errors="replace"
                    )
            
        except (HTTPError, URLError, TimeoutError)as exc:
            raise RuntimeError(
                f"MIT OCW page retrieval failed:{exc}"
            )from exc

    def _get_json(self, url):
        request = Request(
            url,
            headers={
                "User-Agent": "UT-VL/1.0 (Video Discovery)"
            }
        )

        try:
            with urlopen(request, timeout=self.timeout) as response:
                return json.loads(
                    response.read().decode("utf-8")
                )

        except (HTTPError, URLError, TimeoutError) as exc:
            raise RuntimeError(
                f"MIT OCW request failed: {exc}"
            ) from exc

        except (json.JSONDecodeError, UnicodeDecodeError) as exc:
            raise RuntimeError(
                "MIT OCW returned invalid JSON."
            ) from exc

   def search_videos(self,query="",rows=50,page=1):
        
            if isinstance(rows, bool) or not isinstance(rows, int) or not 1 <= rows <= 100:
                raise ValueError("rows must be an integer between 1 and 100")

            if isinstance(page, bool) or not isinstance(page, int) or page < 1:
                raise ValueError("page must be a positive integer")        
        
            mit_query=query.strip()
            search_term=query.strip()
        
            if search_term:
                search_term=query.strip().replace(" '' ","\\")
                archive_query += (
                    f' AND (title:"{search_term}"'
                    f' OR description:"{search_term}"'
                    f' OR creator:"{search_term}")'
                )
        
            params=[
                ("q", archive_query),
                ("fl[]", "identifier"),
                ("fl[]", "title"),
                ("fl[]", "creator"),
                ("fl[]", "date"),
                ("fl[]", "description"),
                ("fl[]", "downloads"),
                ("fl[]", "licenseurl"),
                ("fl[]", "rights"),
                ("fl[]", "language"),
                ("rows", rows),
                ("page", page),
                ("output", "json"),
            ]
            url=self.SEARCH_URL+"?"+urlencode(
                params,
                doseq=True
            )
            result = self._get_json(url)
            response = result.get("response",{})

            return{
                "items":response.get("docs",[]),
                "total":response.get("numFound",0),
                "page":page,
            }
            
        def fetch_item_metadata(self,identifier):
            if not isinstance(identifier, str) or not identifier.strip():
                raise ValueError("Invalid MIT OCW identifier")

            identifier=identifier.strip()
            encoded_identifier=quote(identifier,safe="")

            url=f"{self.METADATA_URL}{encoded_identifier}"
        
            return self._get_json(url)
        
        def find_playable_videos(self,metadata):
            files=metadata.get("files",[])
        
            for file in files :
                filename=file.get("name","").lower()
            
                if not filename.endswith(self.VIDEO_EXTENSIONS):
                    continue
                if file.get("private") is True or file.get("private")=="true":
                    continue
          
                return file
        
            return None
        
        def get_video(self,identifier):
        metadata=self.fetch_item_metadata(identifier)
     
        playable_file=self.find_playable_videos(metadata)

        if not playable_file:
            return None
        
        playable_url=self.build_playable_url(
            identifier,
            playable_file,
        )
        return {
            "identifier": identifier,
            "file": playable_file,
            "playback_url": playable_url,
            "metadata": metadata.get("metadata", {})
        }
    def build_playable_url(self, identifier, file):
        
        if not isinstance(identifier, str) or not identifier.strip():
           raise ValueError("Invalid identifier.")

        if not isinstance(file, dict):
            raise ValueError("Invalid video file.")

        filename = file.get("name", "")
        
        if not filename:
            raise ValueError("Video filename missing.")

        encoded_identifier = quote(identifier.strip(), safe="")
        encoded_filename = quote(filename, safe="/")

        return (
            f"{encoded_identifier}/{encoded_filename}"
        )
   
    def search_and_prepare_videos(self,query="",rows=50,page=1):
        search_result=self.search_videos(
            query=query,
            rows=rows,
            page=page
        )
        if not isinstance(search_result,dict):
            raise TypeError(f"search_result returned{type(search_result).__name__},expected result")
            
        prepared_videos=[]

        for item in search_result.get("items",[]):
            
            identifier = item.get("identifier")
            
            if not identifier:
                continue
            try:
                video_data=self.get_video(identifier)
                
                if not video_data:
                    logging.warning("No playable video found for identifier: %s",
                                    identifier
                    )
                    continue
                
                prepared_videos.append({
                    **item,
                    **video_data
                })
            except(ValueError,requests.RequestException)as error:
                logging.warning(
                    "Unable to prepare MIT OCW items:%s",
                        error
                )
        return{
            "items":prepared_videos,
            "total":search_result["total"],
            "page":page
        }
    def get_video_library(self,query="",rows=50,page=1):
        result=self.search_and_prepare_videos(
            query=query,
            rows=rows,
            page=page
        )
        return result["items"]

    def render_video_library():
        st.title("UT-VL VIDEO LIBRARY")

        search_query=st.text_input(
            "Search videos",
            key="utvl_archive_search"
        )
        videos=archive_client.get_video_library(
            query=search_query,
            rows=50, 
            page=1,
        )
        for video in videos:
            st.video(video["playback_url"])
            
@st.cache_resource
def initialize_video_services():
    """
    Initialize and reuse UT-VL video infrastructure.

    Returns:
        database: PostgreSQL database manager
        ingestion: Internet Archive ingestion service
    """
    if not DATABASE_URL:
        raise RuntimeError("UT-VL DATABASE_URL is not configured.")
    
    database=UTVLDatabase(
        database_url=DATABASE_URL,
        min_pool_size=2,
        max_pool_size=10,
        acquire_timeout=10.0,
    )
    database.open()
    database.initialize()

    ingestion=MITopencoursewareingestion(
        database,
        timeout=15.0,
    )
    logging.error(
        "UT-VL DEBUG: class=%s, build_playable_url=%s",
        type(ingestion).__name__,
        hasattr(ingestion, "build_playable_url")
    )
    return database,ingestion
    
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
    st.session_state["ionex_selected_video"]=video
    st.session_state["ionex_video_page"]="Video Workspace"

def utvl_video_init():
    defaults = {
        "utvl_video_page": "Discover",
        "utvl_video_query": "",
        "ionex_video_category": "All",
        "ionex_video_goal": "",
        "ionex_video_duration": "Any duration",
        "ionex_video_mood": "Curious",
        "ionex_selected_video": None,
        "ionex_video_history": [],
        "ionex_video_saved": [],
        "ionex_video_playlists": {"Growth Queue": []},
        "ionex_video_notes": {},
        "ionex_video_feedback": {},
        "ionex_video_clip_start": 0,
        "ionex_video_clip_end": 60,
        "ionex_creator_title": "",
        "ionex_creator_description": "",
        "ionex_creator_type": "Informational video",
        "ionex_creator_prompt": "",
        "ionex_live_query": "",
    }
    for key,value in defaults.items():
        if key not in st.session_state:
            st.session_state[key]=value 

def utvl_tap(label, action, key):
    """Reusable text-style tap that can trigger IONEX Python actions."""
    with st.container(key=f"ionex_tap_{key}"):
        return st.button(
            label,
            key=f"ionex_tap_button_{key}",
            on_click=action,
            type="tertiary",
        )
def utvl_hero(eyebrow, title, description):
    st.markdown(
        f"""
        <div class="ionex-hero">
            <div class="ionex-eyebrow">{escape(eyebrow)}</div>
            <h1>{escape(title)}</h1>
            <div class="ionex-description">
                {escape(description)}
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )

def utvl_card(tag, title, description):
    st.markdown(
        f"""
        <div class="ionex-card">
            <div class="ionex-card-tag">{escape(tag)}</div>
            <div class="ionex-card-title">{escape(title)}</div>
            <div class="ionex-card-copy">{escape(description)}</div>
        </div>
        """,
        unsafe_allow_html=True,
    )

def utvl_service_notice(feature):
    st.info(
        f"{feature} interface is ready. Connect the existing "
        "IONEX service to make this action operational."
    )
    
    return  utvl_video_cards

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
    if isinstance(videos,dict):
        videos = videos.get("items",[])

    if not videos:
        st.info(
            "No connected video results are available here yet. "
            "Connect the existing discovery or ingestion function."
        )
        return 

    for start in range(0,len(videos),2):
        cols = st.columns(2)

        for col,video in zip(cols,videos[start:start+2]):
            with col:

                title=str(
                    video.get("title") 
                    or "untitled_video"
                    )

                category=str(
                    video.get("category") 
                    or "Learning"
                    )

                description=str(
                    video.get("description")
                    or "")

                score=str(
                    video.get("score")
                    )

                channel=(
                    video.get("channel_title")
                    or video.get("untitled_channel")
                    or video.get("unknown_title")
                    or "unknown_channel"
                )
                
                views = (
                    video.get("view_Count")
                    or video.get("views:")
                    or video.get("view_count")
                )

                published = video.get(
                    "published_at",
                    video.get("published_date")
                )
                thumbnail=video.get("thumbnail_url")

                video_url = (
                    video.get("source_url")
                    or video.get("url")
                    or video.get("video_url")
                )
                if video_url:
                    safe_url=html.escape(video_url,quote=True)

                    safe_title=html.escape(str(title or "untitled_video"))

                    safe_category=html.escape(str(category or"Learning" ))

                    safe_channel=html.escape(str(channel or "Unknown_channel"))

                    safe_views=html.escape(str(format_views(views) or "Views_Unavailable"))

                    safe_age=html.escape(str(video_published_age(published) or "Data_Unavailable"))

                    safe_description=html.escape(str(description)[:40])

                    thumbnail_html = ""
                    
                    if thumbnail:
                        safe_thumbnail = html.escape(
                            str(thumbnail), quote=True
                        )
                        thumbnail_html = (
                            f'<img src="{safe_thumbnail}" '
                        'class="ionex-video-thumbnail" '
                        'alt="Video thumbnail">'
                        )
                        
                    st.markdown(
                        f"""
                        <div class="utvl-video-card">
                            {thumbnail_html}

                            <div class="utvl-video-content">

                            <div class="utvl-video-category">
                            {safe_category}
                            </div>
                            <div class="utvl-video-title">
                            {safe_title}
                            </div>

                            <div class="utvl-video-meta">
                            {safe_channel} · {safe_views}
                            </div>

                            <div class="utvl-video-meta">
                            {safe_age}
                            </div>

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


    
utvl_video_system_ui()

if "page" not in st.session_state:
    st.session_state.page="Videos"
    
if "utvl_video_page"not in st.session_state:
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
                key = f"utvl_open_video_{video_id}",
                use_container_width=True,
                help="Play_video"
            ):
                st.session_state["utvl_selected_video"]=video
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

    result = ingestion.search_and_prepare_videos(
        query=query,
        rows=min(max_results,100),
        page=1,
    )
  
    if not isinstance(result, dict):
        raise TypeError(
            "Video discovery must return a dictionary."
        )

    videos = result.get("items",[])

    if not videos:
        return []

    return videos
    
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
    
    utvl_play_video(selected_video)
    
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
def get_mit_video_resource(videos):
    """
    Extract the playable HLS source from an MIT video record.
    """
    if not isinstance(video,dict):
        raise TypeError("Videos must be in a dictionary.")
        
        sources=video.get("sources") or []

        for source in sources:
            url=sources.get("src")

            if url and sources.get("type")=="application/x-mpegURL":
                return url
                
        raise ValueError("No playable MIT HLS source found.")
        
def utvl_play_video(video):
    if not video:
        st.info("Select a video to start learning.")
        return
    try:
        video_url = get_mit_video_resource(video)
    
    if not video_url:
        st.error("Video source URL is missing.")
        return

st.write("MIT video URL:", video_url)
st.write("Video format:", video_url.split("?")[0].split(".")[-1])

def play_video_doscover():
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
video_page = st.session_state.get("utvl_video_page","Discover")

if video_page == "Videos":
    utvl_page_discover()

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

