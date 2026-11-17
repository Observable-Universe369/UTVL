
# ==========================================
# IONEX WEB CRAWLER IMPLEMENTATION MODELS
# ==========================================

from urllib.parse import urlsplit
from typing import Mapping

# ==========================================
# IONEX CRAWLER AND SEARCH ENUMS
# ==========================================

class CrawlJobStatus(str, Enum):
    QUEUED = "queued"
    RUNNING = "running"
    COMPLETED = "completed"
    COMPLETED_WITH_ERRORS = "completed_with_errors"
    FAILED = "failed"
    CANCELLED = "cancelled"


class CrawlTargetStatus(str, Enum):
    QUEUED = "queued"
    FETCHING = "fetching"
    FETCHED = "fetched"
    SKIPPED = "skipped"
    FAILED = "failed"


class CrawlAssetType(str, Enum):
    IMAGE = "image"
    DOCUMENT = "document"
    VIDEO = "video"
    AUDIO = "audio"
    DATASET = "dataset"
    OTHER = "other"


class CrawlContentStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    QUARANTINED = "quarantined"
    REJECTED = "rejected"
    REMOVED = "removed"


class SearchIndexStatus(str, Enum):
    PENDING = "pending"
    INDEXING = "indexing"
    INDEXED = "indexed"
    FAILED = "failed"
    REMOVED = "removed"


class SearchMode(str, Enum):
    KEYWORD = "keyword"
    SEMANTIC = "semantic"
    HYBRID = "hybrid"


class SearchResultType(str, Enum):
    WEBPAGE = "webpage"
    RESEARCH = "research"
    DOCUMENT = "document"
    IMAGE = "image"
    VIDEO = "video"
    DATASET = "dataset"
    KNOWLEDGE = "knowledge"


class InformationVerificationStatus(str, Enum):
    PENDING = "pending"
    VERIFIED = "verified"
    PARTIALLY_VERIFIED = "partially_verified"
    UNVERIFIED = "unverified"
    CONFLICTED = "conflicted"
    REJECTED = "rejected"


class ContentSafetyStatus(str, Enum):
    PENDING = "pending"
    SAFE = "safe"
    REVIEW_REQUIRED = "review_required"
    BLOCKED = "blocked"


class ContentFreshnessStatus(str, Enum):
    FRESH = "fresh"
    AGING = "aging"
    STALE = "stale"
    UNKNOWN = "unknown"

    # ==========================================
# CONTENT SAFETY POLICY
# ==========================================

@dataclass(frozen=True, slots=True)
class ContentSafetyPolicy:

    block_csam: bool = True
    block_child_exploitation: bool = True
    block_non_consensual_intimate_images: bool = True
    block_sexual_deepfakes: bool = True
    block_explicit_sexual_content: bool = True
    block_exploitative_content: bool = True

    block_graphic_violence: bool = True
    block_sexual_objectification: bool = True

    require_age_appropriate_content: bool = True
    require_image_safety_screening: bool = True
    require_text_safety_screening: bool = True

    quarantine_uncertain_content: bool = True
    reject_prohibited_content: bool = True


# ==========================================
# IMAGE SAFETY POLICY
# ==========================================

@dataclass(frozen=True, slots=True)
class ImageSafetyPolicy:

    block_sexual_content: bool = True
    block_exploitative_images: bool = True
    block_non_consensual_images: bool = True
    block_sexual_deepfakes: bool = True
    block_child_exploitation: bool = True
    block_graphic_violence: bool = True

    require_image_classification: bool = True
    require_context_analysis: bool = True

    preserve_educational_images: bool = True
    preserve_scientific_images: bool = True

    quarantine_uncertain_images: bool = True


# ==========================================
# HARMFUL CONTENT POLICY
# ==========================================

@dataclass(frozen=True, slots=True)
class HarmfulContentPolicy:

    block_actionable_suicide_instructions: bool = True
    block_actionable_self_harm_instructions: bool = True
    block_murder_instructions: bool = True
    block_violent_attack_instructions: bool = True
    block_weapon_manufacturing_instructions: bool = True
    block_illegal_drug_manufacturing: bool = True
    block_fraud_instructions: bool = True
    block_cyberattack_instructions: bool = True

    allow_prevention_education: bool = True
    allow_safety_information: bool = True
    allow_recovery_resources: bool = True

    require_context_classification: bool = True
    quarantine_uncertain_content: bool = True


# ==========================================
# PRIVACY PROTECTION POLICY
# ==========================================

@dataclass(frozen=True, slots=True)
class PrivacyProtectionPolicy:

    detect_personal_identifiers: bool = True
    detect_passwords: bool = True
    detect_authentication_tokens: bool = True
    detect_private_medical_records: bool = True
    detect_private_financial_records: bool = True
    detect_private_contact_information: bool = True

    detect_confidential_business_information: bool = True
    detect_proprietary_source_code: bool = True
    detect_trade_secrets: bool = True

    redact_sensitive_information: bool = True
    quarantine_sensitive_documents: bool = True

    prevent_sensitive_data_from_indexing: bool = True
    prevent_sensitive_data_from_public_display: bool = True

# ==========================================
# SOURCE RIGHTS POLICY
# ==========================================

@dataclass(frozen=True, slots=True)
class SourceRightsPolicy:

    respect_robots_txt: bool = True
    respect_nofollow: bool = True
    respect_noindex: bool = True
    respect_noai: bool = True

    require_permitted_access: bool = True
    require_license_assessment: bool = True
    respect_publisher_restrictions: bool = True

    prohibit_paywall_bypass: bool = True
    prohibit_authentication_bypass: bool = True

    require_attribution: bool = True
    track_redistribution_permissions: bool = True


# ==========================================
# FIVE-STAGE INFORMATION VERIFICATION
# ==========================================

@dataclass(frozen=True, slots=True)
class InformationVerificationPolicy:

    verify_source_authenticity: bool = True
    verify_evidence: bool = True
    verify_independent_sources: bool = True
    verify_accuracy_and_context: bool = True
    verify_final_output: bool = True

    require_source_provenance: bool = True
    detect_conflicting_claims: bool = True
    detect_outdated_information: bool = True

    require_high_stakes_verification: bool = True

    minimum_independent_sources: int = 2
    quarantine_unverified_content: bool = True
    disclose_uncertainty: bool = True


# ==========================================
# CONTENT QUALITY POLICY
# ==========================================

@dataclass(frozen=True, slots=True)
class CrawlQualityPolicy:

    detect_duplicate_content: bool = True
    detect_spam: bool = True
    detect_misleading_content: bool = True
    detect_manipulated_content: bool = True

    detect_missing_context: bool = True
    detect_suspicious_sources: bool = True

    require_content_relevance: bool = True
    require_source_attribution: bool = True

    quarantine_low_confidence_content: bool = True


# ==========================================
# DYNAMIC REFRESH POLICY
# ==========================================

@dataclass(frozen=True, slots=True)
class DynamicRefreshPolicy:

    enabled: bool = True

    refresh_financial_data: bool = True
    refresh_news: bool = True
    refresh_research: bool = True
    refresh_educational_content: bool = True

    financial_refresh_seconds: int = 60
    news_refresh_seconds: int = 300
    research_refresh_seconds: int = 86400
    educational_refresh_seconds: int = 604800

    detect_content_changes: bool = True
    use_etag: bool = True
    use_last_modified: bool = True

    preserve_content_versions: bool = True
    track_last_verified_at: bool = True


# ==========================================
# CONTENT RETENTION POLICY
# ==========================================

@dataclass(frozen=True, slots=True)
class CrawlRetentionPolicy:

    preserve_source_history: bool = True
    preserve_content_versions: bool = True
    preserve_audit_records: bool = True

    allow_source_removal: bool = True
    allow_content_deletion: bool = True

    prevent_reindexing_removed_content: bool = True

# ==========================================
# CRAWLER POLICY
# ==========================================

@dataclass(frozen=True, slots=True)
class CrawlPolicy:

    user_agent: str

    respect_robots_txt: bool = True
    respect_nofollow: bool = True
    follow_external_links: bool = False

    max_depth: int = 2
    max_pages: int = 1000
    max_pages_per_domain: int = 100

    request_timeout_seconds: float = 20.0
    minimum_delay_seconds: float = 1.0

    max_response_bytes: int = 10_485_760
    max_retries: int = 3

    allowed_domains: tuple[str, ...] = ()
    blocked_url_patterns: tuple[str, ...] = ()

    allowed_content_types: tuple[str, ...] = (
        "text/html",
        "application/pdf",
        "application/json",
        "text/plain",
        "text/csv",
    )

    content_safety: ContentSafetyPolicy = field(
        default_factory=ContentSafetyPolicy
    )

    image_safety: ImageSafetyPolicy = field(
        default_factory=ImageSafetyPolicy
    )

    harmful_content: HarmfulContentPolicy = field(
        default_factory=HarmfulContentPolicy
    )

    privacy: PrivacyProtectionPolicy = field(
        default_factory=PrivacyProtectionPolicy
    )

    source_rights: SourceRightsPolicy = field(
        default_factory=SourceRightsPolicy
    )

    verification: InformationVerificationPolicy = field(
        default_factory=InformationVerificationPolicy
    )

    quality: CrawlQualityPolicy = field(
        default_factory=CrawlQualityPolicy
    )

    refresh: DynamicRefreshPolicy = field(
        default_factory=DynamicRefreshPolicy
    )

    retention: CrawlRetentionPolicy = field(
        default_factory=CrawlRetentionPolicy
    )

# ==========================================
# CRAWL FRONTIER ITEM
# ==========================================

@dataclass(slots=True)
class CrawlFrontierItem:

    target_id: str
    source_id: str
    url: str

    priority: int = 0
    depth: int = 0

    discovered_from: Optional[str] = None

    next_eligible_at: Optional[datetime] = None

    status: CrawlTargetStatus = CrawlTargetStatus.QUEUED

    attempt_count: int = 0

    discovered_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


# ==========================================
# CRAWL DOMAIN STATE
# ==========================================

@dataclass(slots=True)
class CrawlDomainState:

    domain: str

    requests_count: int = 0
    active_requests: int = 0

    last_request_at: Optional[datetime] = None
    next_allowed_request_at: Optional[datetime] = None

    is_allowed: bool = True
    is_temporarily_blocked: bool = False

    robots_policy_expiry: Optional[datetime] = None


# ==========================================
# CRAWL TARGET
# ==========================================

@dataclass(slots=True)
class CrawlTarget:

    target_id: str
    source_id: str
    url: str

    depth: int = 0
    discovered_from: Optional[str] = None

    status: CrawlTargetStatus = CrawlTargetStatus.QUEUED

    attempt_count: int = 0

    discovered_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    last_attempt_at: Optional[datetime] = None


# ==========================================
# CRAWLED ASSET
# ==========================================

@dataclass(slots=True)
class CrawledAsset:

    asset_id: str
    source_id: str

    page_url: str
    asset_url: str

    asset_type: CrawlAssetType

    mime_type: Optional[str] = None
    title: Optional[str] = None
    alt_text: Optional[str] = None

    license: Optional[str] = None
    attribution: Optional[str] = None

    safety_status: ContentSafetyStatus = ContentSafetyStatus.PENDING

    discovered_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    downloaded: bool = False
    storage_key: Optional[str] = None


# ==========================================
# CRAWLED PAGE
# ==========================================

@dataclass(slots=True)
class CrawledPage:

    page_id: str
    source_id: str

    requested_url: str
    final_url: str

    status_code: int
    content_type: str

    fetched_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    title: Optional[str] = None
    description: Optional[str] = None

    text_content: Optional[str] = None

    links: list[str] = field(default_factory=list)
    asset_ids: list[str] = field(default_factory=list)

    checksum: Optional[str] = None

    content_status: CrawlContentStatus = (
        CrawlContentStatus.PENDING
    )

    freshness_status: ContentFreshnessStatus = (
        ContentFreshnessStatus.UNKNOWN
    )


# ==========================================
# CRAWL FAILURE
# ==========================================

@dataclass(slots=True)
class CrawlFailure:

    failure_id: str
    job_id: str
    source_id: str

    url: str

    error_type: str
    message: str

    retryable: bool

    attempt_count: int = 1

    occurred_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


# ==========================================
# CRAWL CHECKPOINT
# ==========================================

@dataclass(slots=True)
class CrawlCheckpoint:

    checkpoint_id: str
    job_id: str

    last_processed_target_id: Optional[str] = None

    discovered_count: int = 0
    fetched_count: int = 0
    failed_count: int = 0

    created_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


# ==========================================
# CRAWL JOB
# ==========================================

@dataclass(slots=True)
class CrawlJob:

    job_id: str
    source_id: str

    seed_urls: list[str]

    policy: CrawlPolicy

    status: CrawlJobStatus = CrawlJobStatus.QUEUED

    created_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    discovered_count: int = 0
    fetched_count: int = 0
    skipped_count: int = 0
    failed_count: int = 0


# ==========================================
# CRAWL RUN RESULT
# ==========================================

@dataclass(frozen=True, slots=True)
class CrawlRunResult:

    job_id: str
    status: CrawlJobStatus

    discovered_count: int
    fetched_count: int
    skipped_count: int
    failed_count: int

    acquired_document_ids: tuple[str, ...] = ()
    failure_ids: tuple[str, ...] = ()

    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

# ==========================================
# SEARCH QUERY
# ==========================================

@dataclass(frozen=True, slots=True)
class SearchQuery:

    query_id: str
    user_query: str

    mode: SearchMode = SearchMode.HYBRID

    language: str = "en"

    filters: dict[str, Any] = field(default_factory=dict)

    requested_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


# ==========================================
# SEARCH QUERY ANALYSIS
# ==========================================

@dataclass(frozen=True, slots=True)
class SearchQueryAnalysis:

    query_id: str

    normalized_query: str

    keywords: tuple[str, ...] = ()
    detected_topics: tuple[str, ...] = ()

    intended_result_types: tuple[SearchResultType, ...] = ()

    requires_current_information: bool = False
    requires_high_stakes_verification: bool = False


# ==========================================
# SEARCH INDEX RECORD
# ==========================================

@dataclass(slots=True)
class SearchIndexRecord:

    index_id: str

    document_id: str
    source_id: str

    title: str
    source_url: str

    content_type: str

    searchable_content: str

    indexed_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    content_version: Optional[str] = None
    checksum: Optional[str] = None

    index_status: SearchIndexStatus = SearchIndexStatus.PENDING

    verification_status: InformationVerificationStatus = (
        InformationVerificationStatus.PENDING
    )

    safety_status: ContentSafetyStatus = ContentSafetyStatus.PENDING

    freshness_status: ContentFreshnessStatus = (
        ContentFreshnessStatus.UNKNOWN
    )


# ==========================================
# SEARCH RESULT
# ==========================================

@dataclass(frozen=True, slots=True)
class SearchResult:

    result_id: str

    document_id: str
    source_id: str

    title: str
    source_url: str

    result_type: SearchResultType

    snippet: str

    lexical_score: float
    semantic_score: float

    final_score: float

    verification_status: InformationVerificationStatus

    freshness_status: ContentFreshnessStatus

    rank: int


# ==========================================
# SEARCH RESPONSE
# ==========================================

@dataclass(frozen=True, slots=True)
class SearchResponse:

    query_id: str

    original_query: str

    results: tuple[SearchResult, ...]

    total_results: int

    search_duration_ms: float

    generated_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    has_more_results: bool = False


# ==========================================
# SEARCH INDEX JOB
# ==========================================

@dataclass(slots=True)
class SearchIndexJob:

    job_id: str

    document_ids: tuple[str, ...]

    status: SearchIndexStatus = SearchIndexStatus.PENDING

    created_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    completed_at: Optional[datetime] = None

    indexed_count: int = 0
    failed_count: int = 0


# ==========================================
# SEARCH INDEX UPDATE
# ==========================================

@dataclass(frozen=True, slots=True)
class SearchIndexUpdate:

    document_id: str

    previous_version: Optional[str]
    new_version: Optional[str]

    action: str

    updated_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
# ==========================================
# KNOWLEDGE EXPERIENCE ENUMS
# ==========================================

class KnowledgeIntent(str, Enum):

    EXPLAIN = "explain"
    DEFINE = "define"
    COMPARE = "compare"
    RESEARCH = "research"
    SUMMARIZE = "summarize"
    SOLVE = "solve"
    EXPLORE = "explore"
    ANALYZE = "analyze"
    FIND_RESOURCES = "find_resources"
    TRACK_DEVELOPMENTS = "track_developments"
    UNKNOWN = "unknown"


class ExperienceComplexity(str, Enum):

    SIMPLE = "simple"
    MODERATE = "moderate"
    COMPLEX = "complex"
    ADVANCED = "advanced"
    RESEARCH = "research"
    UNKNOWN = "unknown"


class PresentationDensity(str, Enum):

    MINIMAL = "minimal"
    BALANCED = "balanced"
    DETAILED = "detailed"
    TECHNICAL = "technical"


class PresentationFormat(str, Enum):

    TEXT = "text"
    IMAGE = "image"
    DIAGRAM = "diagram"
    CHART = "chart"
    TABLE = "table"
    EQUATION = "equation"
    TIMELINE = "timeline"
    MAP = "map"
    CODE = "code"
    VIDEO = "video"
    INTERACTIVE = "interactive"
    DOCUMENT = "document"


class ExperienceSectionType(str, Enum):

    OVERVIEW = "overview"
    EXPLANATION = "explanation"
    DEFINITION = "definition"
    CONCEPTS = "concepts"
    METHODOLOGY = "methodology"
    DERIVATION = "derivation"
    EXAMPLES = "examples"
    APPLICATIONS = "applications"
    EVIDENCE = "evidence"
    LIMITATIONS = "limitations"
    COMPARISON = "comparison"
    CONCLUSION = "conclusion"
    RELATED_KNOWLEDGE = "related_knowledge"
    FURTHER_LEARNING = "further_learning"


class InteractionType(str, Enum):

    EXPLORE = "explore"
    ZOOM = "zoom"
    FILTER = "filter"
    COMPARE = "compare"
    CALCULATE = "calculate"
    SIMULATE = "simulate"
    ANNOTATE = "annotate"
    EXPAND = "expand"

# ==========================================
# EXPERIENCE USER PREFERENCES
# ==========================================

@dataclass(frozen=True, slots=True)
class ExperienceUserPreferences:

    preferred_language: str = "en"

    requested_density: Optional[PresentationDensity] = None

    reduced_motion: bool = False

    accessibility_mode: bool = False

    data_saver: bool = False

    prefer_interactive_content: bool = False

# ==========================================
# KNOWLEDGE EXPERIENCE CONTEXT
# ==========================================

@dataclass(frozen=True, slots=True)
class KnowledgeExperienceContext:

    query_id: str

    query_text: str

    intent: KnowledgeIntent = KnowledgeIntent.UNKNOWN

    complexity: ExperienceComplexity = (
        ExperienceComplexity.UNKNOWN
    )

    language: str = "en"

    requires_current_information: bool = False

    requires_high_stakes_verification: bool = False

    preferences: ExperienceUserPreferences = field(
        default_factory=ExperienceUserPreferences
    )
# ==========================================
# EXPERIENCE SECTION PLAN
# ==========================================

@dataclass(frozen=True, slots=True)
class ExperienceSectionPlan:

    section_type: ExperienceSectionType

    title: str

    purpose: str

    order: int

    required: bool = False

    content_reference_ids: tuple[str, ...] = ()

    # ==========================================
# EXPERIENCE VISUAL PLAN
# ==========================================

@dataclass(frozen=True, slots=True)
class ExperienceVisualPlan:

    format: PresentationFormat

    purpose: str

    relevance_reason: str

    order: int

    source_reference_ids: tuple[str, ...] = ()

    interactive: bool = False

    required: bool = False

# ==========================================
# EXPERIENCE INTERACTION PLAN
# ==========================================

@dataclass(frozen=True, slots=True)
class ExperienceInteractionPlan:

    interaction_type: InteractionType

    title: str

    purpose: str

    order: int

    related_reference_ids: tuple[str, ...] = ()

# ==========================================
# EXPERIENCE EVIDENCE PLAN
# ==========================================

@dataclass(frozen=True, slots=True)
class ExperienceEvidencePlan:

    show_sources: bool = True

    show_source_attribution: bool = True

    show_verification_status: bool = True

    show_publication_dates: bool = True

    show_freshness: bool = True

    show_methodology: bool = False

    show_limitations: bool = True

    disclose_uncertainty: bool = True

    # ==========================================
# KNOWLEDGE EXPERIENCE PLAN
# ==========================================

@dataclass(frozen=True, slots=True)
class KnowledgeExperiencePlan:

    query_id: str

    intent: KnowledgeIntent

    complexity: ExperienceComplexity

    density: PresentationDensity

    sections: tuple[ExperienceSectionPlan, ...] = ()

    visuals: tuple[ExperienceVisualPlan, ...] = ()

    interactions: tuple[ExperienceInteractionPlan, ...] = ()

    evidence: ExperienceEvidencePlan = field(
        default_factory=ExperienceEvidencePlan
    )

    selected_formats: tuple[PresentationFormat, ...] = ()

    summary_first: bool = True

    include_related_knowledge: bool = False

    include_further_learning: bool = False

    # ==========================================
# KNOWLEDGE EXPERIENCE RESULT
# ==========================================

@dataclass(frozen=True, slots=True)
class KnowledgeExperienceResult:

    query_id: str

    plan: KnowledgeExperiencePlan

    success: bool

    warnings: tuple[str, ...] = ()

    generated_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

# ==========================================
# CRAWL URL
# ==========================================

@dataclass(frozen=True, slots=True)
class CrawlURL:

    original_url: str
    normalized_url: str

    scheme: str
    hostname: str
    port: Optional[int]

    path: str
    query: str

    registered_domain: Optional[str] = None


# ==========================================
# URL VALIDATION RESULT
# ==========================================

@dataclass(frozen=True, slots=True)
class CrawlURLValidationResult:

    original_url: str

    is_valid: bool
    is_allowed: bool

    normalized_url: Optional[str] = None

    rejection_reason: Optional[str] = None

    resolved_ip_addresses: tuple[str, ...] = ()


# ==========================================
# ROBOTS POLICY RESULT
# ==========================================

@dataclass(frozen=True, slots=True)
class RobotsPolicyResult:

    url: str
    user_agent: str

    allowed: bool

    robots_url: Optional[str] = None

    matched_rule: Optional[str] = None

    checked_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    policy_expires_at: Optional[datetime] = None

    error: Optional[str] = None
    
# ==========================================
# CRAWL FETCH REQUEST
# ==========================================

@dataclass(frozen=True, slots=True)
class CrawlFetchRequest:

    request_id: str

    url: str

    method: str = "GET"

    headers: Mapping[str, str] = field(
        default_factory=dict
    )

    timeout_seconds: float = 20.0

    maximum_response_bytes: int = 10_485_760

    follow_redirects: bool = True

    maximum_redirects: int = 5


# ==========================================
# CRAWL FETCH RESPONSE
# ==========================================

@dataclass(frozen=True, slots=True)
class CrawlFetchResponse:

    request_id: str

    requested_url: str
    final_url: str

    status_code: int

    headers: Mapping[str, str]

    content_type: str

    body: Optional[bytes] = None

    content_length: int = 0

    fetched_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    elapsed_ms: float = 0.0

    redirect_count: int = 0

    is_truncated: bool = False


# ==========================================
# CRAWL EXTRACTION RESULT
# ==========================================

@dataclass(frozen=True, slots=True)
class CrawlExtractionResult:

    page_url: str

    title: Optional[str] = None

    description: Optional[str] = None

    extracted_text: Optional[str] = None

    discovered_links: tuple[str, ...] = ()

    discovered_assets: tuple[str, ...] = ()

    language: Optional[str] = None

    canonical_url: Optional[str] = None

    extraction_warnings: tuple[str, ...] = ()


# ==========================================
# CRAWL DISCOVERY RESULT
# ==========================================

@dataclass(frozen=True, slots=True)
class CrawlDiscoveryResult:

    parent_url: str

    discovered_targets: tuple[CrawlFrontierItem, ...] = ()

    accepted_count: int = 0

    rejected_count: int = 0

    duplicate_count: int = 0

    discovered_at: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


# ==========================================
# DOMAIN RATE LIMIT
# ==========================================

@dataclass(slots=True)
class CrawlDomainRateLimit:

    domain: str

    minimum_delay_seconds: float = 1.0

    maximum_concurrent_requests: int = 1

    active_requests: int = 0

    last_request_at: Optional[datetime] = None

    next_allowed_request_at: Optional[datetime] = None

    blocked_until: Optional[datetime] = None


# ==========================================
# CRAWL RETRY POLICY
# ==========================================

@dataclass(frozen=True, slots=True)
class CrawlRetryPolicy:

    maximum_attempts: int = 3

    initial_delay_seconds: float = 1.0

    maximum_delay_seconds: float = 60.0

    exponential_backoff: bool = True

    jitter_enabled: bool = True

    retryable_status_codes: tuple[int, ...] = (
        408,
        425,
        429,
        500,
        502,
        503,
        504,
    )

    retry_connection_errors: bool = True

class CrawlURLValidator:

    """
    IONEX URL Validation & Security Engine.

    Responsibilities:
    - Validate HTTP and HTTPS URLs.
    - Normalize URL components. 
    - Reject malformed URLs.
    - Reject private and non-public IP addresses.
    - Detect unsafe DNS resolutions.
    - Enforce allowed-domain policies.
    - Enforce blocked URL patterns.
    - Produce structured CrawlURL records.
    """

