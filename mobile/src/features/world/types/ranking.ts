export type RankingType = 'creator' | 'user';

export type RankingPeriod =
| 'global'
| 'country'
| 'monthly'
| 'all-time';

export type RankingMovementDirection =
| 'up'
| 'down'
| 'unchanged'
| 'new';

export type RankingStatus =
| 'active'
| 'inactive'
| 'suspended';

export interface WorldProfile {
userId: string;
utvlId: string;
username: string;
displayName: string;
avatarUrl: string | null;
countryCode: string;
countryName: string;
isCreator: boolean;
isVerified: boolean;
}

export interface RankingMovement {
direction: RankingMovementDirection;
positions: number;
previousRank: number | null;
}

export interface RankingEntry {
profile: WorldProfile;
rank: number;
countryRank: number | null;
score: number;
movement: RankingMovement;
period: RankingPeriod;
rankingType: RankingType;
updatedAt: string;
}

export interface RankingFilters {
type: RankingType;
period: RankingPeriod;
countryCode?: string;
search?: string;
limit?: number;
offset?: number;
}

export interface RankingResponse {
entries: RankingEntry[];
totalCount: number;
currentPage: number;
pageSize: number;
hasMore: boolean;
updatedAt: string;
}

export interface WorldStatistics {
totalCreators: number;
totalUsers: number;
participatingCountries: number;
activeCreators: number;
activeUsers: number;
updatedAt: string;
}

export interface RankingRealtimeEvent {
eventType: 'INSERT' | 'UPDATE' | 'DELETE';
rankingType: RankingType;
userId: string;
occurredAt: string;
}

export interface PublicCreatorProfile extends WorldProfile {
biography: string | null;
totalPublishedVideos: number;
totalVerifiedViews: number;
creatorScore: number;
globalRank: number | null;
countryRank: number | null;
}

export interface PublicUserProfile extends WorldProfile {
learningScore: number;
completedVideos: number;
meaningfulWatchSeconds: number;
globalRank: number | null;
countryRank: number | null;
}
