import { BotConfig, SandboxPost } from '../types/bot';

export interface EvaluationResult {
  matched: boolean;
  reason: string;
}

export function evaluatePostAgainstConfig(
  post: SandboxPost,
  config: BotConfig
): EvaluationResult {
  if (config.skipAlreadyLiked && post.likedByBot) {
    return { matched: false, reason: 'Already liked (vita J’aime)' };
  }

  const combinedText = `${post.content} ${post.hashtags.map((h) => '#' + h).join(' ')}`.toLowerCase();
  const authorText = `${post.author} ${post.handle}`.toLowerCase();

  for (const blocked of config.excludeKeywords) {
    const term = blocked.trim().toLowerCase();
    if (term && combinedText.includes(term)) {
      return { matched: false, reason: `Blocked word: "${blocked}"` };
    }
  }

  if (config.targetMode === 'all') {
    return { matched: true, reason: 'All-feed mode' };
  }

  if (config.targetMode === 'authors') {
    const cleanTargets = config.targetAuthors
      .map((a) => a.trim().replace(/^@/, '').toLowerCase())
      .filter(Boolean);
    if (cleanTargets.length === 0) {
      return { matched: false, reason: 'No target authors configured' };
    }
    const found = cleanTargets.find((target) => authorText.includes(target));
    return found
      ? { matched: true, reason: `Matched author: @${found}` }
      : { matched: false, reason: 'Author not targeted' };
  }

  const includes = config.includeKeywords.map((k) => k.trim().toLowerCase()).filter(Boolean);
  if (includes.length === 0) {
    return { matched: true, reason: 'No keyword filter set' };
  }

  if (config.targetMode === 'hashtags') {
    const postTags = post.hashtags.map((h) => h.toLowerCase());
    const foundTag = includes.find((k) => {
      const clean = k.replace(/^#/, '');
      return postTags.includes(clean) || combinedText.includes('#' + clean);
    });
    return foundTag
      ? { matched: true, reason: `Matched #${foundTag.replace(/^#/, '')}` }
      : { matched: false, reason: 'No matching hashtags' };
  }

  const foundKw = includes.find((k) => combinedText.includes(k));
  return foundKw
    ? { matched: true, reason: `Matched keyword: "${foundKw}"` }
    : { matched: false, reason: 'No matching keywords' };
}

export function computeHumanDelaySec(config: BotConfig): number {
  const min = Math.max(1, Math.min(config.minDelaySec, config.maxDelaySec));
  const max = Math.max(min, config.maxDelaySec);
  const base = min + Math.random() * (max - min);
  const jitter = 1 + ((Math.random() * 2 - 1) * config.jitterPercent) / 100;
  return Math.max(1, Math.round(base * jitter * 10) / 10);
}
