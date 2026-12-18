import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Heart,
  Plus,
  RotateCcw,
  Search,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { PLATFORM_META, REACTION_LABELS } from '../data/presets';
import { Translations } from '../data/translations';
import {
  ActionLogEntry,
  BotConfig,
  BotRunState,
  LogStatus,
  SandboxPost,
} from '../types/bot';
import { evaluatePostAgainstConfig } from '../utils/ruleEvaluator';

interface LiveSandboxViewProps {
  config: BotConfig;
  posts: SandboxPost[];
  logs: ActionLogEntry[];
  runState: BotRunState;
  onAddPost: (author: string, content: string, hashtagsRaw: string) => void;
  onManualLikeToggle: (postId: string) => void;
  onResetFeed: () => void;
  onClearLogs: () => void;
  t: Translations;
}

type FeedFilter = 'all' | 'matched' | 'liked' | 'skipped';

export function LiveSandboxView({
  config,
  posts,
  logs,
  runState,
  onAddPost,
  onManualLikeToggle,
  onResetFeed,
  onClearLogs,
  t,
}: LiveSandboxViewProps) {
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('all');
  const [logSearch, setLogSearch] = useState('');
  const [logStatusFilter, setLogStatusFilter] = useState<'all' | LogStatus>('all');
  const [showComposer, setShowComposer] = useState(false);
  const [newAuthor, setNewAuthor] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const postRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!config.autoScroll || !runState.currentPostId) return;
    const el = postRefs.current[runState.currentPostId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [runState.currentPostId, config.autoScroll]);

  const evaluatedPosts = useMemo(() => {
    return posts.map((post) => ({
      post,
      evalResult: evaluatePostAgainstConfig(post, config),
    }));
  }, [posts, config]);

  const filteredPosts = useMemo(() => {
    return evaluatedPosts.filter(({ post, evalResult }) => {
      if (feedFilter === 'matched') return evalResult.matched && !post.likedByBot;
      if (feedFilter === 'liked') return post.likedByBot;
      if (feedFilter === 'skipped') return Boolean(post.skippedReason) || !evalResult.matched;
      return true;
    });
  }, [evaluatedPosts, feedFilter]);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return logs.filter((entry) => {
      if (logStatusFilter !== 'all' && entry.status !== logStatusFilter) return false;
      if (!q) return true;
      return (
        entry.author.toLowerCase().includes(q) ||
        entry.reason.toLowerCase().includes(q) ||
        entry.platform.toLowerCase().includes(q)
      );
    });
  }, [logs, logSearch, logStatusFilter]);

  const handleExportCsv = () => {
    const header = 'Time,Author,Platform,Status,Reaction,Reason,Delay(ms)\n';
    const rows = logs
      .map(
        (l) =>
          `"${l.timestamp}","${l.author.replace(/"/g, '""')}","${l.platform}","${l.status}","${l.reaction || ''}","${l.reason.replace(/"/g, '""')}",${l.delayMs}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tiabot-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const quotaRemaining = Math.max(
    0,
    config.maxLikesPerSession - runState.likesThisSession
  );

  const progressPct =
    runState.totalCountdownSec > 0
      ? Math.max(
          0,
          Math.min(
            100,
            ((runState.totalCountdownSec - runState.countdownSec) /
              runState.totalCountdownSec) *
              100
          )
        )
      : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
            {t.sandboxTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {t.sandboxSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowComposer((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.addTestPost}</span>
          </button>
          <button
            type="button"
            onClick={onResetFeed}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetFeed}</span>
          </button>
        </div>
      </div>

      {/* 4-column Summary Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.statLiked}</div>
          <div className="mt-1 text-2xl font-display font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {runState.likesThisSession}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.statSkipped}</div>
          <div className="mt-1 text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {runState.skippedCount}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.statQuotaLeft}</div>
          <div className="mt-1 text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {quotaRemaining} / {config.maxLikesPerSession}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.statNextAction}</div>
          <div className="mt-1 text-2xl font-display font-bold tabular-nums text-blue-600 dark:text-blue-400">
            {runState.isRunning ? `${runState.countdownSec.toFixed(1)}s` : '—'}
          </div>
        </div>
      </div>

      {/* Live Execution Progress Bar when running */}
      {(runState.isRunning || runState.statusMessage) && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 space-y-2">
          <div className="flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
              {runState.isRunning && (
                <span
                  className={`w-2 h-2 rounded-full ${
                    runState.isCoolingDown ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  aria-hidden="true"
                />
              )}
              <span>{runState.statusMessage}</span>
            </div>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {config.targetUrl || PLATFORM_META[config.platform].url} ·{' '}
              {config.autoScroll ? `${t.autoScrollLabel} · ` : ''}
              {config.skipAlreadyLiked ? `${t.skipLikedLabel} · ` : ''}
              {REACTION_LABELS[config.reaction].symbol} {REACTION_LABELS[config.reaction].label}
            </span>
          </div>
          {runState.isRunning && (
            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  runState.isCoolingDown ? 'bg-amber-500' : 'bg-blue-600'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Optional Add Test Post Composer */}
      {showComposer && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newAuthor.trim() || !newContent.trim()) return;
            onAddPost(newAuthor.trim(), newContent.trim(), newTags);
            setNewAuthor('');
            setNewContent('');
            setNewTags('');
            setShowComposer(false);
          }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1">
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.postAuthorLabel}
              </span>
              <input
                type="text"
                required
                value={newAuthor}
                onChange={(e) => setNewAuthor(e.target.value)}
                placeholder="ohatra: Tiana Rakotomalala"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.postTagsLabel}
              </span>
              <input
                type="text"
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder="tech, madagascar, design"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.postTextLabel}
            </span>
            <textarea
              required
              rows={2}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Soraty eto ny lahatsoratra tiana andramana..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="px-3.5 py-2 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700"
            >
              {t.publishTestPost}
            </button>
          </div>
        </form>
      )}

      {/* Main 2-column Workspace: Feed Left, Execution Log Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Feed Column */}
        <div className="xl:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(
                [
                  { id: 'all', label: t.filterAll },
                  { id: 'matched', label: t.filterMatched },
                  { id: 'liked', label: t.filterLiked },
                  { id: 'skipped', label: t.filterSkipped },
                ] as { id: FeedFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFeedFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    feedFilter === tab.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {filteredPosts.length} posts
            </span>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.emptyFeed}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPosts.map(({ post, evalResult }) => {
                const isScanning = runState.currentPostId === post.id;
                const reactionMeta =
                  REACTION_LABELS[post.userReaction || config.reaction];

                return (
                  <article
                    key={post.id}
                    ref={(el) => {
                      postRefs.current[post.id] = el;
                    }}
                    className={`bg-white dark:bg-slate-900 border rounded-xl p-5 transition-colors ${
                      isScanning
                        ? 'border-blue-600 ring-2 ring-blue-600/20'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {post.avatarUrl && !brokenImages[post.id] ? (
                          <img
                            src={post.avatarUrl}
                            alt={post.author}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenImages((prev) => ({ ...prev, [post.id]: true }))
                            }
                            className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center text-xs font-semibold shrink-0">
                            {post.avatarInitials}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {post.author}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                            <span>{post.handle}</span>
                            <span aria-hidden="true">·</span>
                            <span>{PLATFORM_META[post.platform].label}</span>
                            <span aria-hidden="true">·</span>
                            <span>{post.timestamp}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-xs font-medium shrink-0">
                        {post.likedByBot ? (
                          <span className="text-emerald-600 dark:text-emerald-400">
                            {reactionMeta.symbol} {reactionMeta.label}
                          </span>
                        ) : post.skippedReason ? (
                          <span className="text-amber-600 dark:text-amber-400">
                            Skipped
                          </span>
                        ) : evalResult.matched ? (
                          <span className="text-blue-600 dark:text-blue-400">Match</span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">
                            No match
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                      {post.content}
                    </p>

                    {post.hashtags.length > 0 && (
                      <div className="mt-2 text-xs text-blue-600 dark:text-blue-400">
                        {post.hashtags.map((tag) => `#${tag}`).join(' · ')}
                      </div>
                    )}

                    {post.mediaUrl && !brokenImages[`media-${post.id}`] && (
                      <div className="mt-3 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800">
                        <img
                          src={post.mediaUrl}
                          alt={`Post by ${post.author}`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({
                              ...prev,
                              [`media-${post.id}`]: true,
                            }))
                          }
                          className="w-full h-44 object-cover"
                        />
                      </div>
                    )}

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onManualLikeToggle(post.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                          post.likedByBot
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {config.reaction === 'love' ? (
                          <Heart
                            className={`w-4 h-4 ${post.likedByBot ? 'fill-current' : ''}`}
                          />
                        ) : (
                          <ThumbsUp
                            className={`w-4 h-4 ${post.likedByBot ? 'fill-current' : ''}`}
                          />
                        )}
                        <span className="font-mono tabular-nums">{post.likesCount}</span>
                      </button>

                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[260px]">
                        {post.skippedReason || evalResult.reason}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Execution Log Table Column */}
        <div className="xl:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.logTableTitle}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={logs.length === 0}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.downloadCsv}</span>
              </button>
              <button
                type="button"
                onClick={onClearLogs}
                disabled={logs.length === 0}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.clearLogs}</span>
              </button>
            </div>
          </div>

          <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder={t.searchLogsPlaceholder}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['all', 'liked', 'skipped', 'cooldown'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setLogStatusFilter(status)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors capitalize whitespace-nowrap shrink-0 ${
                    logStatusFilter === status
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.emptyLogs}
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800/80 text-[11px] font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4">{t.logColTime}</th>
                    <th className="py-2.5 px-3">{t.logColAuthor}</th>
                    <th className="py-2.5 px-3">{t.logColStatus}</th>
                    <th className="py-2.5 px-3">{t.logColReason}</th>
                    <th className="py-2.5 px-4 text-right">{t.logColDelay}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredLogs.map((entry) => {
                    const statusColor =
                      entry.status === 'liked'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : entry.status === 'cooldown'
                        ? 'text-amber-600 dark:text-amber-400'
                        : entry.status === 'stopped'
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-slate-500 dark:text-slate-400';

                    return (
                      <tr
                        key={entry.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {entry.timestamp}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100 max-w-[120px] truncate">
                          {entry.author}
                        </td>
                        <td className={`py-2.5 px-3 font-medium capitalize ${statusColor}`}>
                          {entry.status}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 max-w-[180px] truncate">
                          {entry.reason}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {entry.delayMs > 0 ? `${(entry.delayMs / 1000).toFixed(1)}s` : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
