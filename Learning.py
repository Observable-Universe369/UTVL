#Learning
from dataclasses import dataclass, field
from enum import Enum
from typing import Optional
import streamlit as st
import streamlit.components.v1 as components
from html import escape
from urllib.parse import urlencode
from urllib.error import HTTPError,URLError
import json
from datetime import datetime,timezone
import time
from uuid import uuid4
from xml import ElementTree as ET
import logging 

class KnowledgeStatus(str, Enum):
    ESTABLISHED = "established"
    EXPERIMENTALLY_SUPPORTED = "experimentally_supported"
    THEORETICAL = "theoretical"
    UNDER_INVESTIGATION = "under_investigation"
    UNRESOLVED = "unresolved"


class ContentType(str, Enum):
    EXPLANATION = "explanation"
    DEFINITION = "definition"
    EQUATION = "equation"
    DERIVATION = "derivation"
    VISUAL = "visual"
    EXAMPLE = "example"
    EVIDENCE = "evidence"
    APPLICATION = "application"
    RESEARCH = "research"
    CALLOUT = "callout"


class KnowledgeDepth(str, Enum):
    FOUNDATIONAL = "foundational"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"
    RESEARCH = "research"


@dataclass(frozen=True, slots=True)
class SourceReference:
    source_id: str
    title: str
    publisher: str
    url: str
    authors: tuple[str, ...] = ()
    publication_date: Optional[str] = None
    license: Optional[str] = None
    access_type: str = "open_access"


@dataclass(frozen=True, slots=True)
class KnowledgeBlock:
    block_id: str
    content_type: ContentType
    content: str
    label: Optional[str] = None
    depth: KnowledgeDepth = KnowledgeDepth.FOUNDATIONAL
    source_ids: tuple[str, ...] = ()
    visual_description: Optional[str] = None
    metadata: dict = field(default_factory=dict)


@dataclass(frozen=True, slots=True)
class KnowledgeSection:
    section_id: str
    title: str
    blocks: tuple[KnowledgeBlock, ...]
    order: int
    description: Optional[str] = None


@dataclass(frozen=True, slots=True)
class KnowledgeDocument:
    document_id: str
    topic: str
    introduction: str
    sections: tuple[KnowledgeSection, ...]
    sources: tuple[SourceReference, ...]
    related_topics: tuple[str, ...] = ()
    knowledge_status: KnowledgeStatus = KnowledgeStatus.UNDER_INVESTIGATION
    language: str = "en"
    version: int = 1


# ============================================================
# IONEX KNOWLEDGE LABELS UI
# ============================================================

BG = "#070910"
PANEL = "#0D111C"
TEXT = "#E8EAF2"
MUTED = "#AAB3C5"
VIOLET = "#B9A1FF"
CYAN = "#67E8F9"


def load_knowledge_label_styles():

    st.markdown("""
    <style>

    .ionex-label {
        display: inline-flex;
        align-items: center;
        padding: 5px 10px;
        margin: 3px 5px 3px 0;
        border-radius: 5px;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.65px;
        border: 1px solid;
        line-height: 1.4;
        white-space: nowrap;
    }

    /* KNOWLEDGE PERSPECTIVES */

    .systems {
        color: #8CB8FF;
        background: rgba(119, 152, 255, 0.10);
        border-color: rgba(119, 152, 255, 0.30);
    }

    .target {
        color: #D0ADFF;
        background: rgba(185, 161, 255, 0.10);
        border-color: rgba(185, 161, 255, 0.30);
    }

    .transformation {
        color: #67E8C5;
        background: rgba(103, 232, 197, 0.09);
        border-color: rgba(103, 232, 197, 0.30);
    }

    /* CONTENT TYPES */

    .definition, .explanation {
        color: #B9A1FF;
        background: rgba(185, 161, 255, 0.08);
        border-color: rgba(185, 161, 255, 0.25);
    }

    .equation, .derivation {
        color: #67E8F9;
        background: rgba(103, 232, 249, 0.08);
        border-color: rgba(103, 232, 249, 0.25);
    }

    .evidence {
        color: #79D6A4;
        background: rgba(121, 214, 164, 0.08);
        border-color: rgba(121, 214, 164, 0.25);
    }

    .application, .example {
        color: #83B5FF;
        background: rgba(131, 181, 255, 0.08);
        border-color: rgba(131, 181, 255, 0.25);
    }

    .research {
        color: #E1B7FF;
        background: rgba(225, 183, 255, 0.08);
        border-color: rgba(225, 183, 255, 0.25);
    }

    .visual {
        color: #75D9E8;
        background: rgba(117, 217, 232, 0.08);
        border-color: rgba(117, 217, 232, 0.25);
    }

    .callout {
        color: #F1C779;
        background: rgba(241, 199, 121, 0.08);
        border-color: rgba(241, 199, 121, 0.25);
    }

    /* SCIENTIFIC STATUS */

    .established {
        color: #79D6A4;
        background: rgba(121, 214, 164, 0.08);
        border-color: rgba(121, 214, 164, 0.25);
    }

    .experimentally-supported {
        color: #67E8F9;
        background: rgba(103, 232, 249, 0.08);
        border-color: rgba(103, 232, 249, 0.25);
    }

    .theoretical {
        color: #B9A1FF;
        background: rgba(185, 161, 255, 0.08);
        border-color: rgba(185, 161, 255, 0.25);
    }

    .under-investigation {
        color: #F1C779;
        background: rgba(241, 199, 121, 0.08);
        border-color: rgba(241, 199, 121, 0.25);
    }

    .unresolved {
        color: #FF9999;
        background: rgba(255, 153, 153, 0.08);
        border-color: rgba(255, 153, 153, 0.25);
    }

    /* KNOWLEDGE DEPTH */

    .depth {
        color: #AAB3C5;
        background: rgba(170, 179, 197, 0.08);
        border-color: rgba(170, 179, 197, 0.20);
    }

    </style>
    """, unsafe_allow_html=True)


# ============================================================
# LABEL RENDERER
# ============================================================

def render_knowledge_label(label, category):

    allowed_categories = {
        "systems",
        "target",
        "transformation",
        "definition",
        "explanation",
        "equation",
        "derivation",
        "evidence",
        "application",
        "example",
        "research",
        "visual",
        "callout",
        "established",
        "experimentally-supported",
        "theoretical",
        "under-investigation",
        "unresolved",
        "depth"
    }

    if category not in allowed_categories:
        raise ValueError("Unknown IONEX label category")

    safe_label = escape(str(label))

    st.markdown(
        f'<span class="ionex-label {category}">'
        f'{safe_label}</span>',
        unsafe_allow_html=True
    )


# ============================================================
# TOPIC SEARCH
# ============================================================

def render_knowledge_search():

    st.markdown(
        '<div class="knowledge-title">IONEX Knowledge</div>',
        unsafe_allow_html=True
    )

    st.markdown(
        '<div class="knowledge-intro">'
        'Understand beyond the surface. '
        'Connect ideas. Explore knowledge.'
        '</div>',
        unsafe_allow_html=True
    )

    query = st.text_input(
        "Search",
        placeholder="Search any topic...",
        label_visibility="collapsed",
        key="knowledge_search_input"
    )

    # Clickable text instead of a button

    st.markdown("""
    <style>

    .search-action {
        display: inline-block;
        color: #B9A1FF;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        text-decoration: none;
        padding: 7px 0;
    }

    .search-action:hover {
        color: #67E8F9;
    }

    </style>

    """, unsafe_allow_html=True)

    return query


# ============================================================
# TEXT FEATURES UI
# ============================================================

def render_text_toolbar():

    components.html("""
    <!DOCTYPE html>
    <html>
    <head>

    <meta name="viewport" content="width=device-width, initial-scale=1">

    <style>

    * {
        box-sizing: border-box;
    }

    body {
        margin: 0;
        padding: 20px;
        background: #070910;
        font-family: Arial, sans-serif;
    }

    /* Floating toolbar */

    .ionex-selection-toolbar {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;

        width: fit-content;
        max-width: 100%;
        margin: 30px auto;

        padding: 7px;

        background: rgba(17, 20, 34, 0.97);
        border: 1px solid rgba(151, 151, 190, 0.17);
        border-radius: 13px;

        box-shadow:
            0 8px 30px rgba(0, 0, 0, 0.35),
            inset 0 1px 0 rgba(255,255,255,0.035);
    }

    /* Clickable text options */

    .ionex-tool {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 7px;

        padding: 9px 11px;

        border: none;
        border-radius: 8px;
        background: transparent;

        color: #D5D9E7;
        font-size: 12px;
        font-weight: 500;
        white-space: nowrap;

        cursor: pointer;
        transition: all 0.2s ease;
    }

    .ionex-tool:hover {
        background: rgba(255,255,255,0.055);
        color: #FFFFFF;
    }

    .ionex-tool:active {
        transform: scale(0.96);
    }

    /* Custom icon styling */

    .ionex-icon {
        width: 17px;
        height: 17px;
        flex-shrink: 0;
        overflow: visible;
        transition: filter 0.2s ease;
    }

    .ionex-tool:hover .ionex-icon {
        filter: brightness(1.2);
    }

    /* Individual icon colors and glow */

    .search-icon {
        color: #67E8F9;
        filter: drop-shadow(0 0 4px rgba(103,232,249,0.55));
    }

    .translate-icon {
        color: #B9A1FF;
        filter: drop-shadow(0 0 4px rgba(185,161,255,0.55));
    }

    .highlight-icon {
        color: #FBBF24;
        filter: drop-shadow(0 0 4px rgba(251,191,36,0.55));
    }

    .read-icon {
        color: #4ADE80;
        filter: drop-shadow(0 0 4px rgba(74,222,128,0.5));
    }

    .pronounce-icon {
        color: #FB91C8;
        filter: drop-shadow(0 0 4px rgba(251,145,200,0.55));
    }

    .copy-icon {
        color: #7FA7FF;
        filter: drop-shadow(0 0 4px rgba(127,167,255,0.55));
    }

    /* Mobile responsiveness */

    @media (max-width: 560px) {

        .ionex-selection-toolbar {
            gap: 1px;
            padding: 5px;
        }

        .ionex-tool {
            flex-direction: column;
            gap: 4px;
            padding: 7px 5px;
            font-size: 9px;
        }

        .ionex-icon {
            width: 18px;
            height: 18px;
        }
    }

    </style>
    </head>

    <body>

    <div class="ionex-selection-toolbar">

        <!-- Google Search -->

        <button class="ionex-tool" type="button">
            <svg class="ionex-icon search-icon"
                 viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8"
                 stroke-linecap="round">
                <circle cx="10.8" cy="10.8" r="6.8"/>
                <path d="m16 16 5 5"/>
            </svg>
            <span>Google Search</span>
        </button>

        <!-- Translate -->

        <button class="ionex-tool" type="button">
            <svg class="ionex-icon translate-icon"
                 viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.7"
                 stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="M4 5h12M10 3v2"/>
                <path d="M7 5c0 5 4 9 8 10"/>
                <path d="M14 5c0 5-4 9-8 10"/>
                <path d="m14 20 4-9 4 9"/>
                <path d="M15.5 17h5"/>
            </svg>
            <span>Translate</span>
        </button>

        <!-- Highlight -->

        <button class="ionex-tool" type="button">
            <svg class="ionex-icon highlight-icon"
                 viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8"
                 stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="m14 4 6 6-9 9-6-6z"/>
                <path d="m5 13-2 7 7-2"/>
                <path d="M3 22h18"/>
            </svg>
            <span>Highlight</span>
        </button>

        <!-- Read Aloud -->

        <button class="ionex-tool" type="button">
            <svg class="ionex-icon read-icon"
                 viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8"
                 stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="M4 10v4h4l5 4V6l-5 4z"/>
                <path d="M17 9a5 5 0 0 1 0 6"/>
                <path d="M19.5 6a9 9 0 0 1 0 12"/>
            </svg>
            <span>Read aloud</span>
        </button>

        <!-- Pronunciation -->

        <button class="ionex-tool" type="button">
            <svg class="ionex-icon pronounce-icon"
                 viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8"
                 stroke-linecap="round"
                 stroke-linejoin="round">
                <rect x="8" y="3" width="8" height="12" rx="4"/>
                <path d="M5 11a7 7 0 0 0 14 0"/>
                <path d="M12 18v3M9 21h6"/>
            </svg>
            <span>Pronunciation</span>
        </button>

        <!-- Copy -->

        <button class="ionex-tool" type="button">
            <svg class="ionex-icon copy-icon"
                 viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8"
                 stroke-linecap="round"
                 stroke-linejoin="round">
                <rect x="8" y="8" width="12" height="13" rx="2"/>
                <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3"/>
            </svg>
            <span>Copy</span>
        </button>

    </div>

    </body>
    </html>
    """, height=115, scrolling=False)#
#=================================================================================
#                       Functiionality 
#=================================================================================

class KnowledgeAcquisitionError(Exception):
    def __init__(
        self,
        message,
        status_code,
        source,
        retryable,
    ):
        self.message=message,
        self.status_code=status_code,
        self.source=source,
        self.retryable=retryable,
        
        super().__init__(message)

    def __str__(self):
        details=(self.message)

        if self.source is not None:
            details.append(f"Source:{self.source}")

        if self.status_code is not None:
            details.append("HTTP Status:{self.status_code}")
        
        if self.retryable is not None:
            details.append("Retyable:Yes")

            return "|".join(details)

class __init__(
    self,
    timeout=30,
    max_retries=3,
    max_retry_delay=30,
    ):

    if not isinstance(timeout,(int,float)or timeout <= 0 ):
        raise ValueError("Timeout must be positive.")

    if not isinstance(max_retries,int or max_retries <= 0 ):
        raise ValueError("Max Retries must be positive.")

    if not isinstance(max_retry_delay,(int,float) or max_retry_delay <= 0):
        raise ValueError("Max retry delay must be positive.")

    self.timeout=timeout
    self.max_response_bytes=max_response_bytes
    self.max_retries=max_retries
    self.max_retry_delay=max_retry_delay

    def get(
        self,
        url,
        accept="application/json",
        source=None,
    ):
        if not isinstance(url,str)or not url.startswith("https://"):
            raise ValueError("Only HTTPS URLs are allowed.")

        if not isinstance(accept,str) or not accept.strip():
            raise ValueError("Accept Header cannot be empty.")
            
            request=Request(
                url,
                headers={
                    "user_agent":"IONEX-KnowledgeEngine/1.0",
                    "Accept":accept
            },
            method="GET"
            )
            try:
                with urlopen(
                    url,
                    timeout=self.timeout,
                    )as response:
                        return response.read()

            except HTTPError as error:
               retryable = error.code in{
                429,500,502,503,504
               }

               if not retryable or attempt==self.max_retries:
                status_code=error_code
                status_code=error.close()

                raise KnowledgeAcquisitionError(
                    "External API reqquest failed.",
                    source=source,
                    status_code=status_code,)from error

                retry_after=(
                    error.headers or{}).get(
                        "Retry after")
                
                delay=self._get_retry_delay(
                    attempt,
                    retry_after,
                )
                status_code=error_code.close()

                time.sleep(delay)

    def get_json(
        self,
        url,
        source=None,
    ):
        try:
            return json.loads(data.encode("utf-8"))

        except (UnicodeDecodeError,JSONDError)as error:
            raise KnowledgeAcquisitionError(
                "External API returned invalid JSON",source=source
            )from error

    def get_text(
        self,
        url,
        accept="text/plain",
        source=None
    ):
        data=self.get(
            url,
            accept=accept,
            source=source,
        )
        try:
            return data.encode("utf-8")

        except UnicodeDecodeError as error :
            raise KnowledgeAcquisitionError(
                "External API returned invalid,text encoding",source=source
                )from error

#=================================================================================
# KNOWLEDGE ACQUISITION
#=================================================================================

from dataclasses import dataclass, field
from datetime import datetime
from typing import Any, Dict, List, Optional


# 1. KNOWLEDGE SOURCE

@dataclass
class KnowledgeSource:
    source_id: str
    name: str
    base_url: str
    source_type: str

    api_endpoint: Optional[str] = None
    authentication_type: str = "none"
    credential_reference: Optional[str] = None

    supported_formats: List[str] = field(default_factory=list)
    access_policy: Optional[str] = None

    is_active: bool = True
    metadata: Dict[str, Any] = field(default_factory=dict)


# 2. KNOWLEDGE CONTENT METADATA

@dataclass
class KnowledgeContentMetadata:
    author: Optional[str] = None
    publication_date: Optional[datetime] = None
    revision_id: Optional[str] = None

    license: Optional[str] = None
    language: Optional[str] = None

    categories: List[str] = field(default_factory=list)
    keywords: List[str] = field(default_factory=list)
    references: List[str] = field(default_factory=list)

    metadata: Dict[str, Any] = field(default_factory=dict)

#Acquired knowledge policy
  ALLOWED_RAW_DATA=False

# 3. ACQUIRED KNOWLEDGE
@dataclass
class AcquiredKnowledge:
    source_name: str
    source_id: str
    title: str
    content: Optional[str]
    content_type: str
    source_url: str
    document_id: str = field(
    default_factory=lambda: str(uuid4())
    )
    acquired_at: datetime

    metadata: KnowledgeContentMetadata = field(
        default_factory=KnowledgeContentMetadata
    )
    checksum: Optional[str] = None
    raw_storage_key: Optional[str] = None

# 4. KNOWLEDGE DOCUMENT

@dataclass
class AcquiredKnowledgeDocument:
    document_id: str
    source_id: str
    external_id: str

    title: str
    content_type: str
    source_url: str

    language: Optional[str] = None
    acquired_at: Optional[datetime] = None
    checksum: Optional[str] = None

    metadata: Dict[str, Any] = field(default_factory=dict)


# 5. KNOWLEDGE ACQUISITION JOB

@dataclass
class KnowledgeAcquisitionJob:
    job_id: str
    source_id: str

    started_at: datetime
    query: Optional[str] = None

    status: str = "running"
    documents_requested: int = 0
    documents_processed: int = 0

    metadata: Dict[str, Any] = field(default_factory=dict)


# 6. KNOWLEDGE ACQUISITION RESULT

@dataclass
class KnowledgeAcquisitionResult:
    job_id: str
    source_id: str

    success: bool
    started_at: datetime
    completed_at: datetime

    documents_acquired: int = 0
    documents_failed: int = 0

    errors: List[str] = field(default_factory=list)
    metadata: Dict[str, Any] = field(default_factory=dict)
    documents: List[AcquiredKnowledge] = field(default_factory=list)

class KnowledgeSourceRegistry:
    def __init__(self):
        self._sources:Dict[str,KnowledgeSource]={}

        def register(self, sources: KnowledgeSource):
            if source.source_id in self._sources:
                raise ValueError(
                    f"Knwoledge source already registered.{source.source_id}"
                    )
                    
        self._sources[source.source_id] = source

    def get(self,source_id:str)->KnowledgeSource:
        source=self.sources.get(source_id)

        if source is None:
            raise KeyError(
                f"Knowledge source not found:{source_id}"
                )

            return source

    def get_all(self)->List[KnowledgeSource]:
        return list(self._sources.values())

    def activate(Self,source_id:str):
        source=self.get(source_id)
        source.is_active=True

    def deactivate(self,source_id:str):
        source=self.get(source_id)
        source.is_active=False

    logger=logging.getLogger(__name__)

class KnowledgeAcquisitionManager:
    def __init__(self,registry,connector):
        self.registry=registry
        self.connector=connector

    def acquire(self,query:str):
        if not isinstance(query,str) or not query.strip():
            raise ValueError(
                "The text must be precisely spaced non-empty string."
                )
            documents=[]
            results=[]

            active_sources=self.registry.get_active()

            if not active_sources:
                raise KnowledgeAcquisitionError(
                message="No active knowledge source available",
                source=None,
                retryable=False,
                )

            for knowledge_source in active_sources:
                started_at=datetime.now(timezone.utc)

                job=KnowledgeAcquisitionJob(
                    job_id=str(uuid.4()),
                    source_id=knowledge_source.source_id,
                    query=query,
                    started_at=started_at,
                    status="running",
                )
                try:
                    acquire_documents=self.connector.get(
                        knowledge_source=knowledge_source,
                        query=query,
                    )
                    if not isinstance(acquire_documents,list):
                        raise KnowledgeAcquisitionError(
                            message="Connector returned invalid knowledge source result.",
                            source=source,
                            retryable=False,
                        )

                    if not all (
                        isinstance(document,AcquisitionKnowledge
                        ) for document in knowledge_acquisition):
                        raise KnowledgeAcquisitionError(
                            message="Connector returned invalid knowledge documents",
                            source=knowledge_source.name,
                            retryable=False,
                        )
                        documents.extend(acquired_documents)
                        job.documents_processed=len(acquired_documents)
                        job_status="completed"
                        result=KnowledgeAcquisitionResult(
                            job_id=job_id,
                            source_id=knowledge_source.source_id,
                            started_at=started_at,
                            completed_at=datetime.now(timezone.utc)
                            success=True,
                            documents=acquired_documents,
                            documents_acquired=len(acquired_documents)
                        )
                        results.append(result)

                        except Exception as error:
                            job_status="failed"

                            logger.exception(
                                f"Knowledge acquisition failed for the provider:%s",
                                knowledge_source.name
                            )
                            result=KnowledgeAcquisitionResult(
                                job_id=job_id,
                                source_id=knowledge_source.source_id,
                                success=False,
                                started_at=started_at,
                                completed_at=datetime.now(timezone.utc)
                                errors=[str(error)]
                            )
                            results.append(result) 
    return documents,result

class KnowledgeEvidenceType(str, Enum):
    PRIMARY = "primary"
    SECONDARY = "secondary"
    EXPERIMENTAL = "experimental"
    THEORETICAL = "theoretical"
    OBSERVATIONAL = "observational"
    REVIEW = "review"
    UNKNOWN = "unknown"


class KnowledgeConflictStatus(str, Enum):
    UNRESOLVED = "unresolved"
    UNDER_REVIEW = "under_review"
    PARTIALLY_RESOLVED = "partially_resolved"
    RESOLVED = "resolved"


class KnowledgeRelationshipType(str, Enum):
    DEPENDS_ON = "depends_on"
    RELATED_TO = "related_to"
    CONTRASTS_WITH = "contrasts_with"
    CAUSES = "causes"
    DERIVED_FROM = "derived_from"
    PART_OF = "part_of"
    APPLIED_TO = "applied_to"


class KnowledgeRightsStatus(str, Enum):
    PERMITTED = "permitted"
    RESTRICTED = "restricted"
    ATTRIBUTION_REQUIRED = "attribution_required"
    REVIEW_REQUIRED = "review_required"
    UNKNOWN = "unknown"


class KnowledgeWarningSeverity(str, Enum):
    INFO = "info"
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class KnowledgeDesignStage(str, Enum):
    ANALYSIS = "analysis"
    FILTERING = "filtering"
    SYNTHESIS = "synthesis"
    STRUCTURING = "structuring"
    VALIDATION = "validation"
    COMPLETED = "completed"
    FAILED = "failed"

@dataclass(frozen=True, slots=True)
class KnowledgeAnalysis:
    topic: str

    relevant_source_ids: tuple[str, ...] = ()
    irrelevant_source_ids: tuple[str, ...] = ()

    key_concepts: tuple[str, ...] = ()
    keywords: tuple[str, ...] = ()

    duplicate_content_groups: tuple[tuple[str, ...], ...] = ()

    analysis_summary: Optional[str] = None

@dataclass(frozen=True, slots=True)
class KnowledgeRelevanceScore:
    source_id: str
    source_url: str

    score: float
    matched_concepts: tuple[str, ...] = ()

    explanation: Optional[str] = None  

@dataclass(frozen=True, slots=True)
class KnowledgeQualityAssessment:
    source_id: str
    source_url: str

    overall_score: float

    accuracy_score: Optional[float] = None
    completeness_score: Optional[float] = None
    clarity_score: Optional[float] = None
    credibility_score: Optional[float] = None

    limitations: tuple[str, ...] = ()
    assessment_notes: Optional[str] = None

@dataclass(frozen=True, slots=True)
class KnowledgeEvidence:
    evidence_id: str

    claim: str
    source_ids: tuple[str, ...]

    evidence_type: KnowledgeEvidenceType
    knowledge_status: KnowledgeStatus

    confidence: Optional[float] = None
    explanation: Optional[str] = None

@dataclass(frozen=True, slots=True)
class KnowledgeConflict:
    conflict_id: str

    topic: str
    conflicting_claims: tuple[str, ...]
    source_ids: tuple[str, ...]

    resolution_status: KnowledgeConflictStatus = (
        KnowledgeConflictStatus.UNRESOLVED
    )

    explanation: Optional[str] = None

@dataclass(frozen=True, slots=True)
class KnowledgeRankingResult:
    source_id: str
    source_url: str
    document_title: str
    relevance_score: float
    quality_score: float
    final_score: float
    rank: int

@dataclass(frozen=True, slots=True)
class KnowledgeCitationCheck:
    source_id: str

    citation_valid: bool
    source_accessible: Optional[bool] = None

    claim_supported: Optional[bool] = None

    verification_notes: Optional[str] = None


@dataclass(frozen=True, slots=True)
class KnowledgeSynthesis:
    topic: str
    introduction: str
    synthesized_content: str

    evidence: tuple[KnowledgeEvidence, ...] = ()
    conflicts: tuple[KnowledgeConflict, ...] = ()

    source_ids: tuple[str, ...] = ()

@dataclass(frozen=True, slots=True)
class KnowledgeConceptRelationship:
    concept_a: str
    concept_b: str

    relationship_type: KnowledgeRelationshipType

    explanation: Optional[str] = None
    source_ids: tuple[str, ...] = ()

@dataclass(frozen=True, slots=True)
class KnowledgeLearningObjective:
    objective_id: str

    description: str
    expected_outcome: str

    related_concepts: tuple[str, ...] = ()

@dataclass(frozen=True, slots=True)
class KnowledgeSectionPlan:
    section_id: str

    title: str
    purpose: str

    order: int

    learning_objective_ids: tuple[str, ...] = ()
    required_content_types: tuple[ContentType, ...] = ()
    source_ids: tuple[str, ...] = ()

@dataclass(frozen=True, slots=True)
class KnowledgeStructurePlan:
    topic: str

    introduction_plan: str

    section_plans: tuple[KnowledgeSectionPlan, ...]

    learning_objectives: tuple[KnowledgeLearningObjective, ...] = ()

    related_concepts: tuple[str, ...] = ()

@dataclass(frozen=True, slots=True)
class ExtractedKnowledgeTopic:
    name: str
    description: str
    confidence: float
    parent_topic: Optional[str] = None


@dataclass(frozen=True, slots=True)
class ExtractedKnowledgeConcept:
    name: str
    definition: str
    context: str
    confidence: float


@dataclass(frozen=True, slots=True)
class ExtractedKnowledgeClaim:
    claim: str
    supporting_passage: Optional[str] = None
    confidence: float = 0.0


@dataclass(frozen=True, slots=True)
class ExtractedConceptRelationship:
    source_concept: str
    target_concept: str
    relationship: str
    explanation: str

@dataclass(frozen=True, slots=True)
class KnowledgeContentAnalysis:
    document_id: str
    source_id: str
    source_title: str
    source_url: str

    primary_topic: ExtractedKnowledgeTopic

    subtopics: tuple[ExtractedKnowledgeTopic, ...] = ()
    concepts: tuple[ExtractedKnowledgeConcept, ...] = ()
    claims: tuple[ExtractedKnowledgeClaim, ...] = ()

    relationships: tuple[KnowledgeConceptRelationship, ...] = ()

    limitations: tuple[str, ...] = ()

@dataclass(frozen=True, slots=True)
class KnowledgeRightsAssessment:
    source_id: str

    rights_status: KnowledgeRightsStatus

    license: Optional[str] = None
    attribution_required: bool = True

    commercial_use_allowed: Optional[bool] = None
    redistribution_allowed: Optional[bool] = None

    restrictions: tuple[str, ...] = ()
    assessment_notes: Optional[str] = None

@dataclass(frozen=True, slots=True)
class KnowledgeDesignWarning:
    warning_id: str

    message: str
    severity: KnowledgeWarningSeverity

    related_source_ids: tuple[str, ...] = ()
    related_section_ids: tuple[str, ...] = ()

    recommendation: Optional[str] = None

@dataclass(frozen=True, slots=True)
class KnowledgeValidationResult:
    is_valid: bool

    errors: tuple[str, ...] = ()
    warnings: tuple[KnowledgeDesignWarning, ...] = ()

    checks_passed: int = 0
    checks_failed: int = 0

@dataclass(frozen=True, slots=True)
class KnowledgeDesignConfig:
    minimum_relevance_score: float = 0.60

    minimum_quality_score: float = 0.60

    preserve_source_attribution: bool = True

    detect_duplicates: bool = True

    detect_conflicts: bool = True

    require_citation_verification: bool = True

    default_language: str = "en"

    maximum_sources: int = 100

@dataclass
class KnowledgeDesignJob:
    job_id: str

    topic: str

    started_at: datetime

    stage: KnowledgeDesignStage = KnowledgeDesignStage.ANALYSIS

    sources_requested: int = 0
    sources_processed: int = 0

    status: str = "running"

    completed_at: Optional[datetime] = None

    metadata: dict = field(default_factory=dict)

@dataclass(frozen=True, slots=True)
class KnowledgeDesignResult:
    success: bool

    document: Optional[KnowledgeDocument] = None

    sources_processed: int = 0

    evidence_count: int = 0
    conflict_count: int = 0

    warnings: tuple[KnowledgeDesignWarning, ...] = ()
    errors: tuple[str, ...] = ()

    validation: Optional[KnowledgeValidationResult] = None

    completed_at: Optional[datetime] = None

class ReaderActionType(str, Enum):
    SELECT = "select"
    HIGHLIGHT = "highlight"
    TRANSLATE = "translate"
    READ_ALOUD = "read_aloud"
    PRONUNCIATION = "pronunciation"
    COPY = "copy"
    SEARCH = "search"
    AI_ASSIST = "ai_assist"


class HighlightColor(str, Enum):
    YELLOW = "yellow"
    BLUE = "blue"
    GREEN = "green"
    PURPLE = "purple"
    PINK = "pink"


class ReadingStatus(str, Enum):
    NOT_STARTED = "not_started"
    IN_PROGRESS = "in_progress"
    PAUSED = "paused"
    COMPLETED = "completed"


class SpeechStatus(str, Enum):
    IDLE = "idle"
    LOADING = "loading"
    PLAYING = "playing"
    PAUSED = "paused"
    COMPLETED = "completed"
    FAILED = "failed"


class TranslationStatus(str, Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"

@dataclass(frozen=True, slots=True)
class ReaderTextSelection:
    selection_id: str
    document_id: str
    section_id: str
    block_id: str
    selected_text: str
    start_offset: int
    end_offset: int
    selected_at: datetime
    language: str = "en"


@dataclass(frozen=True, slots=True)
class ReaderHighlight:
    highlight_id: str
    document_id: str
    section_id: str
    block_id: str
    selected_text: str
    start_offset: int
    end_offset: int
    color: HighlightColor
    created_at: datetime
    note: Optional[str] = None

@dataclass(frozen=True, slots=True)
class ReaderTranslation:
    translation_id: str
    original_text: str
    translated_text: Optional[str]
    source_language: str
    target_language: str
    status: TranslationStatus
    created_at: datetime
    provider: Optional[str] = None
    error_message: Optional[str] = None

@dataclass(frozen=True, slots=True)
class ReaderSpeechSettings:
    language: str = "en"
    voice_id: Optional[str] = None
    speed: float = 1.0
    pitch: float = 1.0
    volume: float = 1.0
    auto_highlight: bool = True

@dataclass
class ReaderSpeechSession:
    session_id: str
    document_id: str
    section_id: str
    block_id: str
    status: SpeechStatus = SpeechStatus.IDLE
    current_position: int = 0
    duration_seconds: float = 0.0
    started_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    error_message: Optional[str] = None

@dataclass(frozen=True, slots=True)
class ReaderPronunciation:
    pronunciation_id: str
    word: str
    language: str
    phonetic_transcription: Optional[str] = None
    pronunciation_guide: Optional[str] = None
    audio_reference: Optional[str] = None
    example_sentence: Optional[str] = None
    created_at: Optional[datetime] = None

@dataclass(frozen=True, slots=True)
class ReaderSearchRequest:
    search_id: str
    query: str
    document_id: Optional[str] = None
    selected_text: Optional[str] = None
    language: str = "en"
    created_at: Optional[datetime] = None


@dataclass(frozen=True, slots=True)
class ReaderSearchResult:
    search_id: str
    title: str
    snippet: str
    url: str
    source_name: Optional[str] = None
    relevance_score: Optional[float] = None

@dataclass(frozen=True, slots=True)
class ReaderAssistantRequest:
    request_id: str
    document_id: str
    question: str
    selected_text: Optional[str] = None
    section_id: Optional[str] = None
    block_id: Optional[str] = None
    conversation_id: Optional[str] = None
    created_at: Optional[datetime] = None


@dataclass(frozen=True, slots=True)
class ReaderAssistantResponse:
    request_id: str
    answer: str
    source_ids: tuple[str, ...] = ()
    related_topics: tuple[str, ...] = ()
    generated_at: Optional[datetime] = None

@dataclass
class ReaderProgress:
    user_id: str
    document_id: str
    status: ReadingStatus = ReadingStatus.NOT_STARTED
    current_section_id: Optional[str] = None
    current_block_id: Optional[str] = None
    current_position: int = 0
    completed_section_ids: tuple[str, ...] = ()
    started_at: Optional[datetime] = None
    last_read_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

class ReaderContextMode(str, Enum):
    SELECTION_ONLY = "selection_only"
    DOCUMENT_AWARE = "document_aware"
    FULL_DOCUMENT = "full_document"

#==================================================================================
#  KNOWLEDGE DESIGNER SYSTEM
#==================================================================================

class KnowledgeDesignEngine:
    def __init__(self):
        self.config=KnowledgeDesignConfig()
        self.logger=logging.getLogger(f"{__name__}.KnowledgeDesignEngine")

    def _validate_inputs(self, topic, acquired_documents):

        # Validate topic
        if not isinstance(topic, str) or not topic.strip():
            raise ValueError(
                "Topic must be a non-empty string."
            )

        topic = topic.strip()

        # Validate document collection
        if not isinstance(acquired_documents, list):
            raise TypeError(
                "Acquired documents must be provided as a list."
            )

        if not acquired_documents:
            raise ValueError(
                "At least one acquired document is required."
            )

        # Enforce configured source limit
        if len(acquired_documents) > self.config.maximum_sources:
            raise ValueError(
                "The number of acquired documents exceeds "
                "the configured maximum."
            )

        # Validate individual documents
        for index, document in enumerate(acquired_documents):

            if not isinstance(document, AcquiredKnowledge):
                raise TypeError(
                    f"Invalid acquired document at index {index}."
                )

            if not document.source_id or not document.source_id.strip():
                raise ValueError(
                    f"Document at index {index} has no source ID."
                )

            if not document.title or not document.title.strip():
                raise ValueError(
                    f"Document at index {index} has no title."
                )

            if not document.source_url or not document.source_url.strip():
                raise ValueError(
                    f"Document at index {index} has no source URL."
                )

            if not isinstance(document.content, str) or not document.content.strip():
                raise ValueError(
                    f"Document at index {index} has no usable content."
                )
                self.logger.info(
                    "Validated %s acquired documents,for topic %s",
                    len(acquired_documents),
                    topic,
                )
                return topic,acquired_documents
    def _analyse_ddocuments(self,topic,acquired_documents):
        topic,acquired_documents=self._validate_inputs(
            topic,
            acquired_documents,
        )
        stopwords = frozenset({

    # Articles
    "a", "an", "the",

    # Common conjunctions
    "and", "or", "but", "nor", "yet",

    # Common prepositions
    "about", "above", "across", "after",
    "against", "along", "among", "around",
    "as", "at", "before", "behind", "below",
    "beneath", "beside", "between", "beyond",
    "by", "despite", "down", "during",
    "for", "from", "in", "inside", "into",
    "near", "of", "off", "on", "onto",
    "out", "outside", "over", "per",
    "through", "throughout", "to", "toward",
    "under", "underneath", "until", "up",
    "upon", "via", "within",

    # Common auxiliary and linking verbs
    "am", "are", "be", "been", "being",
    "is", "was", "were", "do", "does", "did",
    "has", "have", "had",

    # Pronouns and possessives
    "i", "me", "my", "mine", "myself",
    "we", "us", "our", "ours", "ourselves",
    "you", "your", "yours", "yourself",
    "he", "him", "his", "himself",
    "she", "her", "hers", "herself",
    "it", "its", "itself",
    "they", "them", "their", "theirs",
    "themselves",

    # Demonstratives
    "this", "that", "these", "those",

    # Relative pronouns
    "who", "whom", "whose", "which",

    # Common interrogative words
    "what", "where", "when", "who", "whom",
    "whose", "which"
})

@dataclass(frozen=True, slots=True)
class KnowledgeSemanticMatch:
    document_title: str
    source_url: str
    similarity_score: float
    is_relevant: bool

    def tokenize(text):
        if not isinstance(text,str):
            raise TypeError("Text must be in string .")

            tokens=set()

            for raw_word in text.split():
                word=raw_word.strip(
                    ".,?/%|{}[]()!"'`"
                ).casefold()

                if word and word not in stopwords:
                    tokens.add(word)

                return tokens

class KnowledgeSemanticAnalyser:
    def __init__(
        self,
        embedding_provider,
        minimum_relevance_score=0.60
    ):
        self.embedding_provider=embedding_provider
        self.minimum_relevance_score=minimum_relevance_score

 @staticmethod
 def _cosine_similarity(vector_a,vector_b):
    sum(a*b for a,b in zip(vector_a,vector_b))

    magnitude_a=math.sqrt(
        sum(a*a for a in vector_a)
    )
    magnitude_b=math.sqrt(
        sum(b*b for b in vector_b)
    )
    if magnitude_a == 0 or magnitude_b == 0:
        raise ValueError("Embedding vectors cannot be 0 vectors.")

def analyse(self,toic,acquired_documents):
    
    if not isinstance(topic,str)or not topic.strip():
        raise ValueError("Topic must be a non-emppty string.")

    if not acqiuuired_documents:
        raise ValueError("At least one acquired document must be present.")

    if not isinstance(acquired_documents,list):
        raise TypeError("Acquired documents  must be in a list.")

    text=[topic.strip()]

    for document in acquired_documents:
        if not isinstance(documents,AcquiredKnowledge):
            raise TypeError("Invalid acquired knowledge document.")

        if not isinstance(document.content,str)  or not document.content.strip():
            raise ValueError("Document contet must be a non-empty string.")

        texts.append(document.content)

        embedding=self.embedding_provider.embed(texts)

        if not isinstance(embedding,list):
            raise TypeError("Embedding returned asn invalid document result",
            "must be a list.")

        if len(embeddings)!=len(texts):
            raise ValueError("Embedding count must match the count of the text.")

        topic_embedding=embedding[0]
        matches=[]

        for document,document_embedding in zip(
            acquired_documents,
            embedding[1:]
        )
        similarity = self._cosine_similarity(
            topic_embedding,
            document_embedding
        )

        matches.append(
            KnowledgeSemanticMatch(
                source_url=document.source_url,
                document_title=document_title,
                similarity_score=similarity,
                is_relevant=(
                    similarity>=minimum_relevance_score
                )
            )
        )
        def get_similarity(match):
            return match.similarity_score

        matches.sort(key=get_score,reverse=True)
        return tuple(matches)

#==================================================================================
#                RANKING SYSTEM
#==================================================================================
@dataclass(frozen=True, slots=True)
class KnowledgeRankingConfig:

    # Independent factor weights: 78% minimum, 100% maximum.
    relevance_weight: float = 1.00
    quality_weight: float = 1.00
    evidence_weight: float = 1.00
    credibility_weight: float = 1.00
    learning_value_weight: float = 1.00

    # This is a relevance PERFORMANCE threshold, not a weight.
    minimum_relevance_score: float = 0.60

@dataclass(frozen=True, slots=True)
class KnowledgeRankingResult:

    source_id: str
    source_url: str
    document_title: str

    relevance_score: float
    quality_score: float
    evidence_score: Optional[float]

    final_score: float
    rank: int

    explanation: str
    
def post_init(self):

    weights= (
    self.quality_weight,
    self.evidence_weight,
    self.credibility_weight,
    self.relevance_weight,
    self.learning_value_weight,
)
if any(
    isinstance(w,bool),
    or not isinstance(w,(int,float)),
    or not math.isfinite(w),
    or not 0.78 <= w < 1.00,
    for w  in weights
):
    raise ValueError("Each factor must be between 78 % to 100 %.")

@property
def total_weight(self):
    return sum((
    self.quality_weight,
    self.evidence_weight,
    self.credibility_weight,
    self.relevance_weight,
    self.learning_value_weight,
))

def __init__(self):
    self.evidence_status_weights = {
        KnowledgeStatus.ESTABLISHED: 1.00,
        KnowledgeStatus.EXPERIMENTALLY_SUPPORTED: 0.85,
        KnowledgeStatus.THEORETICAL: 0.70,
        KnowledgeStatus.UNDER_INVESTIGATION: 0.50,
        KnowledgeStatus.UNRESOLVED: 0.25,
    }

@staticmethod
def _validate_score(score,name):
    if (
        isinstance(score,(bool,str),
        or not math.isfinite(score)),
        or not 0 <= score < 1,
    ):
        raise ValueError(f"{name} must be beteween 0 and 1.")
        return float(score)

def calculate_quality(self,assessment,None):
    scores=[]

    for name in (
        "accuracy_score",
        "completeness_score",
        "clarity_score",
    ):
    value=getattr(assessment,name,None)

    if value is None:
        scores.append(
            self._validate_score(value,name)
        )
        if scores:
            return sum(scores)/len(scores)

        return self._validate_score(
            assessment.overall_score,
            "Overall Quantity"
        )
    
def calculate_evidence(
    self,
    source_id:str,
    evidence_items:tuple[KnowledgeEvidence]
    )->Optional[float]:

        if not source_id:
            raise ValueError("Source ID cannot be empty.")

            evidence_score=[]

       for evidence in evidence_items:
        if not isinstance(evidence,KnowledgeEvidence):
            raise TypeError("Evidence must be a KnowledgeEvidence instance.")

            if not source_id in evidence_source_ids:
                continue

            confidence=evidence.confidence

            if confidence is None:
                continue

            if (
                isinstance(confidence,bool)
                or not isinstance(confidence,(int,float))
                or not 0.0 <= confidence < 1
                ):
                    raise ValueError(f"Invalid Evidence{confidence}")
                    
                    evidence_score.append(float(confidence))

                    if confidence is None:
                        return None

                return sum(evidence_score)/len(evidence_score)















