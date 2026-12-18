/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { BotConfigView } from './components/BotConfigView';
import { LiveSandboxView } from './components/LiveSandboxView';
import { ProfilesView } from './components/ProfilesView';
import { ScriptExporterView } from './components/ScriptExporterView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import {
  DEFAULT_CONFIG,
  INITIAL_SANDBOX_POSTS,
  PRESET_PROFILES,
} from './data/presets';
import { TRANSLATIONS } from './data/translations';
import {
  ActionLogEntry,
  AppView,
  BotConfig,
  BotProfile,
  BotRunState,
  Language,
  SandboxPost,
} from './types/bot';
import {
  computeHumanDelaySec,
  evaluatePostAgainstConfig,
} from './utils/ruleEvaluator';

const STORAGE_KEYS = {
  config: 'tiabot_active_config_v2',
  profiles: 'tiabot_profiles_v2',
  language: 'tiabot_language_v1',
  theme: 'tiabot_theme_v1',
};

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('config');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.language);
    return saved === 'en' || saved === 'fr' || saved === 'mg' ? saved : 'mg';
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
  });

  const [config, setConfig] = useState<BotConfig>(() =>
    loadStoredJson<BotConfig>(STORAGE_KEYS.config, DEFAULT_CONFIG)
  );

  const [profiles, setProfiles] = useState<BotProfile[]>(() =>
    loadStoredJson<BotProfile[]>(STORAGE_KEYS.profiles, PRESET_PROFILES)
  );

  const [posts, setPosts] = useState<SandboxPost[]>(INITIAL_SANDBOX_POSTS);
  const [logs, setLogs] = useState<ActionLogEntry[]>([]);

  const [runState, setRunState] = useState<BotRunState>({
    isRunning: false,
    isCoolingDown: false,
    currentPostId: null,
    likesThisSession: 0,
    likesToday: 0,
    skippedCount: 0,
    countdownSec: 0,
    totalCountdownSec: 0,
    statusMessage: '',
  });

  const abortRef = useRef<boolean>(false);
  const configRef = useRef<BotConfig>(config);
  const postsRef = useRef<SandboxPost[]>(posts);

  configRef.current = config;
  postsRef.current = posts;

  const t = TRANSLATIONS[language];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.language, language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profiles, JSON.stringify(profiles));
  }, [profiles]);

  const stopBot = () => {
    abortRef.current = true;
    setRunState((prev) => ({
      ...prev,
      isRunning: false,
      isCoolingDown: false,
      currentPostId: null,
      countdownSec: 0,
      totalCountdownSec: 0,
      statusMessage: t.statusIdle,
    }));
  };

  const sleepWithCountdown = async (
    seconds: number,
    coolingDown: boolean,
    message: string
  ): Promise<boolean> => {
    const steps = Math.max(1, Math.round(seconds * 5));
    const stepMs = (seconds * 1000) / steps;

    setRunState((prev) => ({
      ...prev,
      isCoolingDown: coolingDown,
      countdownSec: seconds,
      totalCountdownSec: seconds,
      statusMessage: message,
    }));

    for (let i = steps; i > 0; i--) {
      if (abortRef.current) return false;
      const remaining = Math.max(0, Math.round(((i * stepMs) / 1000) * 10) / 10);
      setRunState((prev) => ({
        ...prev,
        countdownSec: remaining,
      }));
      await new Promise((r) => setTimeout(r, stepMs));
    }
    return !abortRef.current;
  };

  const startBot = async () => {
    setActiveView('sandbox');
    abortRef.current = false;

    const initialSessionLikes = 0;
    let sessionLikes = initialSessionLikes;
    let skipped = 0;

    setRunState({
      isRunning: true,
      isCoolingDown: false,
      currentPostId: null,
      likesThisSession: 0,
      likesToday: 0,
      skippedCount: 0,
      countdownSec: 0,
      totalCountdownSec: 0,
      statusMessage: t.statusScanning,
    });

    const snapshotPosts = [...postsRef.current];

    for (const post of snapshotPosts) {
      if (abortRef.current) break;

      const activeCfg = configRef.current;
      if (sessionLikes >= activeCfg.maxLikesPerSession) {
        setRunState((prev) => ({
          ...prev,
          isRunning: false,
          currentPostId: null,
          statusMessage: t.statusQuotaReached,
        }));
        break;
      }

      setRunState((prev) => ({
        ...prev,
        currentPostId: post.id,
        statusMessage: activeCfg.autoScroll
          ? `${t.autoScrollingMsg} (${post.author})`
          : `${t.statusScanning} (${post.author})`,
      }));

      await new Promise((r) => setTimeout(r, activeCfg.autoScroll ? 600 : 450));
      if (abortRef.current) break;

      const evaluation = evaluatePostAgainstConfig(post, activeCfg);
      const timeStr = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      if (!evaluation.matched) {
        skipped += 1;
        setPosts((prev) =>
          prev.map((p) =>
            p.id === post.id ? { ...p, skippedReason: evaluation.reason } : p
          )
        );
        setLogs((prev) => [
          {
            id: `log-${Date.now()}-${post.id}`,
            timestamp: timeStr,
            postId: post.id,
            author: post.author,
            platform: post.platform,
            status: 'skipped',
            reason: evaluation.reason,
            delayMs: 0,
          },
          ...prev,
        ]);
        setRunState((prev) => ({
          ...prev,
          skippedCount: skipped,
        }));
        continue;
      }

      const delaySec = computeHumanDelaySec(activeCfg);
      const completedWait = await sleepWithCountdown(
        delaySec,
        false,
        `${t.statusScanning} (${post.author})`
      );
      if (!completedWait) break;

      sessionLikes += 1;
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? {
                ...p,
                likedByBot: true,
                userReaction: activeCfg.reaction,
                likesCount: p.likesCount + 1,
                skippedReason: undefined,
              }
            : p
        )
      );

      setLogs((prev) => [
        {
          id: `log-${Date.now()}-${post.id}`,
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
          postId: post.id,
          author: post.author,
          platform: post.platform,
          status: 'liked',
          reaction: activeCfg.reaction,
          reason: evaluation.reason,
          delayMs: Math.round(delaySec * 1000),
        },
        ...prev,
      ]);

      setRunState((prev) => ({
        ...prev,
        likesThisSession: sessionLikes,
        likesToday: prev.likesToday + 1,
      }));

      if (
        activeCfg.cooldownAfterLikes > 0 &&
        sessionLikes < activeCfg.maxLikesPerSession &&
        sessionLikes % activeCfg.cooldownAfterLikes === 0
      ) {
        setLogs((prev) => [
          {
            id: `log-cd-${Date.now()}`,
            timestamp: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }),
            postId: '-',
            author: 'TiaBot Safety',
            platform: activeCfg.platform,
            status: 'cooldown',
            reason: `Pause ${activeCfg.cooldownDurationSec}s after ${activeCfg.cooldownAfterLikes} likes`,
            delayMs: activeCfg.cooldownDurationSec * 1000,
          },
          ...prev,
        ]);

        const okCooldown = await sleepWithCountdown(
          activeCfg.cooldownDurationSec,
          true,
          t.statusCoolingDown
        );
        if (!okCooldown) break;
      }
    }

    if (!abortRef.current) {
      setRunState((prev) => ({
        ...prev,
        isRunning: false,
        isCoolingDown: false,
        currentPostId: null,
        countdownSec: 0,
        totalCountdownSec: 0,
        statusMessage:
          sessionLikes >= configRef.current.maxLikesPerSession
            ? t.statusQuotaReached
            : t.statusCompleted,
      }));
    }
  };

  const handleStartStop = () => {
    if (runState.isRunning) {
      stopBot();
    } else {
      void startBot();
    }
  };

  const handleAddPost = (author: string, content: string, hashtagsRaw: string) => {
    const hashtags = hashtagsRaw
      .split(',')
      .map((s) => s.trim().replace(/^#/, ''))
      .filter(Boolean);
    const initials = author
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newPost: SandboxPost = {
      id: `post-${Date.now()}`,
      author,
      handle: '@' + author.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
      avatarInitials: initials || 'TB',
      platform: config.platform,
      timestamp: 'Just now',
      content,
      hashtags,
      likesCount: 0,
      likedByBot: false,
    };

    setPosts((prev) => [newPost, ...prev]);
  };

  const handleManualLikeToggle = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByBot: !p.likedByBot,
              userReaction: !p.likedByBot ? config.reaction : undefined,
              likesCount: p.likedByBot ? Math.max(0, p.likesCount - 1) : p.likesCount + 1,
              skippedReason: undefined,
            }
          : p
      )
    );
  };

  const handleResetFeed = () => {
    if (runState.isRunning) stopBot();
    setPosts(INITIAL_SANDBOX_POSTS);
    setRunState({
      isRunning: false,
      isCoolingDown: false,
      currentPostId: null,
      likesThisSession: 0,
      likesToday: 0,
      skippedCount: 0,
      countdownSec: 0,
      totalCountdownSec: 0,
      statusMessage: '',
    });
  };

  const handleApplyPreset = (profile: BotProfile) => {
    if (runState.isRunning) stopBot();
    setConfig({ ...profile.config });
  };

  const handleCreateProfile = (name: string, description: string) => {
    const id = `profile-${Date.now()}`;
    const nextConfig: BotConfig = { ...config, id, name };
    const newProfile: BotProfile = {
      id,
      name,
      description,
      updatedAt: new Date().toISOString().slice(0, 10),
      config: nextConfig,
    };
    setProfiles((prev) => [newProfile, ...prev]);
    setConfig(nextConfig);
  };

  const handleDuplicateProfile = (profile: BotProfile) => {
    const id = `profile-${Date.now()}`;
    const copyName = `${profile.name} (Copy)`;
    const dup: BotProfile = {
      ...profile,
      id,
      name: copyName,
      updatedAt: new Date().toISOString().slice(0, 10),
      config: { ...profile.config, id, name: copyName },
    };
    setProfiles((prev) => [dup, ...prev]);
  };

  const handleDeleteProfile = (profileId: string) => {
    setProfiles((prev) => prev.filter((p) => p.id !== profileId));
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        t={t}
        language={language}
        onChangeLanguage={setLanguage}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        presets={profiles.slice(0, 4)}
        activeConfigId={config.id}
        onApplyPreset={handleApplyPreset}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeView={activeView}
          configName={config.name}
          isRunning={runState.isRunning}
          onStartStop={handleStartStop}
          onOpenScripts={() => setActiveView('scripts')}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          t={t}
        />

        <main className="flex-1 p-4 sm:p-8">
          {activeView === 'config' && (
            <BotConfigView
              config={config}
              onChangeConfig={setConfig}
              onRunSimulation={() => setActiveView('sandbox')}
              t={t}
            />
          )}

          {activeView === 'sandbox' && (
            <LiveSandboxView
              config={config}
              posts={posts}
              logs={logs}
              runState={runState}
              onAddPost={handleAddPost}
              onManualLikeToggle={handleManualLikeToggle}
              onResetFeed={handleResetFeed}
              onClearLogs={() => setLogs([])}
              t={t}
            />
          )}

          {activeView === 'scripts' && (
            <ScriptExporterView config={config} language={language} t={t} />
          )}

          {activeView === 'profiles' && (
            <ProfilesView
              profiles={profiles}
              activeConfig={config}
              onActivateProfile={handleApplyPreset}
              onCreateProfile={handleCreateProfile}
              onDuplicateProfile={handleDuplicateProfile}
              onDeleteProfile={handleDeleteProfile}
              onImportProfile={(p) => {
                setProfiles((prev) => [p, ...prev]);
                setConfig(p.config);
              }}
              t={t}
            />
          )}
        </main>
      </div>
    </div>
  );
}
