export type Platform = 'afree' | 'facebook' | 'instagram' | 'tiktok' | 'x' | 'youtube';

export type ReactionType = 'like' | 'love' | 'care' | 'haha' | 'wow';

export type TargetMode = 'keywords' | 'hashtags' | 'authors' | 'all';

export type ScriptFormat = 'console' | 'userscript' | 'playwright';

export type AppView = 'config' | 'sandbox' | 'scripts' | 'profiles';

export type Language = 'mg' | 'en' | 'fr';

export interface BotConfig {
  id: string;
  name: string;
  platform: Platform;
  targetUrl?: string;
  reaction: ReactionType;
  targetMode: TargetMode;
  includeKeywords: string[];
  excludeKeywords: string[];
  targetAuthors: string[];
  minDelaySec: number;
  maxDelaySec: number;
  jitterPercent: number;
  maxLikesPerSession: number;
  dailyQuota: number;
  cooldownAfterLikes: number;
  cooldownDurationSec: number;
  skipAlreadyLiked: boolean;
  autoScroll: boolean;
  activeHoursStart: string;
  activeHoursEnd: string;
  postSelector?: string;
  likeButtonSelector?: string;
  alreadyLikedSelector?: string;
}

export interface BotProfile {
  id: string;
  name: string;
  description: string;
  updatedAt: string;
  config: BotConfig;
}

export interface SandboxPost {
  id: string;
  author: string;
  handle: string;
  avatarUrl?: string;
  avatarInitials: string;
  platform: Platform;
  timestamp: string;
  content: string;
  hashtags: string[];
  mediaUrl?: string;
  likesCount: number;
  likedByBot: boolean;
  userReaction?: ReactionType;
  skippedReason?: string;
}

export type LogStatus = 'liked' | 'skipped' | 'cooldown' | 'stopped';

export interface ActionLogEntry {
  id: string;
  timestamp: string;
  postId: string;
  author: string;
  platform: Platform;
  status: LogStatus;
  reaction?: ReactionType;
  reason: string;
  delayMs: number;
}

export interface BotRunState {
  isRunning: boolean;
  isCoolingDown: boolean;
  currentPostId: string | null;
  likesThisSession: number;
  likesToday: number;
  skippedCount: number;
  countdownSec: number;
  totalCountdownSec: number;
  statusMessage: string;
}
