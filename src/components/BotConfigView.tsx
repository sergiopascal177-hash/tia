import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { PLATFORM_META, REACTION_LABELS } from '../data/presets';
import { Translations } from '../data/translations';
import { BotConfig, Platform, ReactionType, TargetMode } from '../types/bot';

interface BotConfigViewProps {
  config: BotConfig;
  onChangeConfig: (next: BotConfig) => void;
  onRunSimulation: () => void;
  t: Translations;
}

export function BotConfigView({
  config,
  onChangeConfig,
  onRunSimulation,
  t,
}: BotConfigViewProps) {
  const [includeInput, setIncludeInput] = useState('');
  const [excludeInput, setExcludeInput] = useState('');
  const [authorInput, setAuthorInput] = useState('');
  const [showAdvancedSelectors, setShowAdvancedSelectors] = useState(false);

  const availableReactions = PLATFORM_META[config.platform].reactions;

  const handlePlatformChange = (platform: Platform) => {
    const meta = PLATFORM_META[platform];
    const allowed = meta.reactions;
    const nextReaction = allowed.includes(config.reaction) ? config.reaction : allowed[0];
    onChangeConfig({
      ...config,
      platform,
      targetUrl: meta.url,
      reaction: nextReaction,
    });
  };

  const addListItem = (
    field: 'includeKeywords' | 'excludeKeywords' | 'targetAuthors',
    rawValue: string,
    clearInput: () => void
  ) => {
    const clean = rawValue.trim();
    if (!clean) return;
    const current = config[field];
    if (!current.some((item) => item.toLowerCase() === clean.toLowerCase())) {
      onChangeConfig({ ...config, [field]: [...current, clean] });
    }
    clearInput();
  };

  const removeListItem = (
    field: 'includeKeywords' | 'excludeKeywords' | 'targetAuthors',
    itemToRemove: string
  ) => {
    onChangeConfig({
      ...config,
      [field]: config[field].filter((item) => item !== itemToRemove),
    });
  };

  const targetModes: { id: TargetMode; label: string }[] = [
    { id: 'keywords', label: t.modeKeywords },
    { id: 'hashtags', label: t.modeHashtags },
    { id: 'authors', label: t.modeAuthors },
    { id: 'all', label: t.modeAll },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
            {t.configTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {t.configSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onRunSimulation}
          className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          {t.navSandbox}
        </button>
      </div>

      {/* Section 1: Platform & Reaction */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          01. {t.platformSection}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.platformLabel}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(PLATFORM_META) as Platform[]).map((p) => {
                const active = config.platform === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePlatformChange(p)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border text-left transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="truncate font-semibold">{PLATFORM_META[p].label}</div>
                    <div className="text-[11px] opacity-75 truncate font-mono">
                      {PLATFORM_META[p].domain}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.targetUrlLabel}
              </label>
              <input
                type="url"
                value={config.targetUrl || PLATFORM_META[config.platform].url}
                onChange={(e) =>
                  onChangeConfig({ ...config, targetUrl: e.target.value })
                }
                placeholder="https://afree.app"
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.reactionLabel}
              </label>
              <div className="flex flex-wrap gap-2">
                {availableReactions.map((r: ReactionType) => {
                  const active = config.reaction === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => onChangeConfig({ ...config, reaction: r })}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span aria-hidden="true">{REACTION_LABELS[r].symbol}</span>
                      <span>{REACTION_LABELS[r].label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setShowAdvancedSelectors((v) => !v)}
            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            {showAdvancedSelectors ? '▾ ' : '▸ '}
            {t.selectorsSection}
          </button>

          {showAdvancedSelectors && (
            <div className="mt-4 space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.selectorsHint}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="space-y-1">
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    {t.postSelectorLabel}
                  </span>
                  <input
                    type="text"
                    value={config.postSelector || ''}
                    onChange={(e) =>
                      onChangeConfig({ ...config, postSelector: e.target.value })
                    }
                    placeholder="article, .post, [data-post-id]"
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </label>

                <label className="space-y-1">
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    {t.likeSelectorLabel}
                  </span>
                  <input
                    type="text"
                    value={config.likeButtonSelector || ''}
                    onChange={(e) =>
                      onChangeConfig({ ...config, likeButtonSelector: e.target.value })
                    }
                    placeholder='[aria-label*="aime" i], .like-btn'
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </label>

                <label className="space-y-1">
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    {t.alreadyLikedSelectorLabel}
                  </span>
                  <input
                    type="text"
                    value={config.alreadyLikedSelector || ''}
                    onChange={(e) =>
                      onChangeConfig({ ...config, alreadyLikedSelector: e.target.value })
                    }
                    placeholder='.liked, [aria-pressed="true"]'
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Targeting & Filters */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          02. {t.targetModeSection}
        </h2>

        <div className="space-y-2.5">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.targetModeLabel}
          </label>
          <div className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {targetModes.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChangeConfig({ ...config, targetMode: mode.id })}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  config.targetMode === mode.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {(config.targetMode === 'keywords' || config.targetMode === 'hashtags') && (
            <div className="space-y-3">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.includeLabel}
              </label>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addListItem('includeKeywords', includeInput, () => setIncludeInput(''));
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={includeInput}
                  onChange={(e) => setIncludeInput(e.target.value)}
                  placeholder={t.includePlaceholder}
                  className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.addBtn}</span>
                </button>
              </form>
              <div className="flex flex-wrap gap-2">
                {config.includeKeywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => removeListItem('includeKeywords', kw)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-red-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                  >
                    <span>{config.targetMode === 'hashtags' ? `#${kw.replace(/^#/, '')}` : kw}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {config.targetMode === 'authors' && (
            <div className="space-y-3">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.authorsLabel}
              </label>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addListItem('targetAuthors', authorInput, () => setAuthorInput(''));
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={authorInput}
                  onChange={(e) => setAuthorInput(e.target.value)}
                  placeholder={t.authorsPlaceholder}
                  className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.addBtn}</span>
                </button>
              </form>
              <div className="flex flex-wrap gap-2">
                {config.targetAuthors.map((author) => (
                  <button
                    key={author}
                    type="button"
                    onClick={() => removeListItem('targetAuthors', author)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-red-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                  >
                    <span>{author}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.excludeLabel}
            </label>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addListItem('excludeKeywords', excludeInput, () => setExcludeInput(''));
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={excludeInput}
                onChange={(e) => setExcludeInput(e.target.value)}
                placeholder={t.excludePlaceholder}
                className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.addBtn}</span>
              </button>
            </form>
            <div className="flex flex-wrap gap-2">
              {config.excludeKeywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => removeListItem('excludeKeywords', kw)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                >
                  <span>{kw}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Timing & Safety Guardrails */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          03. {t.timingSection}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.minDelay}
            </span>
            <input
              type="number"
              min={1}
              max={120}
              value={config.minDelaySec}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  minDelaySec: Math.max(1, Number(e.target.value) || 1),
                })
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.maxDelay}
            </span>
            <input
              type="number"
              min={1}
              max={300}
              value={config.maxDelaySec}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  maxDelaySec: Math.max(config.minDelaySec, Number(e.target.value) || 1),
                })
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.jitterPercent}
            </span>
            <input
              type="number"
              min={0}
              max={60}
              value={config.jitterPercent}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  jitterPercent: Math.min(60, Math.max(0, Number(e.target.value) || 0)),
                })
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.maxLikesSession}
            </span>
            <input
              type="number"
              min={1}
              max={500}
              value={config.maxLikesPerSession}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  maxLikesPerSession: Math.max(1, Number(e.target.value) || 1),
                })
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.dailyQuota}
            </span>
            <input
              type="number"
              min={1}
              max={2000}
              value={config.dailyQuota}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  dailyQuota: Math.max(1, Number(e.target.value) || 1),
                })
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
                {t.cooldownAfter}
              </span>
              <input
                type="number"
                min={0}
                max={100}
                value={config.cooldownAfterLikes}
                onChange={(e) =>
                  onChangeConfig({
                    ...config,
                    cooldownAfterLikes: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
            <label className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
                {t.cooldownDuration}
              </span>
              <input
                type="number"
                min={1}
                max={600}
                value={config.cooldownDurationSec}
                onChange={(e) =>
                  onChangeConfig({
                    ...config,
                    cooldownDurationSec: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={config.skipAlreadyLiked}
                onChange={(e) =>
                  onChangeConfig({ ...config, skipAlreadyLiked: e.target.checked })
                }
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>{t.skipAlreadyLiked}</span>
            </label>

            <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={config.autoScroll}
                onChange={(e) =>
                  onChangeConfig({ ...config, autoScroll: e.target.checked })
                }
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>{t.autoScroll}</span>
            </label>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span>{t.activeWindow}:</span>
            <input
              type="time"
              value={config.activeHoursStart}
              onChange={(e) =>
                onChangeConfig({ ...config, activeHoursStart: e.target.value })
              }
              className="px-2 py-1 font-mono tabular-nums rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <span>–</span>
            <input
              type="time"
              value={config.activeHoursEnd}
              onChange={(e) =>
                onChangeConfig({ ...config, activeHoursEnd: e.target.value })
              }
              className="px-2 py-1 font-mono tabular-nums rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
