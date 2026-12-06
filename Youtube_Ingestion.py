import channels_catelogue
from dataclasses import dataclass,field
import html
import json
from datetime import datetime , timedelta, timezone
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
import psycopg
import streamlit.components.v1 as components
from psycopg_pool import ConnectionPool
from contextlib import contextmanager
import sqlite3
import re
from urllib.error import HTTPError,URLError
from urllib.parse import urlencode
from urllib.request import Request,urlopen

#IONEX-Video_Ingestion UI

# ============================================================
# IONEX UTILITY CONTENT
# ============================================================
import os
import json
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

import streamlit as st


# ------------------------------------------------------------
# UT-VL / YouTube video discovery UI
# Run: streamlit run youtube_video_ui.py
# Configure YOUTUBE_API_KEY in Streamlit secrets or environment.
# ------------------------------------------------------------

st.set_page_config(
    page_title="IONEX | Videos",
    page_icon="▶",
    layout="wide",
    initial_sidebar_state="collapsed",
)

st.markdown(
    """
    <style>
    .stApp {
        background:
            radial-gradient(ellipse at 8% 0%, rgba(103,232,249,.09), transparent 32%),
            radial-gradient(ellipse at 92% 4%, rgba(185,161,255,.10), transparent 34%),
            #070910;
        color: #F4F7FF;
    }
    .block-container { max-width: 1450px; padding-top: 2rem; }
    .brand {
        color: #67E8F9; font-size: 12px; font-weight: 800;
        letter-spacing: 5px; margin-bottom: 8px;
    }
    .hero {
        padding: 28px; border: 1px solid rgba(103,232,249,.24);
        border-radius: 18px;
        background: linear-gradient(115deg, rgba(103,232,249,.09),
                    rgba(185,161,255,.10) 65%, rgba(119,152,255,.06));
        margin: 12px 0 24px 0;
    }
    .hero h1 { margin: 0 0 8px 0; color: #F4F7FF; }
    .hero p { color: #B8C4D8; margin: 0; }
    div[data-testid="stTextInput"] input {
        background: #101625; color: #F4F7FF;
        border: 1px solid #34415B; border-radius: 10px;
    }
    div[data-testid="stButton"] button {
        background: #172238; color: #EAFBFF;
        border: 1px solid #3A5970; border-radius: 10px;
        min-height: 42px;
    }
    div[data-testid="stButton"] button:hover {
        border-color: #67E8F9; color: #67E8F9;
    }
    .video-title { font-size: 16px; font-weight: 700; color: #F4F7FF; }
    .video-channel { font-size: 12px; color: #9AAAC2; }
    </style>
    """,
    unsafe_allow_html=True,
)
def get_api_key():
    """Read the API key from Streamlit secrets, then environment."""
    try:
        key = st.secrets.get("YOUTUBE_API_KEY", "")
    except Exception:
        key = ""
    return (key or os.environ.get("YOUTUBE_API_KEY", "")).strip()


def search_youtube(query: str, api_key: str, limit: int = 12):
    """Return embeddable YouTube video metadata for a search query."""
    params = {
        "part": "snippet",
        "type": "video",
        "q": query,
        "maxResults": limit,
        "safeSearch": "strict",
        "videoEmbeddable": "true",
        "key": api_key,
    }
    url = "https://www.googleapis.com/youtube/v3/search?" + urlencode(params)
    request = Request(url, headers={"Accept": "application/json"})

    try:
        with urlopen(request, timeout=15) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except HTTPError as exc:
        try:
            detail = json.loads(exc.read().decode("utf-8"))
            message = detail.get("error", {}).get("message", str(exc))
        except Exception:
            message = str(exc)
        raise RuntimeError(f"YouTube API error: {message}") from exc
    except (URLError, TimeoutError, json.JSONDecodeError) as exc:
        raise RuntimeError(f"Could not retrieve YouTube results: {exc}") from exc

    videos = []
    for item in payload.get("items", []):
        video_id = item.get("id", {}).get("videoId")
        snippet = item.get("snippet", {})
        if not video_id:
            continue

        thumbnails = snippet.get("thumbnails", {})

        
        thumbnail = (
            thumbnails.get("high")
            or thumbnails.get("medium")
            or thumbnails.get("default")
            or {}
        )

        videos.append({
            "video_id": video_id,
            "title": snippet.get("title", "Untitled video"),
            "channel": snippet.get("channelTitle", "Unknown channel"),
            "description": snippet.get("description", ""),
            "published_at": snippet.get("publishedAt", ""),
            "thumbnail": thumbnail.get("url", ""),
            "url": f"https://www.youtube.com/watch?v={video_id}",
        })

    return videos
    
st.markdown(
    """
    <div class="brand">IONEX — USE OF TIME FOR VALUE OF LIFE</div>
    <div class="hero">
        <h1>Think beyond. Build without limits.</h1>
        <p>Discover useful knowledge, explore ideas, and learn from videos worth your time.</p>
    </div>
    """,
    unsafe_allow_html=True,
)

api_key = get_api_key()

if not api_key:
    st.error(
        "YouTube API key not found. Add YOUTUBE_API_KEY to Streamlit secrets "
        "or your environment variables before searching."
    )
    st.code('YOUTUBE_API_KEY = "YOUR_API_KEY"', language="toml")
    st.stop()
key = st.secrets.get("YOUTUBE_API_KEY", "")

print("API KEY EXISTS:", bool(key))
print("API KEY LENGTH:", len(key))
print("API KEY PREFIX:", key[:4] if key else "MISSING")

with st.form("utvl_video_search", clear_on_submit=False):
    query = st.text_input(
        "Search the learning library",
        value="artificial intelligence",
        placeholder="Search science, technology, business, education...",
    )
    submitted = st.form_submit_button("Search videos", use_container_width=True)

if "ionex_videos" not in st.session_state:
    st.session_state.ionex_videos = []
    st.session_state.ionex_query = ""

if submitted:
    if not query.strip():
        st.warning("Enter a topic to search.")
    else:
        with st.spinner("Discovering videos..."):
            try:
                st.session_state.ionex_videos = search_youtube(
                    query.strip(), api_key, limit=12
                )
                st.session_state.ionex_query = query.strip()
            except RuntimeError as exc:
                st.error(str(exc))
                st.session_state.ionex_videos = []

if st.session_state.ionex_query:
    st.markdown(f"### Results for: {st.session_state.ionex_query}")

videos = st.session_state.ionex_videos

if not videos:
    st.info("Search for a topic to load playable videos here.")
else:
    st.caption(f"{len(videos)} videos found · Select a video to start watching")
    for start in range(0, len(videos), 2):
        columns = st.columns(2, gap="large")
        for column, video in zip(columns, videos[start:start + 2]):
            with column:
                st.video(video["url"])
                st.markdown(
                    f'<div class="video-title">{video["title"]}</div>'
                    f'<div class="video-channel">{video["channel"]}</div>',
                    unsafe_allow_html=True,
                )
                description = video["description"].strip()
                if description:
                    st.caption(description[:220] + ("…" if len(description) > 220 else ""))
                st.write("")

class ContentSource(Enum):
    """
    From where the content is sourced.
    """
  
    YOUTUBE="youtube"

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

    MOTIVATION="motivation"

    UNIVERSITY_ADVANCED_KNOWLEDGE="university_advanced_knowledge"

# --------------------------------------------------------
# Useful Video Definition & Utility Stages
# --------------------------------------------------------
MINIMUM_IONEX_SCORE:float=60.0

FEATURED_IONEX_SCORE:float=85.0

@dataclass
class Utility_Video:
    """
    Represent a Video Content  which is 100% useful to the users by IONEX.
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

    category:Utility_Category=Utility_Category.EDUCATION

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

    def calculate_overall_ionex_score(self)->float:
        return round(
            self.usefulness_score*0.50
            +self.relevance_score*0.30
            +self.quality_score*0.20
            ,2)

    def meet_publication_threshold(self)->bool:
        return self.calculate_overall_ionex_score() >= MINIMUM_IONEX_SCORE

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

#------------------------IONEX DataBase------------------------------------------

DATABASE_URL=os.environ.get("DATABASE_URL")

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

class IONEXDatabase:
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
        Search approved IONEX videos using text and category filters.

        Retrieves matching video records from the PostgreSQL
        utility_videos table. Searches video titles, descriptions
        and category names using case-insensitive partial matching.

        Only videos marked as approved are included in the results.
        Matching records are ordered by their weighted IONEX
        quality score, with the highest-scoring videos first.

        Args:
            query (str):
                Search text used to match video titles,
                descriptions and category names.
                An empty or whitespace-only query returns
                approved videos without text filtering.

            limit (int, optional):
                Maximum number of video records to return.
                Must be between 1 and 100. Defaults to 50.

            category (Utility_Category | None, optional):
                Restricts results to the specified IONEX
                category. If None, searches across all categories.

        Returns:
            list[dict]:
                A list of database records represented as
                dictionaries. Each dictionary contains the
                selected columns from utility_videos.

                Returns an empty list if no records match.

        Raises:
            TypeError:
                If query is not a string, limit is not an
                integer or category is neither a
                Utility_Category instance nor None.

            ValueError:
                If limit is outside the permitted range
                of 1 to 100.

            Exception:
                May propagate database connection or
                query execution errors.

        Notes:
            Uses parameterized SQL values to protect against
            SQL injection.

            Search matching is case-insensitive and uses
            PostgreSQL ILIKE.

            Results are restricted to approved videos.
            This method does not discover new YouTube videos,
            approve records, update metadata or play videos.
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
        source: ContentSource=ContentSource.YOUTUBE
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
                        updated_at= NOW ()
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
        source:ContentSource=ContentSource.YOUTUBE)->bool:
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
           
                if field in ("title", "channel_name") and not values.strip():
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

#Youtube-Video Ingestion~System
"""
Official YouTube Data API ingestion for IONEX.
"""

YOUTUBE_API_BASE="https://www.googleapis.com/youtube/v3"

class YoutubeIngestionError(RuntimeError):
    """
    Raise Error when the Youtube discovery or the metadataretrieval fails.
    """
class YoutubeVideoIngestion:
    """
    Discover Learning, AI, Technology, Succcess Story,Useful Documentaries,practicalities,
    tutorials,facts,motivation,information related videos.
    """

    def __init__(
        self,
        database,
        api_key=get_api_key(),
        timeout=15.0
    ):    
        """
        Initialize the IONEX YouTube video ingestion service.

        Configures the database dependency, retrieves the YouTube
        Data API key from the supplied argument or environment
        variables, and validates the HTTP request timeout.

        Args:
            database:
                Initialized IONEXDatabase instance used for
                video retrieval and persistence operations.

            api_key (str | None, optional):
                YouTube Data API key. If not provided, the key
                is retrieved from the YOUTUBE_API_KEY environment
                variable.

            timeout (int | float, optional):
                Maximum duration in seconds allowed for an
                individual HTTP request. Defaults to 15.0.

        Raises:
            ValueError:
                If the API key is missing or invalid, or if
                the timeout is not positive and finite.

            TypeError:
                If the timeout is not an integer or float,
                or is a boolean value.

        Notes:
            The API key is stored within the ingestion service
            instance and is used by its API communication methods.

            This initializer configures the service but does not
            establish a database connection, make API requests,
            discover videos or start ingestion automatically.
        """
        self.database=database

        self.api_key= (
            api_key 
            if api_key is not None
            else get_api_key()
        )

        if not isinstance(self.api_key,str) or not self.api_key.strip():
            raise ValueError(
                "Configure the Youtube_API_Key environment variable."
            )
        self.api_key=self.api_key.strip()

        if  isinstance(timeout,bool) or not isinstance(timeout,(int,float)):
            raise TypeError("The Timeout must be positive correted value. ")

        if not math.isfinite(timeout) or timeout<=0:
            raise ValueError("Time must be positive and finite.")

        self.timeout = float(timeout)

    def get_video(self,video_id:str,source:ContentSource=ContentSource.YOUTUBE)->dict|None:
        """
        Retrieve a stored video from the IONEX database.

        Returns a dictionary if the video exists,
        otherwise returns None.
        """
        
        if not isinstance(source, ContentSource):
            raise TypeError("Source must be ContentSource.")

        if not isinstance(video_id, str) or not video_id.strip():
            raise ValueError("Video ID cannot be empty.")

        with self.database.connection() as connection:
                cursor=connection.execute(
                    """
                    SELECT *
                    FROM utility_videos
                    WHERE source = %s AND video_id = %s
                    """,
                    (source.value, video_id.strip())
                )

                row= cursor.fetchone()

                if row is None:
                    return None
                    
                columns = [
                    column.name for column in cursor.description
                ]

                return dict(zip(columns,row))

    def _get_json(self, endpoint: str, parameters: dict) -> dict:
        """
        Send an HTTP GET request to the official YouTube Data API
        and safely retrieve a validated JSON response.

        Constructs the request using the supplied API endpoint,
        parameters and configured API key.

        Implements bounded retry handling for transient HTTP and
        network failures, including exponential backoff with
        randomized wait intervals.

        Respects valid Retry-After headers, subject to the
        configured maximum retry wait.

        Protects the application against oversized responses,
        invalid response encoding, malformed JSON and unexpected
        response structures.

        Detects and reports YouTube API error responses instead
        of treating them as successful results.

        Args:
            endpoint (str):
                YouTube Data API endpoint, such as "search"
                or "videos".

        parameters (dict):
            Query parameters required by the selected
            YouTube API endpoint. The API key is added
            internally.

        Returns:
            dict:
                A validated JSON response returned by
                the YouTube Data API.

        Raises:
            YoutubeIngestionError:
                If the response is invalid, exceeds the permitted
                size, contains an API error, or the request fails
                after the permitted retry attempts.

        YoutubeIngestionError:
            If the server requests a Retry-After interval
            exceeding the configured maximum wait.

        Notes:
            Uses a maximum of three request attempts and limits
            response bodies to 25 MB.

            Retries are restricted to transient HTTP status codes
            and network-related failures.

            Non-retryable HTTP errors are raised immediately.

            The method does not interpret video metadata,
            construct Utility_Video objects, store database
            records or retrieve video streams.

            API credentials must remain protected and must not
            be exposed in application logs or user-facing errors.
        """

        max_response_bytes = 25_000_000
        max_retry_wait = 30.0
        max_attempts = 3

        params = {
            **parameters,
            "key": self.api_key,
            }

        url = f"{YOUTUBE_API_BASE}/{endpoint}?{urlencode(params)}"

        request = Request(
            url,
            headers={"Accept": "application/json"},
            method="GET",
        )

        last_error = None

        for attempt in range(max_attempts):
            retry_after_value=None

            try:
                with urlopen(request, timeout=self.timeout) as response:

                    content_length = response.headers.get("Content-Length")

                    if content_length is not None:
                        try:
                            declared_size = int(content_length)

                        except (TypeError, ValueError) as exc:
                            raise YoutubeIngestionError(
                                "YouTube API returned an invalid Content-Length header."
                                ) from exc

                        if not 0 <= declared_size <= max_response_bytes:
                            raise YoutubeIngestionError(
                                "YouTube API response exceeds the allowed size."
                            )

                    response_body = response.read(max_response_bytes + 1)

                    if len(response_body) > max_response_bytes:
                        raise YoutubeIngestionError(
                            "YouTube API response exceeds the allowed size."
                        )
                    try:
                        data = json.loads(response_body.decode("utf-8"))

                    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
                        raise YoutubeIngestionError(
                            "YouTube API returned invalid JSON."
                            ) from exc

                    if not isinstance(data, dict):
                        raise YoutubeIngestionError(
                            "YouTube API response must be a JSON object."
                        )

                    if "error" in data:
                        error_data = data["error"]

                        if isinstance(error_data, dict):
                            error_code = error_data.get("code", "UNKNOWN")
                            error_message = error_data.get(
                                "message",
                                "Unknown YouTube API error.",
                            )
                        else:
                            error_code = "UNKNOWN"
                            error_message = "YouTube API returned an error."

                        raise YoutubeIngestionError(
                            f"YouTube API error [{error_code}]: {error_message}"
                        )

                    return data

            except HTTPError as exc:
                last_error = exc 
               
                status_code=exc.code

                retry_after_value=(
                    exc.headers.get("Retry-After")
                    if exc.headers else None
                )
                retryable_codes=( 429 , 500 , 502 , 503 , 504 )
                
                if status_code not in retryable_codes:
                    error_body = exc.read().decode("utf-8", errors="replace")
                    raise YoutubeIngestionError(
                        f"YouTube API HTTP {status_code}: {error_body[:1500]}"
                    ) from exc 
 
            except (URLError,TimeoutError,ConnectionError)as exc:
                last_error=exc

            if attempt == max_attempts-1:
                break
                
            backoff_limit= min(
                2 ** attempt , 
                max_retry_wait,
            ) 

            wait_seconds = random.uniform(
                0.0,
                backoff_limit,
                )

            if retry_after_value:
                server_wait=None

                try:
                    try:
                        parsed_wait = float(retry_after_value)

                        if (
                            math.isfinite(parsed_wait) 
                            and parsed_wait >= 0
                        ):
                            server_wait = parsed_wait

                    except(TypeError,ValueError):
                        retry_date = parsedate_to_datetime(
                            retry_after_value
                            )

                        if retry_date.tzinfo is None:
                            retry_date=retry_date.replace(
                                tzinfo=timezone.utc
                            )

                        parsed_wait=(
                            retry_date - datetime.now(timezone.utc)
                        ).total_seconds() 

                        if math.isfinite(parsed_wait):
                            server_wait = max(0.0,parsed_wait)
                                
                except (
                    TypeError,
                    ValueError,
                    OverflowError,
                    AttributeError,
                ):
                    server_wait = None
                if server_wait is not None:
                    if server_wait > max_retry_wait:
                        raise YoutubeIngestionError(
                            "Youtube Retry-After exceeds the "
                            "maximum permitted wait."
                        )
                    wait_seconds = max(
                        wait_seconds,
                        server_wait,
                        )

            time.sleep(wait_seconds)

        raise YoutubeIngestionError(
            f"Youtube request failed after {max_attempts} attempts."   
        ) from last_error

    def search_videos(
        self,
        limit: int = 50,
        query: str = "",
        category: Utility_Category | None = None,
        page_token: str| None = None,
    )->dict:
        """
        Search YouTube for videos matching the supplied query.
        """
        if not isinstance(query, str):
            raise TypeError("Query must be a string.")

        if isinstance(limit, bool) or not isinstance(limit, int):
            raise TypeError("Limit must be an integer.")

        if not 1 <= limit <= 50:
            raise ValueError("Limit must be between 1 and 50.")

        if category is not None and not isinstance(category, Utility_Category):
            raise TypeError("Invalid video category.")

        parameters = {
            "part": "snippet",
            "type": "video",
            "maxResults": limit,
            "safeSearch": "strict",
            "videoEmbeddable": "true",
        }

        if query.strip():
            parameters["q"] = query.strip()

        if page_token:
            parameters["pageToken"] = page_token

        response = self._get_json("search", parameters)

        video_ids = [
            item.get("id", {}).get("videoId")
            for item in response.get("items", [])
            if item.get("id", {}).get("videoId")
        ]

        videos = self.fetch_video_details(video_ids)
        
        print("YouTube search IDs:", len(video_ids))
        print("YouTube detail records:", len(videos))
        print("Embeddable values:", [v.get("embeddable") for v in videos])
        
        if category is not None:
            for video in videos:
                video["category"] = category.value

        return {
            "items": [
                video for video in videos
                if video.get("embeddable",False)
            ],
            "next_page_token": response.get("nextPageToken"),
        }

    def discover_videos(
        self,
        category:Utility_Category,
        query:str,
        max_results:int=50,
        page_token:str|None=None,
    )->dict:
        """Discover relevant videos through the official YouTube Data API.

        Constructs a category-aware search query, validates the
        search parameters and retrieves matching video IDs from
        the YouTube search endpoint.

        Fetches detailed metadata for the discovered videos using
        fetch_video_details(), then retains only videos that
        YouTube identifies as embeddable.

        Supports pagination through the YouTube API page token.

        Args:
            category (Utility_Category):
                IONEX content category used to contextualize
                the discovery query.

        query (str):
            Search keywords describing the desired content.

        max_results (int, optional):
            Maximum number of search results to request.
            Must be between 1 and 50. Defaults to 50.

        page_token (str | None, optional):
            YouTube pagination token used to retrieve
            subsequent result pages. Defaults to None.

        Returns:
            dict:
                A dictionary containing:
                    items (list[dict]):
                        Normalized metadata records for
                        embeddable videos.

                    next_page_token (str | None):
                        Token for retrieving the next page,
                        if additional results are available.

        Raises:
            TypeError:
                If category or query has an invalid type.

        ValueError:
            If the search query is empty or max_results
            falls outside the permitted range.

        Exception:
            May propagate API, network or metadata retrieval
            errors from the underlying methods.

        Notes:
            This method discovers videos and retrieves their
            metadata. It does not create Utility_Video objects,
            persist records in PostgreSQL, assign approval status
            for retrieve actual video streams.

        YouTube API search and video-detail requests are
        separate operations and consume API quota.
        """

        if not isinstance(query, str) or not query.strip():
            raise ValueError("Search query cannot be empty.")

        if page_token is not None:
            if (
                not isinstance(page_token, str)
                or not page_token.strip()
            ):
                raise ValueError(
                    "Page token must be a non-empty string."
                )
           
        result= self.search_videos(
            limit=max_results,
            category = category,
            query=query,
            page_token = page_token
        ) 
        
        return{
            "items":result.get("items",[]),
            "next_page_token":result.get("next_page_token"),
        }

    def normalise_video(
        self,
        video:dict
    )->dict:
        """
        Normalize raw YouTube API video metadata into a
        consistent IONEX video record.

        Extracts relevant information from the YouTube API response,
        including video identification, title, channel, description,
        publication timestamp, duration, thumbnail, engagement
        statistics and embedding availability.

        Selects the highest available thumbnail resolution and
        standardizes field names for downstream IONEX processing.

        Args:
            video (dict): Raw video metadata returned by the
            YouTube Data API videos.list endpoint.

        Returns:
            dict: 
                A normalized IONEX video record containing
                standardized metadata fields.

        Notes:
            This method does not create a Utility_Video object,
            store records in PostgreSQL or retrieve video streams.
            Those responsibilities belong to separate methods.

        Raises:
            ValueError: 
                If engagement statistics contain values
                that cannot be converted into integers.
        """
        snippet = video.get("snippet",{})
        statistics = video.get("statistics",{})
        content = video.get("contentDetails",{})
        status = video.get("status",{})

        video_id= video.get("id")

        thumbnails = snippet.get("thumbnails",{})

        thumbnail=(
            thumbnails.get("maxres")
            or thumbnails.get("high")
            or thumbnails.get("medium")
            or thumbnails.get("default")
            or {}
        )

        return {
            "video_id":video_id,
            "likes":int(statistics.get("likeCount",0)),
            "view_count":int(statistics.get("viewCount",0)),
            "thumbnail_url":thumbnail.get("url",""),
            "published_at":snippet.get("publishedAt"),
            "duration":content.get("duration"),
            "title":snippet.get("title",""),
            "channel":snippet.get("channelTitle",""),
            "channel_id":snippet.get("chnnelId"),
            "description":snippet.get("description",""),
            "source_url":(
                f"https://www.youtube.com/watch?v={video_id}"
            if video_id else ""
            ),
            "embeddable":status.get("embeddable",True),
            "source":"YOUTUBE",
        }
    # --------------------------------------------------------
    # FETCH VIDEO DETAILS
    # --------------------------------------------------------

    def fetch_video_details(
        self,
        video_ids: list[str]
        ) -> list[dict]:

        """
        Fetch detailed metadata in batches of at most 50 IDs.
        Return normalised IONEX video records
        """

        if not isinstance(video_ids, (list, tuple)):
            raise TypeError("video_ids must be a list or tuple.")

        unique_ids=list(
            dict.fromkeys(
                video_id.strip()
                for video_id in video_ids
                if isinstance(video_id,str) 
                and video_id.strip()
            )
        )
        videos=[]
        for start in range(0,len(unique_ids),50):
            batch = unique_ids[start:start+50]

            result = self._get_json(
                "videos",
                {
                    "part":
                    "statistics,status,snippet,contentDetails",
                    "id":",".join(batch),
                    "maxResults":len(batch),
                },
            )
            for raw_video in result.get( "items" , [] ):
                normalised_video = self.normalise_video(raw_video)
                videos.append(normalised_video)

        return videos

    def build_utility_video(
        self,
        record: dict,
        category: Utility_Category
    ) -> Utility_Video:
        """
        Convert a normalized video record into a validated IONEX video object.

        Args:
            record: Normalized video metadata dictionary.
            category: IONEX category assigned to the video.

        Returns:
            A validated Utility_Video instance.

        Raises:
            TypeError: If record or category has an invalid type.
            ValueError: If required metadata, publication date,
                or duration is invalid.
        """
        if not isinstance(record,dict):
            raise TypeError("Record must be in a dictionary format.")

        if not isinstance(category, Utility_Category):
            raise TypeError("Category must be a Utility_Category member.")

        required_fields=(
            "video_id",
            "source_url",
            "title",
            "channel",
            "published_at",
        )

        for field_name in required_fields:
            value = record.get(field_name)
            
            if not isinstance(value,str) or not value.strip():
                raise ValueError(f"Missing or Invalid video field:{field_name}")
        
        published_value = record.get("published_at")

        try:
            published_at = datetime.fromisoformat(
                published_value.replace("Z", "+00:00")
            )
        except ValueError as exc:
            raise ValueError(
                "Invalid video publication date."
                ) from exc

        if published_at.tzinfo is None:
            raise ValueError(
                "Video publication date must be timezone-aware."
                )

        duration = record.get("duration", "")

        if not isinstance(duration,str):
            raise TypeError("Duration must be string.")
             
        match = re.fullmatch(
            r"P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?",
            duration
        )

        if not match or not any(match.groups()):
            raise ValueError(f"Invalid YouTube duration: {duration}")

        days, hours, minutes, seconds = (
            int(value or 0) for value in match.groups()
        )

        duration_seconds = (
            days * 86400
            + hours * 3600
            + minutes * 60
            + seconds
        )

        # 3. Construct the IONEX video object
        video = Utility_Video(
            video_id=record["video_id"],
            source=ContentSource.YOUTUBE,
            source_url=record["source_url"],
            title=record["title"],
            published_at=published_at,
            description=record.get("description", ""),
            channel_name=record["channel"],
            category=category,
            thumbnail_url=record.get("thumbnail_url") or None,
            duration_seconds=duration_seconds,
        )

        # 4. Validate the completed object
        video.validate()

        return video

    def save_discovered_videos(
        self,
        records: list[dict],
        category:Utility_Category
    )->dict:
        """
        Convert discovered video records into IONEX video objects
        and save them to PostgreSQL.

        Args:
            records: List of normalized video dictionaries.
            category: IONEX category assigned to these videos.

        Returns:
            A summary containing inserted and skipped record counts.

        Raises:
            TypeError: If records or category have invalid types.
            ValueError: If the records list is empty.
            Exception: Database or validation errors are propagated.
        """
        if not isinstance(records,list):
            raise TypeError("records must be a list of dictionaries.")

        if not all (isinstance(record,dict) for record in records):
            raise TypeError("Every record must be a dictionary.")

        if not isinstance(category, Utility_Category):
            raise TypeError("Category must be a Utility_Category member.")

        if not records:
            raise ValueError("No Video records were orovided.")
            
        inserted = 0
        skipped = 0

        for record in records:
            video = self.build_utility_video(
                record = record,
                category = category
            )

            was_inserted = self.database.insert_video(video)

            if was_inserted:
                inserted += 1

            else:
                skipped += 1

        return {
            "total":len(records),
            "inserted":inserted,
            "skipped":skipped,
        }
    
    def sync_channels(
        self,
        channels: list[dict],
        days: int = 30,
        max_pages_per_channel: int = 1,
    ) -> dict:
        """
        Synchronize approved YouTube channels and persist
        their recent video metadata into PostgreSQL.
        """

        if not isinstance(channels, list):
            raise TypeError("channels must be a list.")

        if isinstance(days, bool) or not isinstance(days, int) or days < 1:
            raise ValueError("days must be a positive integer.")

        if (
            isinstance(max_pages_per_channel, bool)
            or not isinstance(max_pages_per_channel, int)
            or not 1 <= max_pages_per_channel <= 10
        ):
            raise ValueError("max_pages_per_channel must be between 1 and 10.")

        approved_channels = {
            channel["id"].strip()
            for channel in channels
            if isinstance(channel, dict)
            and channel.get("approved") is True
            and isinstance(channel.get("id"), str)
            and channel["id"].strip()
        }

        if not approved_channels:
            return {
                "channels_scanned": 0,
                "videos_discovered": 0,
                "inserted": 0,
                "skipped": 0,
            }

        cutoff = (
            datetime.now(timezone.utc) - timedelta(days=days)
        ).isoformat(timespec="seconds").replace("+00:00", "Z")

        discovered_ids = set()

        for channel_id in sorted(approved_channels):

            page_token = None

            for _ in range(max_pages_per_channel):

                parameters = {
                    "part": "snippet",
                    "type": "video",
                    "channelId": channel_id,
                    "publishedAfter": cutoff,
                    "safeSearch": "strict",
                    "videoEmbeddable": "true",
                    "order": "date",
                    "maxResults": 50,
                }

                if page_token:
                    parameters["pageToken"] = page_token

                result = self._get_json("search", parameters)

                for item in result.get("items", []):
                    video_id = (
                        item.get("id", {}).get("videoId")
                    )

                    if video_id:
                        discovered_ids.add(video_id)

                page_token = result.get("nextPageToken")

                if not page_token:
                    break

        if not discovered_ids:
            return {
                "channels_scanned": len(approved_channels),
                "videos_discovered": 0,
                "inserted": 0,
                "skipped": 0,
            }

        records = self.fetch_video_details(
            list(discovered_ids)
        )

        approved_records = [
            video
            for video in records
            if video.get("embeddable") is True
            and video.get("channel_id") in approved_channels
        ]

        if not approved_records:
            return {
                "channels_scanned": len(approved_channels),
                "videos_discovered": len(discovered_ids),
                "inserted": 0,
                "skipped": 0,
            }

        saved = self.save_discovered_videos(
            approved_records,
            Utility_Category.UTILITY,
        )

        return {
            "channels_scanned": len(approved_channels),
            "videos_discovered": len(discovered_ids),
            "verified_videos": len(approved_records),
            "inserted": saved["inserted"],
            "skipped": saved["skipped"],
        }

    
@st.cache_resource
def initialize_video_services():
    """
    Initialize and reuse IONEX video infrastructure.

    Returns:
        database: PostgreSQL database manager
        ingestion: YouTube ingestion service
    """
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL is not configured.")

    database=IONEXDatabase(
        database_url=DATABASE_URL,
        min_pool_size=2,
        max_pool_size=10,
        acquire_timeout=10.0,
    )
    database.open()
    database.initialize()

    ingestion=YoutubeVideoIngestion(
        database,
        timeout=15.0,
    )
    return database,ingestion

# --------------------------------------------------------
# SEARCH YOUTUBE
# --------------------------------------------------------

Youtube_MAX_Result=50

MAX_Video_IDS_Per_Request=50

#-----------------------------------------------------------------------
#Duration
#-----------------------------------------------------------------------

Min_duration=0

Max_duartion=86_400

#-----------------------------------------------------------------------
#Feedback
#-----------------------------------------------------------------------
Min_feedback_count=0

#-----------------------------------------------------------------------
#score
#-----------------------------------------------------------------------
Ionex_Min_score=0.0

Ionex_Max_score=100.0

Ionex_Topic_count=100000

Ionex_topic_length=100000

Ionex_channel_name_count=10000

Ionex_description_length=1000000000

#------------------------------------------------------------------------
#size
#-------------------------------------------------------------------------
Default_page_size=65

Min_page_size=50

Max_page_size=100

# ============================================================
# IONEX VIDEO SYSTEM — COMPLETE UI LAYER
# Premium futuristic design | Streamlit
# UI only: connect existing services where indicated.
# ============================================================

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
""", unsafe_allow_html=True)

IONEX_CYAN = "#67E8F9"
IONEX_VIOLET = "#B9A1FF"
IONEX_BLUE = "#7798FF"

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

def ionex_video_styles():
    st.markdown(
        """
        <style>
        :root { color-scheme: dark; }

        .stApp {
            background:
                radial-gradient(ellipse at 5% 0%,
                    rgba(103,232,249,.075), transparent 34%),
                radial-gradient(ellipse at 95% 5%,
                    rgba(185,161,255,.075), transparent 32%),
                #070910;
            color: #F4F7FF;
        }

        .block-container {
            max-width: 1500px;
            padding-top: 1.4rem;
            padding-bottom: 3rem;
        }

        h1, h2, h3 {
            color: #F4F7FF !important;
            letter-spacing: -.35px;
        }

        p, label, [data-testid="stMarkdownContainer"] {
            color: #D7DEEE;
        }

        [data-testid="stVerticalBlockBorderWrapper"] {
            border-color: #202B3D;
            border-radius: 14px;
        }

        [data-testid="stTextInput"] input,
        [data-testid="stTextArea"] textarea,
        [data-testid="stNumberInput"] input {
            background: #0D111C;
            color: #F4F7FF;
            border-color: #263448;
            border-radius: 10px;
        }

        [data-testid="stSelectbox"] > div > div,
        [data-testid="stMultiSelect"] > div > div {
            background: #0D111C;
            border-color: #263448;
            border-radius: 10px;
        }

        [data-testid="stButton"] > button {
            background: #0D111C;
            color: #D7DEEE;
            border: 1px solid #263448;
            border-radius: 9px;
            min-height: 40px;
            transition: all 160ms ease;
        }

        [data-testid="stButton"] > button:hover {
            color: #67E8F9;
            border-color: #67E8F9;
            background: rgba(103,232,249,.06);
        }

        [data-testid="stButton"] > button:focus-visible {
            outline: 2px solid #67E8F9;
            outline-offset: 2px;
        }

        [data-testid="stChatInput"] {
            background: #0D111C;
            border: 1px solid #263448;
            border-radius: 12px;
        }

        [data-testid="stChatInput"]:focus-within {
            border-color: #67E8F9;
        }

        [data-testid="stAlert"] {
            background: #0D111C;
            border: 1px solid #263448;
            border-radius: 10px;
        }

        .ionex-brand {
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 5px;
            color: #67E8F9;
        }

        .ionex-hero {
            padding: 26px;
            margin: 12px 0 22px 0;
            border: 1px solid rgba(103,232,249,.22);
            border-radius: 18px;
            background:
                linear-gradient(115deg,
                    rgba(103,232,249,.075),
                    rgba(185,161,255,.065) 58%,
                    rgba(13,17,28,.95));
        }

        .ionex-eyebrow {
            font-size: 11px;
            font-weight: 750;
            letter-spacing: 2.5px;
            text-transform: uppercase;
            color: #B9A1FF;
        }

        .ionex-description {
            font-size: 14px;
            line-height: 1.8;
            color: #9AA8C0;
        }

        .ionex-card {
            padding: 17px;
            min-height: 125px;
            border: 1px solid #202B3D;
            border-radius: 13px;
            background: linear-gradient(145deg,#111827,#090D17);
        }

        .ionex-card-tag {
            color: #67E8F9;
            font-size: 10px;
            font-weight: 750;
            letter-spacing: 1.5px;
            text-transform: uppercase;
        }

        .ionex-card-title {
            margin-top: 11px;
            font-size: 17px;
            font-weight: 700;
            color: #F4F7FF;
        }

        .ionex-card-copy {
            margin-top: 7px;
            font-size: 12px;
            line-height: 1.7;
            color: #9AA8C0;
        }

        .ionex-pill {
            display: inline-block;
            border: 1px solid #344256;
            border-radius: 6px;
            padding: 4px 8px;
            color: #9AA8C0;
            font-size: 10px;
            letter-spacing: .5px;
        }

        .ionex-divider {
            height: 1px;
            background: #202B3D;
            margin: 15px 0;
        }

/* ==========================================
   IONEX SPARKS — ANIMATED ENERGY ICON
   Original wave + lightning bolt
   ========================================== */

.ionex-shorts-heading::before {
    content: "";
    display: inline-block;

    width: 32px;
    height: 32px;
    flex: 0 0 32px;
    margin-right: 10px;
    vertical-align: middle;

    background: linear-gradient(
        135deg,
        #48E7FF 0%,
        #648DFF 55%,
        #C69BFF 100%
    );

    -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M9 69 C28 69 31 39 48 37 C61 35 67 55 91 22' fill='none' stroke='white' stroke-width='5' stroke-linecap='round'/%3E%3Cpath d='M57 12 L35 51 L49 47 L40 84 L69 39 L53 43 Z' fill='white' stroke='white' stroke-width='1.2' stroke-linejoin='round'/%3E%3C/svg%3E");

    mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M9 69 C28 69 31 39 48 37 C61 35 67 55 91 22' fill='none' stroke='white' stroke-width='5' stroke-linecap='round'/%3E%3Cpath d='M57 12 L35 51 L49 47 L40 84 L69 39 L53 43 Z' fill='white' stroke='white' stroke-width='1.2' stroke-linejoin='round'/%3E%3C/svg%3E");

    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    -webkit-mask-position: center;
    mask-position: center;
    -webkit-mask-size: contain;
    mask-size: contain;

    filter: drop-shadow(0 0 4px #48E7FF66);
}

/* Moving energy shimmer */
.ionex-shorts-heading::before {
    background-size: 220% 220%;
    animation: sparks-energy-flow 2.8s ease-in-out infinite;
}

@keyframes sparks-energy-flow {
    0% {
        background-position: 0% 50%;
        filter: drop-shadow(0 0 3px #48E7FF55);
    }

    50% {
        background-position: 100% 50%;
        filter: drop-shadow(0 0 7px #648DFFAA);
    }

    100% {
        background-position: 0% 50%;
        filter: drop-shadow(0 0 3px #48E7FF55);
    }
}


/* IONEX SPARKS — Energy in Motion */

.sparks-icon {
    display: inline-block;
    width: 32px;
    height: 32px;
    vertical-align: middle;
    overflow: visible;
    filter: drop-shadow(0 0 4px #48E7FF66);
}

/* Responsive regular-video grid */
.ionex-video-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    width: 100%;
}

/* Responsive Shorts grid */
.ionex-shorts-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    width: 100%;
}

/* Phones: one regular video per row */
@media (max-width: 600px) {
    .ionex-video-grid {
        grid-template-columns: minmax(0, 1fr);
        gap: 14px;
    }

    /* Keep two Shorts per row on phones */
    .ionex-shorts-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }
}

/* Larger screens: allow more regular videos when space permits */
@media (min-width: 1100px) {
    .ionex-video-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }
}

        #MainMenu, footer { visibility: hidden; }

        @media (max-width: 700px) {
            .block-container {
                padding-left: 1rem;
                padding-right: 1rem;
            }
            .ionex-hero { padding: 19px; }
        }
        </style>
        """,
        unsafe_allow_html=True,
    )

def ionex_video_init():
    defaults = {
        "ionex_video_page": "Discover",
        "ionex_video_query": "",
        "ionex_video_category": "Utility",
        "ionex_video_goal": "",
        "ionex_video_duration": "Any duration",
        "ionex_video_mood": "Curious",
        "ionex_video_selected": None,
        "ionex_video_history": [],
        "ionex_video_saved": [],
        "ionex_video_playlists": {"Growth Queue": []},
        "ionex_video_notes": {},
        "ionex_video_feedback": {},
        "ionex_video_clip_start": 0,
        "ionex_video_clip_end": 60,
        "ionex_creator_title": "",
        "ionex_creator_description": "",
        "ionex_creator_type": "Educational video",
        "ionex_creator_prompt": "",
        "ionex_live_query": "",
    }
    for key,value in defaults.items():
        if key not in st.session_state:
            st.session_state[key]=value 

def ionex_tap(label, action, key):
    """Reusable text-style tap that can trigger IONEX Python actions."""
    with st.container(key=f"ionex_tap_{key}"):
        return st.button(
            label,
            key=f"ionex_tap_button_{key}",
            on_click=action,
            type="tertiary",
        )
def ionex_hero(eyebrow, title, description):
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

def ionex_card(tag, title, description):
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

def ionex_service_notice(feature):
    st.info(
        f"{feature} interface is ready. Connect the existing "
        "IONEX service to make this action operational."
    )
    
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

        if published is None:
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
            "Happy",
            "Cool & Excited",
            "Curious",
            "Relaxed",
            "Low Energy",
            "Frustrated",
            "Other/Prefer Not to Say",
        ],
        key="ionex_mood_system",
    )
components.html("""
<!DOCTYPE html>
<html>
<head>
<style>
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    background: transparent;
    font-family: Arial, sans-serif;
}

.editor {
    width: 100%;
    height: 190px;
    padding: 15px;

    background: linear-gradient(
        135deg,
        #0B1020,
        #11182C,
        #19152E
    );

    border: 1px solid #373052;
    border-radius: 15px;

    box-shadow: 0 8px 25px rgba(0,0,0,0.25);
    transition: 0.25s ease;
}

.editor:focus-within {
    border-color: #8069C9;
    box-shadow: 0 0 16px rgba(139,92,246,0.15);
}

textarea {
    width: 100%;
    height: 155px;
    resize: none;

    background: transparent;
    border: none;
    outline: none;

    color: #F1EEFF;
    caret-color: #B9A1FF;

    font-size: 15px;
    line-height: 1.7;
    font-family: Arial, sans-serif;
}

textarea::placeholder {
    color: #85869A;
}
</style>
</head>

<body>
    <div class="editor">
        <textarea
            placeholder="Describe your content, ideas and knowledge..."
        ></textarea>
    </div>
</body>
</html>
""", height=150)

def ionex_description(
    label="Description",
    placeholder=("Describe your video, idea, or content here..."),
    value="",
    key="ionex_video_context",
    height=150,scrolling=True
    ):
    return _ionex_description_component(
        height=height,
        value=value,
        label=label
    )

st.markdown("### Explore IONEX")

cols = st.columns(3)

cards = [
        ("DISCOVER", "Knowledge that matters",
         "Explore educational content and meaningful ideas."),

        ("CREATE", "Creator Studio",
         "Develop original videos and creative projects."),

        ("PROGRESS", "Build valuable skills",
         "Connect what you learn with practical goals."),
    ]

def ionex_video_cards(videos):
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
                title=str(video.get("title") or "untitled_video")

                category=str(video.get("category") or "Learning")

                description=str(video.get("description") or "")

                score=str(video.get("score"))

                channel=str(video.get("channel") or "untitled_channel")
             
                views = video.get(
                    ("views_count")
                )

                published = video.get(
                    ("published_date")
                )
                thumbnail=video.get(
                    ("thumbnail_url")
                )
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

                    safe_views=html.escape(format_views(views))

                    safe_age=html.escape(video_published_age(published))

                    safe_description=html.escape(str(description)[:40])

                    thumbnail_html = ""

                    if thumbnail:
                        safe_thumbnail = html.escape(
                            str(thumbnail),
                            quote=True
                        )
                        thumbnail_html = (
                            f'<img src="{safe_thumbnail}" '
                            'class="ionex-video-thumbnail" '
                            'alt="Video thumbnail">'
                        )
                        st.markdown(
                        f"""
                        <a class="ionex-video-card"
                           href="{safe_url}"
                           target="_blank"
                           rel="noopener noreferrer">

                            {thumbnail_html}

                            <div class="ionex-video-content">

                                <div class="ionex-video-category">
                                    {safe_category}
                                </div>

                                <div class="ionex-video-title">
                                    {safe_title}
                                </div>

                                <div class="ionex-video-meta">
                                    {safe_channel} · {safe_views} views
                                </div>

                                <div class="ionex-video-meta">
                                    {safe_age}
                                </div>

                                <div class="ionex-video-description">
                                    {safe_description}
                                </div>

                            </div>
                        </a>
                        """,
                        unsafe_allow_html=True,
                    )                   
                    else:
                        st.warning("This video does not have a valid video ID.")

def ionex_page_discover(): 
   
    ionex_hero(
        "YOUR LEARNING UNIVERSE",
        "Think beyond. Build without limits.",
        "Discover useful knowledge, develop valuable skills, "
        "and turn focused learning into meaningful progress.",
    )
    query = st.session_state.get("ionex_search_bar", "").strip()
    selected_category = st.session_state.get("ionex_category", "Utility")

    if st.button("Discover videos"):
        category = {
            "Utility": Utility_Category.UTILITY,
            "Education": Utility_Category.EDUCATION,
            "Skills & Projects": Utility_Category.SKILLS_PROJECTS,
            "Business & Finance": Utility_Category.BUSINESS_FINANCE,
            "Career Growth": Utility_Category.CAREER_GROWTH,
            "Technology & Engineering": Utility_Category.TECHNOLOGY_ENGINEERING,
            "Science & Research": Utility_Category.SCIENCE_RESEARCH,
            "Innovation & Ideas": Utility_Category.INNOVATION_IDEAS,
            "Knowledge Documentaries": Utility_Category.KNOWLEDGE_DOCUMENTARIES,
            "Motivation": Utility_Category.MOTIVATION,
            "University & Advanced Knowledge": Utility_Category.UNIVERSITY_ADVANCED_KNOWLEDGE,
        }.get(selected_category)

        if query and category:
            try:
                database, ingestion = initialize_video_services()
                result = ingestion.discover_videos(
                    category=category,
                    query=query,
                    max_results=12,
                
                )
                st.write(result)
                st.session_state["ionex_videos"] = result.get("items", [])
            except Exception as e:
                st.error(f"Video discovery failed: {e}")
        else:
            st.warning("Enter a search topic and select a valid category.")
            
    database , ingestion= initialize_video_services()
    result=ingestion.sync_channels(channels_catelogue.CHANNEL_CATALOGUE,
    days=30,
    max_pages_per_channel=1,
    )
    st.write(result)
               
    videos = st.session_state.get("ionex_videos",[])
   
    for video in videos:
        url = (
            video.get("url")
            or video.get("source_url")
            or video.get("video_url")
        )
        if url:
            st.video(url)
        else:
            st.warning("This record has no playback url connected.")
        
        st.markdown(f"### {video.get('title','selected video')} ")
        
        video_id = str(
            video.get("video_id")
            or video.get("id")
            or video.get('title','selected_video')
        )
       
        notes_key = f"Notes ~ {video_id}"

        if notes_key not in st.session_state:
            st.session_state[notes_key]=" "

        save_notes = st.session_state[notes_key]       
        components.html(
        f"""
        <div class="ionex-composer">
            <textarea
                id="ionex-notes"
                placeholder="Capture a thought or key idea...✍️"
                rows="1"
            >{escape(save_notes)}</textarea>
        </div>

        <style>
            * {{
                box-sizing: border-box;
            }}

            .ionex-composer {{
                width: 100%;
                padding: 12px 16px;
                background: #0D111C;
                border: 1px solid #414653;
                border-radius: 18px;
                transition: border-color 0.2s ease;
            }}

            .ionex-composer:focus-within {{
                border-color: #8874FF;
            }}

            #ionex-notes {{
                display: block;
                width: 100%;
                min-height: 28px;
                max-height: none;
                padding: 0;
                margin: 0;
                border: none;
                outline: none;
                resize: none;
                overflow: hidden;
                background: transparent;
                color: #FFFFFF;
                 font-family: Arial, sans-serif;
                font-size: 15px;
                line-height: 24px;
            }}

            #ionex-notes::placeholder {{
                color: #8991A3;
            }}
        </style>

        <script>
        const editor = document.getElementById("ionex-notes");

        function autoResize() {{
            editor.style.height = "auto";
            editor.style.height = editor.scrollHeight + "px";
        }}

        editor.addEventListener("input", autoResize);
        autoResize();
        </script>
        """,
        height=100,
        scrolling=False,
    ) 
def ionex_page_history():

    ionex_hero("YOU Learning Journey",
    "History",
    "return to videos you have recently explored"
    )
    history = st.session_state.get("ionex_video_history",[])

    if not history:
        st.info(
            "Your Learning history will appear here as you explore videos."
            )
        return

    ionex_video_cards(history)
    
# IONEX VIDEO APP NAVIGATION

selected_page = st.session_state.get("ionex_video_page", "Discover")
    
ionex_video_styles()

if selected_page == "Discover":
    ionex_page_discover()

elif selected_page == "Video Workspace":
    ionex_page_workspace()

elif selected_page == "History":
    ionex_page_history()

def ionex_page_workspace():
    ionex_hero(
        "FOCUSED LEARNING",
        "Video Workspace",
        "Watch, understand, take notes, and retain what matters.",
    )

