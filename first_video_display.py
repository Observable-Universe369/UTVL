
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

class ContentSource(Enum):
    """
    From where the content is sourced.
    """
    INTERNET_ARCHIVE="internet_archive"
    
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
        DATABASE_URL=(
    os.environ.get("DATABASE_URL")
    or st.secrets.get("DATABASE_URL")
)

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

class InternetArchiveVideoIngestion:
    
    SEARCH_URL="https://archive.org/advancedsearch.php"
    METADATA_URL = "https://archive.org/metadata/"
    
    VIDEO_EXTENSIONS=(".mp4",".webm")
    
    def __init__(self,database,timeout=15):
        self.database=database
        self.timeout=timeout
        
    def _get_json(self,url):
        request=Request(
            url,
            headers={
                "User-Agent": "UT-VL/1.0 (Video Discovery)"
            }
        )
        try:
            with urlopen(request,timeout=self.timeout)as response:
                return json.loads(
                    response.read().decode("utf-8")
                )
        except (HTTPError,URLError,TimeoutError)as exc:
            raise RuntimeError(
                f"Internet Archive request failed: {exc}"
            )from exc

        except(json.JSONDecodeError,UnicodeDecodeError)as exc:
            raise RuntimeError(
                "Internet Archive returned invalid JSON."
            )from exc
    
    def search_videos(self,query="",rows=50,page=1):
        if not isinstance(rows,int) or 1 <= rows <= 100:
            raise ValueError("Rows must be between 1 to 100.")
            
        if not isinstance(page,int) or page<1:
            raise ValueError("Page must be positively 1.")
            
        archive_query="mediatype:movies"
        
        if query or archive_query:
            archive_query += f" AND ({query.strip()})"
        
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
        url=self.METADATA_URL+quotes("identifier",safe="")
        
    def find_playable_videos(self,metadata):
        files=metadata.get("files",[])
        
        for file in files :
            filename=file.get("name","").lower()
            
            if not filename.endswith(self.EXTENSIONS):
                continue
            if file.get("private")=="True":
                continue
            if not file.get("size") or int(file["size"])<=0:
                continue
            
            return file
        
        return None
    
    def build_playback_url(self,identifier,file):
        if not identifier or not isinstance(identifier, str):
            raise ValueError("Invalid identifier.")
        
        if not isinstance(file, dict):
            raise ValueError("Invalid video file.")
            
        filename=file.get("name")

        if not filename:
            raise ValueError("Video filename missing.")
        
        return (
            f"https://archive.org/download/"
            f"{quote(identifier, safe='')}/"
            f"{quote(filename, safe='/')}"
        ) 
    def get_video(self,identifier):
        
        metadata=self.fetch_item_metadata(identifier)
        video_file=self.find_playable_video(metadata)

        if not video_file:
            return None
        
        playable_url=self.build_playable_url(
            identifier,
            video_file,
        )
        return {
            "identifier": identifier,
            "file": video_file,
            "playback_url": playback_url,
            "metadata": metadata.get("metadata", {})
        }
    def search_and_prepare_videos(self,query="",rows=50,page=1):
        search_result=self.search_videos(
            query=query,
            rows=rows,
            page=page
        )
        prepared_videos=[]

        for item in search_result["items"]:
            
            identifier=item.get("identifier")
            
            if not identifier:
                continue
                
            video=self.video.get(identifier)
            
            if not video:
                continue
                
            prepared_video.append({
                **items,
                "file": video["file"],
                "playback_url": video["playback_url"],
                "metadata": video["metadata"]
            })
        return{
            "items":prepared_videos,
            "total":search_results["total"],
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

        search_query=st.input_text(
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

    ingestion=InternetArchiveVideoIngestion(
        database,
        timeout=15.0,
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
""", unsafe_allow_html=True)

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

# UTVL VIDEO APP NAVIGATION
def render_utvl_video_app():
    utvl_video_init()

    if "utvl_selected_video" not in st.session_state:
        st.session_state["utvl_selected_video"]=None
        
    selected_page = st.session_state.get("utvl_video_page", "Discover")
    utvl_video_styles()
    
    if selected_page == "Discover":
        utvl_page_discover()

    elif selected_page == "Video Workspace":
        utvl_page_workspace()

    elif selected_page == "Shorts & Clips":
        utvl_page_shorts()

    elif selected_page == "Creator Studio":
        utvl_page_creator_studio()

    elif selected_page == "Live & Community":
        utvl_page_live_community()

    elif selected_page == "History":
        utvl_page_history()

    elif selected_page == "Saved & Playlists":
        utvl_page_saved_playlists()

    elif selected_page == "IONEX Premium":
        utvl_page_premium()

def utvl_video_styles():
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

        .utvl-brand {
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 5px;
            color: #67E8F9;
        }

        .utvl-hero {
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

        .utvl-eyebrow {
            font-size: 11px;
            font-weight: 750;
            letter-spacing: 2.5px;
            text-transform: uppercase;
            color: #B9A1FF;
        }

        .utvl-description {
            font-size: 14px;
            line-height: 1.8;
            color: #9AA8C0;
        }

        .utvl-card {
            padding: 17px;
            min-height: 125px;
            border: 1px solid #202B3D;
            border-radius: 13px;
            background: linear-gradient(145deg,#111827,#090D17);
        }

        .utvl-card-tag {
            color: #67E8F9;
            font-size: 10px;
            font-weight: 750;
            letter-spacing: 1.5px;
            text-transform: uppercase;
        }

        .utvl-card-title {
            margin-top: 11px;
            font-size: 17px;
            font-weight: 700;
            color: #F4F7FF;
        }

        .utvl-card-copy {
            margin-top: 7px;
            font-size: 12px;
            line-height: 1.7;
            color: #9AA8C0;
        }

        .utvl-pill {
            display: inline-block;
            border: 1px solid #344256;
            border-radius: 6px;
            padding: 4px 8px;
            color: #9AA8C0;
            font-size: 10px;
            letter-spacing: .5px;
        }

        .utvl-divider {
            height: 1px;
            background: #202B3D;
            margin: 15px 0;
        }

/* ==========================================
   UTVL SPARKS — ANIMATED ENERGY ICON
   Original wave + lightning bolt
   ========================================== */

.utvl-shorts-heading::before {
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

                channel=str(
                    video.get("channel_title")
                    or video.get("untitled_channel")
                    or video.get("unknown_title")
                    or "unknown_channel"
                )
                
                views = video.get(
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

    video=str(
        video.get("video_id")
        or video.get("id")
        or f"{start}_{title}"
    )
    

st.markdown("### Your Learning Universe.")

def utvl_page_discover(): 
    """
    Render the UTVL Discover page.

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
    utvl_hero(
        "YOUR LEARNING UNIVERSE",
        "Think beyond. Build without limits.",
        "Discover useful knowledge, develop valuable skills, "
        "and turn focused learning into meaningful progress.",
    )
    video = st.session_state.get("utvl_selected_video")
    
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

    video_id = str(video.get("video_id")or video.get("id")or video.get('title','selected_video'))
  
def utvl_page_history():
    """
    Render the IONEX video learning history page.

    Displays the user's previously explored videos using
    the shared IONEX video card component.

    Retrieves video history from Streamlit session state.
    If no history records are available, displays an
    informational message instead of rendering video cards.

    Returns:
        None:
            Renders the history page directly through
            Streamlit components.

    Notes:
        Reads video records from the
        "ionex_video_history" session-state key.

        This function displays existing history records.
        It does not retrieve videos from the database,
        record new viewing activity or modify history.

        Video history persistence across separate sessions
        depends on the application's database integration.
    """
    utvl_hero(
        "YOU Learning Journey",
        "History",
        "return to videos you have recently explored"
    )
    history=st.session_state.get("ionex_video_history",[])

    if not history:
        st.info("Your Learning history will appear here as you explore videos.")
        return

    utvl_video_cards(history)

def utvl_page_workspace():
    utvl_hero(
        "FOCUSED LEARNING",
        "Video Workspace",
        "Watch, understand, take notes, and retain what matters.",
    )
    video= st.session_state.get("utvl_selected_video")

    if not video:
        st.info("Select a video from Discover to begin learning.")
        return
    video_url=str(
        video.get("source_url")
        or video.get("url")
        or video.get("video_url")
    )
    if not video_url:
        st.error("The selected video has no playback URL.")
        st.write("Available video data:",list(video.keys()))
        return
        
    st.video(video_url)

def utvl_video_system_ui():
    st.markdown("""
    <style>

    /* =========================================
       UTVL  VIDEO SYSTEM — GLOBAL DESIGN
    ========================================= */

    :root {
        --utvl-bg: #070B18;
        --utvl-surface: #0D1427;
        --utvl-card: #111C30;
        --utvl-border: rgba(136,116,255,0.20);
        --utvl-cyan: #55D8FF;
        --utvl-violet: #8874FF;
        --utvl-blue: #7798FF;
        --utvl-text: #F3F6FF;
        --utvl-muted: #A8B5D0;
    }

    /* MAIN BACKGROUND */

    .stApp {
        background: var(--utvl-bg) !important;
        color: var(--utvl-text) !important;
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
        color: var(--utvl-text);
    }

    [data-testid="stSidebar"] [data-testid="stMarkdownContainer"] p {
        color: var(--utvl-muted);
    }

    /* HEADINGS AND TEXT */

    h1, h2, h3, h4 {
        color: var(--utvl-text) !important;
        letter-spacing: -0.5px;
    }

    p, label, .stMarkdown {
        color: var(--utvl-text);
    }

    [data-testid="stCaptionContainer"] {
        color: var(--utvl-muted) !important;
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
        fill: var(--utvl-cyan) !important;
    }

    /* SELECTBOX DROPDOWN */

    div[data-baseweb="popover"] {
        background: #111C30 !important;
        border: 1px solid var(--utvl-border) !important;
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
        border-color: var(--utvlviolet) !important;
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
        border-bottom: 2px solid var(--utvl-cyan) !important;
    }

    /* EXPANDERS */

    [data-testid="stExpander"] {
        background: #0D1427 !important;
        border: 1px solid var(--utvl-border) !important;
        border-radius: 13px !important;
    }

    /* CHECKBOXES */

    [data-testid="stCheckbox"] label {
        color: var(--utvl-text) !important;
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
    page_title="UT-VL", 
    page_icon="⚡",
    layout="wide",
)
utvl_video_system_ui()

if "page" not in st.session_state:
    st.session_state.page="Videos"
    
if "UTVL_video_page"not in st.session_state:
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
    /* UT-VL APP-STYLE NAVIGATION */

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
        --utvl-bg: #0e1117;
        --utvl-panel: #161b22;
        --utvl-blue: #1f6feb;
        --utvl-violet: #8957e5;
        --utvl-cyan: #39d353;
        --utvl-text: #c9d1d9;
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
        "UT-VL_video_page":"Discover",
        "UT-VL_video_query":"",
        "UT-VL_video_history":[],

        "UT-VL_video_saved":[],
        "UT-VL_video_playlists":{"Growth_Queu":[]},
        "UT-VL_video_clip_start":0,

        "UT-VL_video_clip_end":120,
        "UT-VL_video_goal":"Understand unique information for time productivity",
        "UT-VL_video_mood":"Curious",

        "UT-VL_video_duration":"Any_Duration",
        "UT-VL_video_notes": {},
        "UT-VL_video_category": "UTILITY",

    "UT-VL_video_custom_categories": [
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
    <div class="ut-vl-discover">
        <div class="ut-vl-heading">UT-VL</div>
        <div class="ut-vl-subheading">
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
    <div class="ut-vl-navigation">
        <div class="ut-vl-nav-title">UT-VL</div>
        <div class="ut-vl-nav-line"></div>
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

    st.markdown("""
    <style>
    .utvl-discover {
        color: #E8ECF8;
        font-family: Inter, sans-serif;
    }

    .utvl-heading {
        font-size: 27px;
        font-weight: 700;
        letter-spacing: 1px;
        margin-bottom: 5px;
    }

    .utvl-subheading {
        color: #8995B2;
        font-size: 13px;
        margin-bottom: 25px;
    }

    .utvl-video-card {
        background: #0D111C;
        border: 1px solid #20283B;
        border-radius: 14px;
        overflow: hidden;
        margin-bottom: 20px;
        transition: border-color .2s ease;
    }

    .utvl-video-card:hover {
        border-color: #718BFF;
    }

    .utvl-thumbnail {
        width: 100%;
        aspect-ratio: 16 / 9;
        object-fit: cover;
        display: block;
    }

    .utvl-video-info {
        padding: 14px;
    }

    .utvl-video-title {
        color: #F1F4FF;
        font-size: 15px;
        font-weight: 650;
        line-height: 1.5;
        margin-bottom: 8px;
    }

    .utvl-video-channel {
        color: #929DB7;
        font-size: 12px;
    }

    .utvl-video-category {
        color: #79DFFF;
        font-size: 10px;
        letter-spacing: 1px;
        margin-bottom: 8px;
        text-transform: uppercase;
    }

    .utvl-video-open {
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
    key="UT-VL_search_query",
)
search_query = query.strip() or "Success Motivation & Sonu Sharma "
    
def utvl_load_first_video(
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
    key="Ut-vl_Video_Category",
) 

selected_category = categories[selected_category]

def render_utvl_load_first_video(
    category,
    query,
):
    videos= utvl_load_first_video(
        category=category,
        query=query,
        max_results=50,
)
    if not videos:
        st.info("No videos found.")
        return 
    if "utvl_selected_video" not in st.session_state:
        st.session_state["utvl_selected_video"]=videos[0]
    
    st.markdown("### Enjoy Learning")
    
    selected_video=st.session_state["utvl_selected_video"]
    utvl_play_video(selected_video)
    
    video = st.session_state["utvl_selected_video"]
    
    st.markdown("### Explore More")
    
    utvl_play_video(video)
    
def utvl_hero(eyebrow, title, description):
    st.markdown(
        f"""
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
  
def utvl_play_video(video):
    if not video:
        st.info("Select a video to start learning.")
        return
        
    if isinstance(video, dict):
        video_url = video.get("source_url")

        identifier=(
            video.get("identifier")
            or video.get("archive_identifier")
        )
        
    else:
        video_url = getattr(video, "source_url", None)
        identifier = (
            getattr(video,"identifier",None)
            or getattr(video,"archive_identifier",None)
            )
            
    if not video_url and identifier:
        video_url=get_archive_video_url(identifier)
        
    if not video_url:
        st.error("Video source URL is missing.")
        return

    st.video(video_url) 

def utvl_page_discover(): 
    """
    Render the UTVL Discover page.

    Displays the Discover page hero section and presents
    useful learning videos retrieved from the IONEX content
    discovery and database systems.

    Allows users to explore available videos, inspect
    their information and select a video for further
    learning in the UTVL Video Workspace.

    Returns:
        None:
            Renders the Discover page through Streamlit components.

    Notes:
        Retrieves approved video records from the IONEX database.

        Video selection is maintained through Streamlit
        session state using the appropriate video identifier.

        Full video playback, learning notes and detailed
        interaction belong to the UT-VL Video Workspace.

        Video discovery, database persistence and presentation
        are handled by their respective application components.
    """
    
# UTVL — Learning Universe Hero

st.markdown("""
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
}

/* EYEBROW TITLE */

.utvl-eyebrow {
    color: #C4B3FF;

    font-family: Inter, "Segoe UI", sans-serif;
    font-size: 14px;
    font-weight: 650;

    letter-spacing: 3px;
    line-height: 1.6;

    margin-bottom: 34px;
}

/* MAIN HEADLINE */

.utvl-headline {
    color: #F4F3FC;

    font-family: Inter, "Segoe UI", sans-serif;
    font-size: clamp(36px, 4.2vw, 53px);

    font-weight: 720;
    letter-spacing: -1.5px;
    line-height: 1.2;

    margin: 0 0 27px 0;
}

/* DESCRIPTION */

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

/* MOBILE */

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
/* STREAMLIT MARKDOWN SPACING */

.stMarkdown:has(.utvl-hero) {
    margin-top: 0 !important;
    margin-bottom: 0 !important;
}

.utvl-hero {
    width: 100%;
    box-sizing: border-box;
}
</style>
""", 
unsafe_allow_html=True
)

if page == "Videos":
    st.markdown("### Explore UT-VL")

video=st.session_state.get("utvl_selected_video")
    
if not video:
    st.info("Open a video from the Homepage to load it in the Workspace.")
    
utvl_play_video(video)

if isinstance(video,dict):
    st.markdown(f"{video.get('title','selected video')}")
    
render_utvl_load_first_video(
    category=selected_category,
    query=search_query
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
        key="ut-vl_video_goal",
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
        key="ut-vl_video_duration",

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

video_page = st.session_state.get("Ut-vl_video_page","Discover")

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

def get_archive_video_url(identifier):
    if not identifier:
        return None
        
    api_url=f"https://archive.org/metadata/{identifier}"
    
    response=request.get(api, timeout=15)
    response.raise_for_status()
    
    files=response.json().get("files",[])
    
    for file in files():
        name=file.get("name" , "")
        
        if name.lower().endswith(".mp4"):
            return(
                f"https://archive.org/metadata/dowload/",
                f"{quote(identifier,safe='')}/"
                f"{quote(name,safe='/')}"
)
    return None
    
