
from dataclasses import dataclass, field
from datetime import datetime, timezone
from decimal import Decimal
from enum import Enum
from typing import Optional


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


# ==================================================
# 1. ORGANISATION & ADVERTISER IDENTITY
# ==================================================

class OrganizationType(str, Enum):
    COMPANY = "company"
    UNIVERSITY = "university"
    COLLEGE = "college"
    SCHOOL = "school"
    EDUCATIONAL_INSTITUTE = "educational_institute"
    CAMPUS = "campus"
    BOOTCAMP = "bootcamp"
    TRAINING_PROVIDER = "training_provider"
    ONLINE_EDUCATOR = "online_educator"
    RESEARCH_INSTITUTE = "research_institute"
    NONPROFIT = "nonprofit"
    STARTUP = "startup"
    PROFESSIONAL_ORGANIZATION = "professional_organization"
    OTHER = "other"


class AdvertiserStatus(str, Enum):
    PENDING = "pending"
    ACTIVE = "active"
    SUSPENDED = "suspended"
    RESTRICTED = "restricted"
    CLOSED = "closed"


class VerificationStatus(str, Enum):
    PENDING = "pending"
    UNDER_REVIEW = "under_review"
    VERIFIED = "verified"
    REJECTED = "rejected"
    EXPIRED = "expired"
    REVOKED = "revoked"


@dataclass(frozen=True, slots=True)
class OrganizationProfile:
    organization_id: str
    legal_name: str
    public_name: str
    organization_type: OrganizationType
    website_url: str
    country_code: str
    description: str
    logo_asset_id: Optional[str] = None
    created_at: datetime = field(default_factory=utc_now)


@dataclass(frozen=True, slots=True)
class AdvertiserAccount:
    advertiser_id: str
    organization_id: str
    status: AdvertiserStatus = AdvertiserStatus.PENDING
    account_manager_reference: Optional[str] = None
    created_at: datetime = field(default_factory=utc_now)


@dataclass(frozen=True, slots=True)
class AdvertiserVerification:
    verification_id: str
    advertiser_id: str
    status: VerificationStatus
    verification_method: str
    evidence_reference_ids: tuple[str, ...] = ()
    reviewer_reference: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None


# ==================================================
# 2. ORGANISATION MEMBERS & ACCESS
# ==================================================

class OrganizationRole(str, Enum):
    OWNER = "owner"
    ADMINISTRATOR = "administrator"
    CAMPAIGN_MANAGER = "campaign_manager"
    CONTENT_MANAGER = "content_manager"
    ANALYST = "analyst"
    BILLING_MANAGER = "billing_manager"
    VIEWER = "viewer"


@dataclass(frozen=True, slots=True)
class OrganizationMember:
    member_id: str
    organization_id: str
    user_reference: str
    role: OrganizationRole
    joined_at: datetime = field(default_factory=utc_now)


# ==================================================
# 3. PROMOTED OFFERINGS
# ==================================================

class OfferingType(str, Enum):
    PRODUCT = "product"
    BUSINESS_SERVICE = "business_service"
    UNIVERSITY_PROGRAM = "university_program"
    CAMPUS_PROGRAM = "campus_program"
    ADMISSION = "admission"
    SCHOLARSHIP = "scholarship"
    ONLINE_COURSE = "online_course"
    LIVE_CLASS = "live_class"
    BOOTCAMP = "bootcamp"
    WORKSHOP = "workshop"
    CERTIFICATION = "certification"
    MASTERCLASS = "masterclass"
    RESEARCH_PROGRAM = "research_program"
    RESEARCH_COLLABORATION = "research_collaboration"
    INTERNSHIP = "internship"
    JOB_OPPORTUNITY = "job_opportunity"
    COMPETITION = "competition"
    FELLOWSHIP = "fellowship"
    CONFERENCE = "conference"
    INNOVATION_EVENT = "innovation_event"
    PROFESSIONAL_TRAINING = "professional_training"
    ENTREPRENEURSHIP_PROGRAM = "entrepreneurship_program"
    OTHER = "other"


@dataclass(frozen=True, slots=True)
class PromotedOffering:
    offering_id: str
    organization_id: str
    offering_type: OfferingType
    title: str
    summary: str
    description: str
    landing_page_url: str
    topics: tuple[str, ...] = ()
    available_regions: tuple[str, ...] = ()
    available_languages: tuple[str, ...] = ()
    eligibility_description: Optional[str] = None
    displayed_price: Optional[str] = None
    application_deadline: Optional[datetime] = None
    starts_at: Optional[datetime] = None
    ends_at: Optional[datetime] = None
    created_at: datetime = field(default_factory=utc_now)


# ==================================================
# 4. PROMOTIONAL CONTENT & CREATIVE ASSETS
# ==================================================

class PromotionFormat(str, Enum):
    SPONSORED_LISTING = "sponsored_listing"
    RICH_SHOWCASE = "rich_showcase"
    ORGANIZATION_PROFILE = "organization_profile"
    UNIVERSITY_SHOWCASE = "university_showcase"
    CAMPUS_SHOWCASE = "campus_showcase"
    COURSE_SHOWCASE = "course_showcase"
    PRODUCT_SHOWCASE = "product_showcase"
    EVENT_SHOWCASE = "event_showcase"
    OPPORTUNITY_LISTING = "opportunity_listing"
    SPONSORED_RESOURCE = "sponsored_resource"


class PromotionAssetType(str, Enum):
    IMAGE = "image"
    VIDEO = "video"
    DOCUMENT = "document"
    LOGO = "logo"
    INFOGRAPHIC = "infographic"
    PRESENTATION = "presentation"


class AssetRightsStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    LICENSED = "licensed"
    REJECTED = "rejected"


class CreativeReviewStatus(str, Enum):
    DRAFT = "draft"
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    CHANGES_REQUIRED = "changes_required"
    SUSPENDED = "suspended"


@dataclass(frozen=True, slots=True)
class PromotionAsset:
    asset_id: str
    asset_type: PromotionAssetType
    storage_reference: str
    rights_status: AssetRightsStatus
    alternative_text: Optional[str] = None
    license_reference: Optional[str] = None


@dataclass(frozen=True, slots=True)
class PromotionCreative:
    creative_id: str
    offering_id: str
    format: PromotionFormat
    headline: str
    short_description: str
    long_description: str
    call_to_action_label: str
    destination_url: str
    asset_ids: tuple[str, ...] = ()
    review_status: CreativeReviewStatus = CreativeReviewStatus.DRAFT
    created_at: datetime = field(default_factory=utc_now)


@dataclass(frozen=True, slots=True)
class PromotionReview:
    review_id: str
    creative_id: str
    status: CreativeReviewStatus
    policy_version: str
    reason_codes: tuple[str, ...] = ()
    reviewer_reference: Optional[str] = None
    reviewed_at: datetime = field(default_factory=utc_now)


# ==================================================
# 5. ADVERTISING OBJECTIVES & CAMPAIGNS
# ==================================================

class CampaignObjective(str, Enum):
    AWARENESS = "awareness"
    WEBSITE_VISITS = "website_visits"
    ENQUIRIES = "enquiries"
    COURSE_ENROLLMENTS = "course_enrollments"
    EVENT_REGISTRATIONS = "event_registrations"
    PRODUCT_DISCOVERY = "product_discovery"
    APPLICATIONS = "applications"
    SALES = "sales"
    PARTNERSHIPS = "partnerships"
    BRAND_BUILDING = "brand_building"


class CampaignStatus(str, Enum):
    DRAFT = "draft"
    PENDING_REVIEW = "pending_review"
    APPROVED = "approved"
    SCHEDULED = "scheduled"
    ACTIVE = "active"
    PAUSED = "paused"
    COMPLETED = "completed"
    REJECTED = "rejected"
    SUSPENDED = "suspended"


@dataclass(frozen=True, slots=True)
class CampaignBudget:
    currency: str
    total_budget: Decimal
    daily_budget: Optional[Decimal] = None


@dataclass(frozen=True, slots=True)
class AdCampaign:
    campaign_id: str
    advertiser_id: str
    offering_id: str
    creative_id: str
    objective: CampaignObjective
    budget: CampaignBudget
    audience_id: str
    requested_placements: tuple[str, ...]
    starts_at: datetime
    ends_at: datetime
    status: CampaignStatus = CampaignStatus.DRAFT
    created_at: datetime = field(default_factory=utc_now)


# ==================================================
# 6. BILLING & COMMERCIAL MODELS
# ==================================================

class BillingModel(str, Enum):
    CPM = "cpm"
    CPC = "cpc"
    CONSENTED_LEAD = "consented_lead"
    FIXED_CAMPAIGN = "fixed_campaign"
    SUBSCRIPTION = "subscription"


class PaymentStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    REFUNDED = "refunded"
    PARTIALLY_REFUNDED = "partially_refunded"


class InvoiceStatus(str, Enum):
    DRAFT = "draft"
    ISSUED = "issued"
    PAID = "paid"
    OVERDUE = "overdue"
    CANCELLED = "cancelled"


@dataclass(frozen=True, slots=True)
class BillingTerms:
    billing_model: BillingModel
    currency: str
    unit_price: Decimal


@dataclass(frozen=True, slots=True)
class PaymentRecord:
    payment_id: str
    advertiser_id: str
    amount: Decimal
    currency: str
    payment_status: PaymentStatus
    payment_provider_reference: Optional[str] = None
    processed_at: Optional[datetime] = None
    created_at: datetime = field(default_factory=utc_now)


@dataclass(frozen=True, slots=True)
class AdvertiserInvoice:
    invoice_id: str
    advertiser_id: str
    currency: str
    subtotal: Decimal
    tax_amount: Decimal
    total_amount: Decimal
    status: InvoiceStatus
    issued_at: datetime
    due_at: datetime
    campaign_ids: tuple[str, ...] = ()


@dataclass(frozen=True, slots=True)
class RefundRecord:
    refund_id: str
    payment_id: str
    amount: Decimal
    currency: str
    reason: str
    processed_at: Optional[datetime] = None


# ==================================================
# 7. AUDIENCE & PRIVACY PREFERENCES
# ==================================================

class PersonalizationMode(str, Enum):
    CONTEXTUAL_ONLY = "contextual_only"
    ADULT_OPT_IN_NON_SENSITIVE = "adult_opt_in_non_sensitive"


class MinorDeliveryPolicy(str, Enum):
    CONTEXTUAL_ONLY = "contextual_only"
    BLOCK_PROMOTION = "block_promotion"


@dataclass(frozen=True, slots=True)
class AudienceContext:
    topics: tuple[str, ...] = ()
    languages: tuple[str, ...] = ()
    regions: tuple[str, ...] = ()
    excluded_contexts: tuple[str, ...] = ()
    personalization_mode: PersonalizationMode = (
        PersonalizationMode.CONTEXTUAL_ONLY
    )
    minor_delivery_policy: MinorDeliveryPolicy = (
        MinorDeliveryPolicy.CONTEXTUAL_ONLY
    )


@dataclass(frozen=True, slots=True)
class AdvertisingConsent:
    consent_id: str
    user_reference: str
    consent_type: str
    purpose: str
    privacy_notice_version: str
    granted_at: datetime
    revoked_at: Optional[datetime] = None


@dataclass(frozen=True, slots=True)
class PrivacyPreference:
    preference_id: str
    user_reference: str
    personalized_advertising_enabled: bool = False
    contextual_advertising_enabled: bool = True
    updated_at: datetime = field(default_factory=utc_now)


# ==================================================
# 8. AD PLACEMENT & DISTRIBUTION
# ==================================================

class PlacementSurface(str, Enum):
    SEARCH_DISCOVERY = "search_discovery"
    KNOWLEDGE_DISCOVERY = "knowledge_discovery"
    VIDEO_DISCOVERY = "video_discovery"
    DISCOVERY_FEED = "discovery_feed"
    OPPORTUNITY_DISCOVERY = "opportunity_discovery"
    ORGANIZATION_DISCOVERY = "organization_discovery"


@dataclass(frozen=True, slots=True)
class AdPlacement:
    placement_id: str
    surface: PlacementSurface
    supported_formats: tuple[PromotionFormat, ...]
    maximum_promotions_per_view: int = 1
    requires_sponsored_label: bool = True
    preserves_organic_ranking: bool = True


class PromotionDecisionStatus(str, Enum):
    ELIGIBLE = "eligible"
    NOT_ELIGIBLE = "not_eligible"
    REVIEW_REQUIRED = "review_required"


@dataclass(frozen=True, slots=True)
class DistributionDecision:
    decision_id: str
    campaign_id: str
    placement_id: str
    status: PromotionDecisionStatus
    contextual_relevance_score: Optional[float]
    reason_codes: tuple[str, ...]
    policy_version: str
    decided_at: datetime = field(default_factory=utc_now)


@dataclass(frozen=True, slots=True)
class PromotionDelivery:
    delivery_id: str
    campaign_id: str
    creative_id: str
    placement_id: str
    distribution_decision_id: str
    delivered_at: datetime
    sponsored_label: str


# ==================================================
# 9. AD EVENT & CAMPAIGN ANALYTICS
# ==================================================

class AdEventType(str, Enum):
    IMPRESSION = "impression"
    CLICK = "click"
    SAVE = "save"
    SHARE = "share"
    ENQUIRY = "enquiry"
    CONVERSION = "conversion"


class AdEventValidationStatus(str, Enum):
    PENDING = "pending"
    VALID = "valid"
    INVALID = "invalid"


@dataclass(frozen=True, slots=True)
class AdEventRecord:
    event_id: str
    campaign_id: str
    creative_id: str
    placement_id: str
    event_type: AdEventType
    validation_status: AdEventValidationStatus
    occurred_at: datetime
    request_reference: str
    invalidation_reason: Optional[str] = None


@dataclass(frozen=True, slots=True)
class CampaignMetrics:
    campaign_id: str
    period_start: datetime
    period_end: datetime
    impressions: int = 0
    valid_clicks: int = 0
    saved_opportunities: int = 0
    consented_enquiries: int = 0
    confirmed_conversions: int = 0
    invalid_events: int = 0
    spend: Decimal = Decimal("0")
    currency: str = "INR"


@dataclass(frozen=True, slots=True)
class CampaignReport:
    report_id: str
    campaign_id: str
    generated_at: datetime
    period_start: datetime
    period_end: datetime
    metrics: CampaignMetrics
    report_version: str


# ==================================================
# 10. USER ENQUIRIES & LEAD MANAGEMENT
# ==================================================

class LeadStatus(str, Enum):
    SUBMITTED = "submitted"
    DELIVERED = "delivered"
    WITHDRAWN = "withdrawn"
    CLOSED = "closed"


@dataclass(frozen=True, slots=True)
class LeadRequest:
    lead_id: str
    campaign_id: str
    offering_id: str
    encrypted_contact_reference: str
    consent_id: str
    status: LeadStatus = LeadStatus.SUBMITTED
    submitted_at: datetime = field(default_factory=utc_now)


# ==================================================
# 11. ADVERTISER SERVICES & SUBSCRIPTIONS
# ==================================================

class AdvertiserServiceType(str, Enum):
    VERIFIED_ORGANIZATION_PROFILE = "verified_organization_profile"
    RICH_PROMOTIONAL_SHOWCASE = "rich_promotional_showcase"
    CAMPAIGN_MANAGEMENT = "campaign_management"
    CONTEXTUAL_DISTRIBUTION = "contextual_distribution"
    OPPORTUNITY_DISCOVERY = "opportunity_discovery"
    CAMPAIGN_ANALYTICS = "campaign_analytics"
    CONSENTED_ENQUIRY_MANAGEMENT = "consented_enquiry_management"
    PERFORMANCE_REPORTING = "performance_reporting"


@dataclass(frozen=True, slots=True)
class AdvertiserServiceEntitlement:
    entitlement_id: str
    advertiser_id: str
    service_type: AdvertiserServiceType
    valid_from: datetime
    valid_until: Optional[datetime] = None
    usage_limit: Optional[int] = None


@dataclass(frozen=True, slots=True)
class AdvertiserSubscription:
    subscription_id: str
    advertiser_id: str
    plan_id: str
    payment_status: PaymentStatus
    starts_at: datetime
    ends_at: Optional[datetime] = None
    service_entitlement_ids: tuple[str, ...] = ()


@dataclass(frozen=True, slots=True)
class AdvertiserPlan:
    plan_id: str
    plan_name: str
    description: str
    monthly_price: Decimal
    currency: str
    included_services: tuple[AdvertiserServiceType, ...]
    usage_limits: tuple[tuple[str, int], ...] = ()


# ==================================================
# 12. SUPPORT, FEEDBACK & DISPUTES
# ==================================================

class AdvertiserSupportCategory(str, Enum):
    ACCOUNT = "account"
    VERIFICATION = "verification"
    CAMPAIGN = "campaign"
    BILLING = "billing"
    DISTRIBUTION = "distribution"
    ANALYTICS = "analytics"
    TECHNICAL = "technical"
    POLICY = "policy"


class SupportTicketStatus(str, Enum):
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    WAITING_FOR_CUSTOMER = "waiting_for_customer"
    RESOLVED = "resolved"
    CLOSED = "closed"


@dataclass(frozen=True, slots=True)
class AdvertiserSupportTicket:
    ticket_id: str
    advertiser_id: str
    category: AdvertiserSupportCategory
    subject: str
    description: str
    status: SupportTicketStatus = SupportTicketStatus.OPEN
    created_at: datetime = field(default_factory=utc_now)
    resolved_at: Optional[datetime] = None


@dataclass(frozen=True, slots=True)
class AdvertiserDispute:
    dispute_id: str
    advertiser_id: str
    campaign_id: Optional[str]
    payment_id: Optional[str]
    reason: str
    evidence_reference_ids: tuple[str, ...] = ()
    status: str = "open"
    created_at: datetime = field(default_factory=utc_now)

# ==================================================
# 13. CAMPAIGN SCHEDULING
# ==================================================

@dataclass(frozen=True, slots=True)
class CampaignSchedule:
    schedule_id: str
    campaign_id: str
    timezone_name: str
    starts_at: datetime
    ends_at: datetime
    active_days: tuple[int, ...] = ()
    daily_start_time: Optional[str] = None
    daily_end_time: Optional[str] = None


# ==================================================
# 14. DISTRIBUTION ELIGIBILITY & RESTRICTIONS
# ==================================================

@dataclass(frozen=True, slots=True)
class AudienceEligibility:
    eligibility_id: str
    campaign_id: str
    eligible_regions: tuple[str, ...] = ()
    eligible_languages: tuple[str, ...] = ()
    eligible_topics: tuple[str, ...] = ()
    excluded_regions: tuple[str, ...] = ()
    excluded_contexts: tuple[str, ...] = ()


@dataclass(frozen=True, slots=True)
class DistributionConstraints:
    constraint_id: str
    campaign_id: str
    maximum_impressions_per_user: Optional[int] = None
    minimum_interval_seconds: Optional[int] = None
    excluded_placements: tuple[str, ...] = ()
    excluded_topics: tuple[str, ...] = ()


@dataclass(frozen=True, slots=True)
class PlacementInventory:
    inventory_id: str
    placement_id: str
    available_formats: tuple[PromotionFormat, ...]
    capacity_per_period: Optional[int] = None
    period_duration_seconds: Optional[int] = None


# ==================================================
# 15. ADVERTISING PRICING
# ==================================================

@dataclass(frozen=True, slots=True)
class AdvertisingRate:
    rate_id: str
    billing_model: BillingModel
    currency: str
    unit_price: Decimal
    effective_from: datetime
    effective_until: Optional[datetime] = None
    applicable_placement_ids: tuple[str, ...] = ()


# ==================================================
# 16. CAMPAIGN BUDGET ACCOUNTING
# ==================================================

class BudgetTransactionType(str, Enum):
    RESERVATION = "reservation"
    RELEASE = "release"
    CHARGE = "charge"
    REFUND = "refund"
    ADJUSTMENT = "adjustment"


@dataclass(frozen=True, slots=True)
class CampaignBudgetTransaction:
    transaction_id: str
    campaign_id: str
    advertiser_id: str
    transaction_type: BudgetTransactionType
    amount: Decimal
    currency: str
    reference_id: str
    occurred_at: datetime = field(default_factory=utc_now)


# ==================================================
# 17. CONVERSION ATTRIBUTION
# ==================================================

class AttributionModel(str, Enum):
    FIRST_TOUCH = "first_touch"
    LAST_TOUCH = "last_touch"
    LINEAR = "linear"
    POSITION_BASED = "position_based"


@dataclass(frozen=True, slots=True)
class CampaignAttribution:
    attribution_id: str
    campaign_id: str
    conversion_reference: str
    attribution_model: AttributionModel
    attributed_value: Decimal
    currency: str
    attributed_at: datetime
    attribution_window_seconds: int


# ==================================================
# 18. CREATIVE VERSION MANAGEMENT
# ==================================================

@dataclass(frozen=True, slots=True)
class CreativeVersion:
    version_id: str
    creative_id: str
    version_number: int
    headline: str
    description: str
    asset_ids: tuple[str, ...]
    review_status: CreativeReviewStatus
    created_at: datetime = field(default_factory=utc_now)


# ==================================================
# 19. CREATIVE EXPERIMENTS
# ==================================================

class ExperimentStatus(str, Enum):
    DRAFT = "draft"
    RUNNING = "running"
    PAUSED = "paused"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


@dataclass(frozen=True, slots=True)
class CreativeExperiment:
    experiment_id: str
    campaign_id: str
    variant_creative_ids: tuple[str, ...]
    experiment_status: ExperimentStatus
    start_at: datetime
    end_at: Optional[datetime] = None
    winning_creative_id: Optional[str] = None


# ==================================================
# 20. USER FEEDBACK
# ==================================================

class AdFeedbackType(str, Enum):
    NOT_RELEVANT = "not_relevant"
    REPETITIVE = "repetitive"
    MISLEADING = "misleading"
    LOW_QUALITY = "low_quality"
    NOT_INTERESTED = "not_interested"
    USEFUL = "useful"


@dataclass(frozen=True, slots=True)
class AdFeedback:
    feedback_id: str
    delivery_id: str
    feedback_type: AdFeedbackType
    submitted_at: datetime = field(default_factory=utc_now)
    anonymous_reference: Optional[str] = None


# ==================================================
# 21. ADVERTISING COMPLAINTS
# ==================================================

class ComplaintStatus(str, Enum):
    SUBMITTED = "submitted"
    UNDER_REVIEW = "under_review"
    ACTION_REQUIRED = "action_required"
    RESOLVED = "resolved"
    DISMISSED = "dismissed"


@dataclass(frozen=True, slots=True)
class PromotionComplaint:
    complaint_id: str
    delivery_id: str
    complaint_category: str
    description: str
    status: ComplaintStatus
    submitted_at: datetime = field(default_factory=utc_now)
    resolution_reference: Optional[str] = None


# ==================================================
# 22. POLICY DECISION HISTORY
# ==================================================

@dataclass(frozen=True, slots=True)
class AdvertisingPolicyRecord:
    policy_record_id: str
    entity_id: str
    entity_type: str
    decision: str
    policy_version: str
    reason_codes: tuple[str, ...]
    decided_at: datetime
    reviewer_reference: Optional[str] = None


# ==================================================
# 23. DATA RETENTION RECORDS
# ==================================================

@dataclass(frozen=True, slots=True)
class AdvertisingRetentionRecord:
    retention_id: str
    record_category: str
    retention_policy_version: str
    retention_period_days: int
    policy_effective_at: datetime
    deletion_due_at: Optional[datetime] = None


# ==================================================
# 24. ORGANISATION DOCUMENTS
# ==================================================

@dataclass(frozen=True, slots=True)
class OrganizationDocument:
    document_id: str
    organization_id: str
    document_type: str
    storage_reference: str
    verification_status: VerificationStatus
    submitted_at: datetime = field(default_factory=utc_now)
    expires_at: Optional[datetime] = None


# ==================================================
# 25. ADVERTISER NOTIFICATIONS
# ==================================================

class AdvertiserNotificationType(str, Enum):
    VERIFICATION_UPDATE = "verification_update"
    CAMPAIGN_APPROVAL = "campaign_approval"
    CAMPAIGN_REJECTION = "campaign_rejection"
    BUDGET_ALERT = "budget_alert"
    PAYMENT_UPDATE = "payment_update"
    INVOICE_AVAILABLE = "invoice_available"
    PERFORMANCE_REPORT = "performance_report"
    POLICY_UPDATE = "policy_update"
    ACCOUNT_SECURITY = "account_security"


@dataclass(frozen=True, slots=True)
class AdvertiserNotification:
    notification_id: str
    advertiser_id: str
    notification_type: AdvertiserNotificationType
    title: str
    message: str
    created_at: datetime = field(default_factory=utc_now)
    read_at: Optional[datetime] = None


# ==================================================
# 26. ADVERTISER ACCOUNT AUDIT
# ==================================================

@dataclass(frozen=True, slots=True)
class AdvertiserAuditRecord:
    audit_id: str
    advertiser_id: str
    actor_reference: str
    action: str
    entity_type: str
    entity_id: str
    occurred_at: datetime = field(default_factory=utc_now)
    change_reference: Optional[str] = None

# ==================================================
# ORGANIZATION STRUCTURE
# ==================================================

@dataclass(frozen=True, slots=True)
class OrganizationBranch:
    branch_id: str
    organization_id: str
    branch_name: str
    address_reference: Optional[str] = None
    country_code: Optional[str] = None
    contact_reference: Optional[str] = None


@dataclass(frozen=True, slots=True)
class OrganizationCampus:
    campus_id: str
    organization_id: str
    campus_name: str
    branch_id: Optional[str] = None
    website_url: Optional[str] = None
    location_reference: Optional[str] = None


@dataclass(frozen=True, slots=True)
class OrganizationContact:
    contact_id: str
    organization_id: str
    contact_name: str
    contact_role: str
    encrypted_contact_reference: str
    is_primary: bool = False


# ==================================================
# CAMPAIGN COLLABORATION
# ==================================================

@dataclass(frozen=True, slots=True)
class CampaignTeamMember:
    assignment_id: str
    campaign_id: str
    member_id: str
    role: OrganizationRole
    assigned_at: datetime = field(default_factory=utc_now)


@dataclass(frozen=True, slots=True)
class CampaignInvitation:
    invitation_id: str
    campaign_id: str
    invited_user_reference: str
    invited_by_member_id: str
    role: OrganizationRole
    invitation_status: str
    created_at: datetime = field(default_factory=utc_now)
    expires_at: Optional[datetime] = None


# ==================================================
# LEAD MANAGEMENT
# ==================================================

@dataclass(frozen=True, slots=True)
class LeadStatusHistory:
    history_id: str
    lead_id: str
    previous_status: Optional[LeadStatus]
    new_status: LeadStatus
    changed_at: datetime = field(default_factory=utc_now)
    changed_by_reference: Optional[str] = None


# ==================================================
# ADVERTISING APPEALS
# ==================================================

@dataclass(frozen=True, slots=True)
class PromotionAppeal:
    appeal_id: str
    advertiser_id: str
    creative_id: str
    original_review_id: str
    appeal_reason: str
    supporting_evidence_ids: tuple[str, ...] = ()
    submitted_at: datetime = field(default_factory=utc_now)


@dataclass(frozen=True, slots=True)
class AppealDecision:
    decision_id: str
    appeal_id: str
    decision: str
    explanation: str
    reviewer_reference: str
    policy_version: str
    decided_at: datetime = field(default_factory=utc_now)


# ==================================================
# PLATFORM PARTNERSHIPS
# ==================================================

@dataclass(frozen=True, slots=True)
class PartnershipAgreement:
    agreement_id: str
    organization_id: str
    partner_organization_id: str
    agreement_type: str
    agreement_status: str
    effective_from: datetime
    effective_until: Optional[datetime] = None
    document_reference: Optional[str] = None


@dataclass(frozen=True, slots=True)
class PartnershipBenefit:
    benefit_id: str
    agreement_id: str
    benefit_type: str
    description: str
    eligibility_reference: Optional[str] = None
    benefit_value: Optional[Decimal] = None
    currency: Optional[str] = None

