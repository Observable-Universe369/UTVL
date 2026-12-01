
# ============================================================
# IONEX USER BEHAVIOR ENGINE
# ============================================================

import json
import logging
import math
import uuid

from enum import Enum
from datetime import datetime, timezone
from typing import Any, Optional
from dataclasses import dataclass

from psycopg.types.json import Jsonb


# ============================================================
# LOGGING CONFIGURATION
# ============================================================

LOGGER = logging.getLogger("IONEX.Behavior")
LOGGER.setLevel(logging.INFO)


class UTCFormatter(logging.Formatter):
    """Format log timestamps in UTC."""

    def converter(self, timestamp):
        return datetime.fromtimestamp(
            timestamp,
            tz=timezone.utc
        ).timetuple()


LOG_FORMAT = (
    "%(name)s | %(message)s "
    "%(levelname)s | %(asctime)s"
)

formatter = UTCFormatter(LOG_FORMAT)
handler = logging.StreamHandler()
handler.setFormatter(formatter)

LOGGER.propagate = False

if not LOGGER.handlers:
    LOGGER.addHandler(handler)


# ============================================================
# SYSTEM LIMITS
# ============================================================

MAX_EVENT_METADATA_BYTES = 16_384
MAX_SESSION_CONTEXT_BYTES = 8_192

MAX_WATCH_SECONDS = 86_400
MAX_POSITION_SECONDS = 86_400
MAX_COMPLETION_PERCENTAGE = 100.0

DEFAULT_EVENT_BATCH_SIZE = 100
MAX_EVENT_BATCH_SIZE = 500


# ============================================================
# ERROR HANDLING / EXCEPTIONS
# ============================================================

class VideoBehaviorError(Exception):
    """Base behavior engine exception."""


class InvalidBehaviorEvent(VideoBehaviorError):
    """Invalid interaction data."""


class BehaviorDatabaseError(VideoBehaviorError):
    """PostgreSQL operation failed."""


class InvalidSessionError(VideoBehaviorError):
    """Invalid user session."""


# ============================================================
# EVENT TYPES
# ============================================================

class VideoEventType(str, Enum):

    VIDEO_IMPRESSION = "video_impression"
    VIDEO_OPEN = "video_open"

    WATCH_START = "watch_start"
    WATCH_PROGRESS = "watch_progress"
    VIDEO_COMPLETE = "video_complete"

    VIDEO_SAVE = "video_save"
    VIDEO_UNSAVE = "video_unsave"

    USEFUL = "useful"
    NOT_USEFUL = "not_useful"

    SHARE = "share"
    SEARCH = "search"


# ============================================================
# VIDEO EVENTS
# ============================================================

VIDEO_REQUIRED_EVENTS = {

    VideoEventType.VIDEO_IMPRESSION,
    VideoEventType.VIDEO_OPEN,

    VideoEventType.WATCH_START,
    VideoEventType.WATCH_PROGRESS,
    VideoEventType.VIDEO_COMPLETE,

    VideoEventType.VIDEO_SAVE,
    VideoEventType.VIDEO_UNSAVE,

    VideoEventType.USEFUL,
    VideoEventType.NOT_USEFUL,

    VideoEventType.SHARE,
}


# ============================================================
# DATA MODELS
# ============================================================

@dataclass
class EventResult:

    event_id: uuid.UUID
    idempotency_key: uuid.UUID
    created: bool


@dataclass
class SessionResult:

    session_id: uuid.UUID
    user_id: str
    started_at: datetime


@dataclass
class BehaviorEvent:
    """Represent a user's video interaction."""

    event_id: uuid.UUID
    idempotency_key: uuid.UUID

    user_id: str

    video_source: Optional[str]
    video_id: Optional[str]

    session_id: uuid.UUID
    event_type: VideoEventType
    timestamp: datetime

    watch_seconds: Optional[float] = None
    position_seconds: Optional[float] = None
    completion_percentage: Optional[float] = None

    metadata: Optional[dict[str, Any]] = None


# ============================================================
# IDENTIFIER VALIDATION
# ============================================================

def validate_identifier(
    value: str,
    field_name: str
) -> str:
    """Validate and normalize a non-empty identifier."""

    if not isinstance(value, str):
        raise InvalidBehaviorEvent(
            f"{field_name} must be a string."
        )

    value = value.strip()

    if not value:
        raise InvalidBehaviorEvent(
            f"{field_name} cannot be empty."
        )

    return value


# ============================================================
# EVENT TYPE VALIDATION
# ============================================================

def validate_event_type(
    value: VideoEventType | str
) -> VideoEventType:
    """Ensure the event type is supported."""

    if isinstance(value, VideoEventType):
        return value

    if not isinstance(value, str):
        raise InvalidBehaviorEvent(
            "Event type must be a valid string or VideoEventType."
        )

    try:
        return VideoEventType(value)

    except (ValueError, TypeError):
        raise InvalidBehaviorEvent(
            "Unsupported VideoEventType."
        ) from None


# ============================================================
# METADATA VALIDATION
# ============================================================

def validate_metadata(
    metadata: Optional[dict[str, Any]],
    max_bytes: int = MAX_EVENT_METADATA_BYTES
) -> dict[str, Any]:
    """Validate event metadata and its serialized size."""

    if metadata is None:
        return {}

    if not isinstance(metadata, dict):
        raise InvalidBehaviorEvent(
            "Event metadata must be a dictionary."
        )

    try:
        serialized = json.dumps(
            metadata,
            ensure_ascii=False,
            allow_nan=False,
            separators=(",", ":")
        ).encode("utf-8")

    except (TypeError, ValueError) as exc:
        raise InvalidBehaviorEvent(
            "Event metadata must contain valid JSON data."
        ) from exc

    metadata_size = len(serialized)

    if metadata_size > max_bytes:
        raise InvalidBehaviorEvent(
            "Event metadata exceeds the permitted size."
        )

    return metadata


# ============================================================
# WATCH DURATION VALIDATION
# ============================================================

def validate_watch_seconds(
    value: int | float
) -> float:
    """Validate an individual watch-duration measurement."""

    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise InvalidBehaviorEvent(
            "Watch duration must be a number."
        )

    if not math.isfinite(value):
        raise InvalidBehaviorEvent(
            "Watch duration must be finite."
        )

    if value < 0 or value > MAX_WATCH_SECONDS:
        raise InvalidBehaviorEvent(
            "Watch duration is outside the permitted range."
        )

    return float(value)


# ============================================================
# PLAYBACK POSITION VALIDATION
# ============================================================

def validate_position_seconds(
    value: int | float
) -> float:
    """Validate the playback position in seconds."""

    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise InvalidBehaviorEvent(
            "Playback position must be a number."
        )

    if not math.isfinite(value):
        raise InvalidBehaviorEvent(
            "Playback position must be finite."
        )

    if value < 0 or value > MAX_POSITION_SECONDS:
        raise InvalidBehaviorEvent(
            "Playback position is outside the permitted range."
        )

    return float(value)


# ============================================================
# COMPLETION PERCENTAGE VALIDATION
# ============================================================

def validate_completion_percentage(
    value: int | float
) -> float:
    """Validate video completion percentage."""

    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise InvalidBehaviorEvent(
            "Completion percentage must be a number."
        )

    if not math.isfinite(value):
        raise InvalidBehaviorEvent(
            "Completion percentage must be finite."
        )

    if value < 0 or value > MAX_COMPLETION_PERCENTAGE:
        raise InvalidBehaviorEvent(
            "Completion percentage must be between 0 and 100."
        )

    return float(value)


# ============================================================
# TIMESTAMP VALIDATION
# ============================================================

def validate_timestamp(
    value: datetime
) -> datetime:
    """Require a timezone-aware timestamp and normalize it to UTC."""

    if not isinstance(value, datetime):
        raise InvalidBehaviorEvent(
            "Timestamp must be a datetime object."
        )

    if value.tzinfo is None or value.utcoffset() is None:
        raise InvalidBehaviorEvent(
            "Timestamp must include timezone information."
        )

    return value.astimezone(timezone.utc)


# ============================================================
# BEHAVIOR EVENT VALIDATION
# ============================================================

def validate_behavior_event(
    event: BehaviorEvent
) -> BehaviorEvent:
    """Validate and normalize a user behavior event."""

    if not isinstance(event, BehaviorEvent):
        raise InvalidBehaviorEvent(
            "Event must be a BehaviorEvent object."
        )

    event.user_id = validate_identifier(
        event.user_id,
        "user_id"
    )

    if not isinstance(event.session_id, uuid.UUID):
        raise InvalidBehaviorEvent(
            "Session ID must be a UUID."
        )

    if not isinstance(event.event_id, uuid.UUID):
        raise InvalidBehaviorEvent(
            "Event ID must be a UUID."
        )

    if not isinstance(event.idempotency_key, uuid.UUID):
        raise InvalidBehaviorEvent(
            "Idempotency key must be a UUID."
        )

    event.event_type = validate_event_type(
        event.event_type
    )

    event.timestamp = validate_timestamp(
        event.timestamp
    )

    event.metadata = validate_metadata(
        event.metadata
    )

    if event.video_id is not None:
        event.video_id = validate_identifier(
            event.video_id,
            "video_id"
        )

    if event.video_source is not None:
        event.video_source = validate_identifier(
            event.video_source,
            "video_source"
        )

    # Video ID and source must be provided together.

    if (event.video_id is None) != (event.video_source is None):
        raise InvalidBehaviorEvent(
            "Video ID and video source must be provided together."
        )

    # Video-specific events require a video reference.

    if event.event_type in VIDEO_REQUIRED_EVENTS:
        if event.video_id is None or event.video_source is None:
            raise InvalidBehaviorEvent(
                "This event requires a video ID and video source."
            )

    if event.watch_seconds is not None:
        event.watch_seconds = validate_watch_seconds(
            event.watch_seconds
        )

    if event.position_seconds is not None:
        event.position_seconds = validate_position_seconds(
            event.position_seconds
        )

    if event.completion_percentage is not None:
        event.completion_percentage = validate_completion_percentage(
            event.completion_percentage
        )

    return event


# ============================================================
# EVENT SEMANTICS VALIDATION
# ============================================================

def validate_event_semantics(
    event: BehaviorEvent
) -> BehaviorEvent:
    """Validate fields required by each event type."""

    event = validate_behavior_event(event)

    if event.event_type == VideoEventType.WATCH_START:

        if event.position_seconds is None:
            event.position_seconds = 0.0

    elif event.event_type == VideoEventType.WATCH_PROGRESS:

        if event.watch_seconds is None:
            raise InvalidBehaviorEvent(
                "Watch progress requires watch_seconds."
            )

        if event.position_seconds is None:
            raise InvalidBehaviorEvent(
                "Watch progress requires position_seconds."
            )

    elif event.event_type == VideoEventType.VIDEO_COMPLETE:

        if event.completion_percentage is None:
            event.completion_percentage = 100.0

        if event.completion_percentage < 100.0:
            raise InvalidBehaviorEvent(
                "Video completion requires 100 percent completion."
            )

    elif event.event_type == VideoEventType.SEARCH:

        if event.video_id is not None:
            raise InvalidBehaviorEvent(
                "Search events cannot reference a video."
            )

    return event


# ============================================================
# EVENT CREATION SERVICE
# ============================================================

def create_behavior_event(
    user_id: str,
    session_id: uuid.UUID,
    event_type: VideoEventType,
    video_id: Optional[str] = None,
    video_source: Optional[str] = None,
    watch_seconds: Optional[float] = None,
    position_seconds: Optional[float] = None,
    completion_percentage: Optional[float] = None,
    metadata: Optional[dict[str, Any]] = None,
    idempotency_key: Optional[uuid.UUID] = None
) -> BehaviorEvent:
    """Create and validate a user behavior event."""

    event = BehaviorEvent(
        event_id=uuid.uuid4(),

        idempotency_key=(
            idempotency_key
            if idempotency_key is not None
            else uuid.uuid4()
        ),

        user_id=user_id,

        video_source=video_source,
        video_id=video_id,

        session_id=session_id,
        event_type=event_type,

        timestamp=datetime.now(timezone.utc),

        watch_seconds=watch_seconds,
        position_seconds=position_seconds,
        completion_percentage=completion_percentage,

        metadata=metadata
    )

    return validate_event_semantics(event)


# ============================================================
# SESSION CONTEXT VALIDATION
# ============================================================

def validate_session_context(
    context: Optional[dict[str, Any]]
) -> dict[str, Any]:
    """Validate session context and its serialized size."""

    if context is None:
        return {}

    if not isinstance(context, dict):
        raise InvalidSessionError(
            "Session context must be a dictionary."
        )

    try:
        serialized = json.dumps(
            context,
            ensure_ascii=False,
            allow_nan=False
        ).encode("utf-8")

    except (TypeError, ValueError) as exc:
        raise InvalidSessionError(
            "Session context must contain valid JSON data."
        ) from exc

    if len(serialized) > MAX_SESSION_CONTEXT_BYTES:
        raise InvalidSessionError(
            "Session context exceeds the permitted size."
        )

    return context


# ============================================================
# EVENT BATCH VALIDATION
# ============================================================

def validate_event_batch(
    events: list[BehaviorEvent]
) -> list[BehaviorEvent]:
    """Validate a batch of behavior events."""

    if not isinstance(events, list):
        raise InvalidBehaviorEvent(
            "Event batch must be a list."
        )

    if not events:
        raise InvalidBehaviorEvent(
            "Event batch cannot be empty."
        )

    if len(events) > MAX_EVENT_BATCH_SIZE:
        raise InvalidBehaviorEvent(
            "Event batch exceeds the maximum permitted size."
        )

    validated_events = [
        validate_event_semantics(event)
        for event in events
    ]

    return validated_events


# ============================================================
# SESSION OWNERSHIP VALIDATION
# ============================================================

def validate_session_ownership(
    connection,
    session_id: uuid.UUID,
    user_id: str
) -> None:
    """Ensure the session belongs to the authenticated user."""

    user_id = validate_identifier(
        user_id,
        "user_id"
    )

    if not isinstance(session_id, uuid.UUID):
        raise InvalidSessionError(
            "Session ID must be a UUID."
        )

    try:
        with connection.cursor() as cursor:

            cursor.execute(
                """
                SELECT 1
                FROM user_video_sessions
                WHERE session_id = %s
                  AND user_id = %s
                  AND ended_at IS NULL
                """,
                (session_id, user_id)
            )

            if cursor.fetchone() is None:
                raise InvalidSessionError(
                    "Session is invalid, ended, or does not belong to this user."
                )

    except InvalidSessionError:
        raise

    except Exception as exc:
        raise BehaviorDatabaseError(
            "Unable to verify session ownership."
        ) from exc


# ============================================================
# RECOMMENDATION SCORE VALIDATION
# ============================================================

def validate_recommendation_score(
    value: int | float
) -> float:
    """Validate a normalized recommendation score."""

    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise InvalidBehaviorEvent(
            "Recommendation score must be numeric."
        )

    if not math.isfinite(value):
        raise InvalidBehaviorEvent(
            "Recommendation score must be finite."
        )

    if value < 0.0 or value > 1.0:
        raise InvalidBehaviorEvent(
            "Recommendation score must be between 0 and 1."
        )

    return float(value)


# ============================================================
# POSTGRESQL DATABASE SCHEMA
# ============================================================

BEHAVIOR_SCHEMA = """

CREATE TABLE IF NOT EXISTS user_video_sessions (

    session_id UUID PRIMARY KEY,

    user_id TEXT NOT NULL,

    started_at TIMESTAMPTZ NOT NULL,

    ended_at TIMESTAMPTZ,

    context JSONB NOT NULL DEFAULT '{}'::jsonb,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (session_id, user_id),

    CHECK (
        ended_at IS NULL OR ended_at >= started_at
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

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (user_id, idempotency_key),

    FOREIGN KEY (session_id, user_id)
        REFERENCES user_video_sessions (session_id, user_id),

    FOREIGN KEY (video_source, video_id)
        REFERENCES utility_videos (source, video_id),

    CHECK (
        (video_source IS NULL AND video_id IS NULL)
        OR
        (video_source IS NOT NULL AND video_id IS NOT NULL)
    ),

    CHECK (
        watch_seconds IS NULL
        OR watch_seconds BETWEEN 0 AND 86400
    ),

    CHECK (
        position_seconds IS NULL
        OR position_seconds BETWEEN 0 AND 86400
    ),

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


# ============================================================
# DATABASE INITIALIZATION
# ============================================================

def initialize_behavior_tables(database):
    """Create the persistent tables required by the behavior engine."""

    try:
        with database.pool.connection() as connection:

            with connection.transaction():

                connection.execute(BEHAVIOR_SCHEMA)

                LOGGER.info(
                    "Behavior database tables initialized successfully."
                )

    except Exception as exc:

        LOGGER.exception(
            "Behavior database initialization failed."
        )

        raise BehaviorDatabaseError(
            "Unable to initialize behavior database tables."
        ) from exc


# ============================================================
# CREATE VIDEO SESSION
# ============================================================

def create_video_session(
    database,
    authenticated_user_id: str,
    context: Optional[dict[str, Any]] = None
) -> SessionResult:
    """
    Create and persist a viewing session for an authenticated user.

    The user ID must come from the trusted authentication layer.
    """

    if not isinstance(authenticated_user_id, str):
        raise InvalidSessionError(
            "Authenticated user ID must be a string."
        )

    user_id = validate_identifier(
        authenticated_user_id,
        "user_id"
    )

    session_id = uuid.uuid4()

    context = validate_session_context(context)

    started_at = datetime.now(timezone.utc)

    try:

        with database.pool.connection() as connection:

            with connection.transaction():

                with connection.cursor() as cursor:

                    cursor.execute(
                        """
                        INSERT INTO user_video_sessions (
                            session_id,
                            user_id,
                            started_at,
                            context
                        )
                        VALUES (%s, %s, %s, %s)
                        RETURNING
                            session_id,
                            user_id,
                            started_at
                        """,
                        (
                            session_id,
                            user_id,
                            started_at,
                            Jsonb(context)
                        )
                    )

                    session_record = cursor.fetchone()

                    if session_record is None:
                        raise BehaviorDatabaseError(
                            "Database did not return the created session."
                        )

                    result = SessionResult(
                        session_id=session_record[0],
                        user_id=session_record[1],
                        started_at=session_record[2]
                    )

        LOGGER.info(
            "Video session created successfully."
        )

        return result

    except BehaviorDatabaseError:
        raise

    except Exception as exc:

        LOGGER.exception(
            "Failed to create video session."
        )

        raise BehaviorDatabaseError(
            "Unable to create video session."
        ) from exc


# ============================================================
# END VIDEO SESSION
# ============================================================

def end_video_session(
    database,
    authenticated_user_id: str,
    session_id: uuid.UUID
) -> bool:
    """
    End an active video session belonging to an authenticated user.
    """

    user_id = validate_identifier(
        authenticated_user_id,
        "user_id"
    )

    if not isinstance(session_id, uuid.UUID):
        raise InvalidSessionError(
            "Session ID must be a UUID."
        )

    try:

        with database.pool.connection() as connection:

            with connection.transaction():

                with connection.cursor() as cursor:

                    cursor.execute(
                        """
                        UPDATE user_video_sessions
                        SET ended_at = NOW()
                        WHERE session_id = %s
                          AND user_id = %s
                          AND ended_at IS NULL
                        RETURNING session_id
                        """,
                        (session_id, user_id)
                    )

                    result = cursor.fetchone()

                    if result is None:
                        raise InvalidSessionError(
                            "Session is already ended, invalid, "
                            "or does not belong to the user."
                        )

        LOGGER.info(
            "Video session ended successfully."
        )

        return True

    except InvalidSessionError:
        return False

    except Exception as exc:

        LOGGER.exception(
            "Could not end the video session."
        )

        raise BehaviorDatabaseError(
            "Unable to end the video session."
        ) from exc


# ============================================================
# GET VIDEO SESSION
# ============================================================

def get_video_session(
    database,
    authenticated_user_id: str,
    session_id: uuid.UUID
) -> Optional[dict[str, Any]]:
    """
    Retrieve a viewing session belonging to an authenticated user.
    """

    user_id = validate_identifier(
        authenticated_user_id,
        "user_id"
    )

    if not isinstance(session_id, uuid.UUID):
        raise InvalidSessionError(
            "Session ID must be a UUID."
        )

    try:

        with database.pool.connection() as connection:

            with connection.cursor() as cursor:

                cursor.execute(
                    """
                    SELECT
                        session_id,
                        user_id,
                        started_at,
                        ended_at,
                        context
                    FROM user_video_sessions
                    WHERE session_id = %s
                      AND user_id = %s
                    """,
                    (session_id, user_id)
                )

                result = cursor.fetchone()

                if result is None:
                    return None

                return {
                    "session_id": result[0],
                    "user_id": result[1],
                    "started_at": result[2],
                    "ended_at": result[3],
                    "context": result[4],
                    "is_active": result[3] is None
                }

    except Exception as exc:

        LOGGER.exception(
            "Unable to retrieve video session."
        )

        raise BehaviorDatabaseError(
            "Unable to retrieve video session."
        ) from exc
