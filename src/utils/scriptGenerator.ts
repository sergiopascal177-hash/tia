import { PLATFORM_META } from '../data/presets';
import { BotConfig, Platform, ScriptFormat } from '../types/bot';

const PLATFORM_SELECTORS: Record<
  Platform,
  {
    matchUrls: string[];
    postSelector: string;
    likeButtonSelector: string;
    alreadyLikedCheck: string;
    authorSelector: string;
  }
> = {
  afree: {
    matchUrls: ['https://afree.app/*', 'https://www.afree.app/*'],
    postSelector:
      'article, [data-post-id], [data-id], [role="article"], .post, .feed-item, .feed-card, .post-card, [class*="post-item"], [class*="feed-post"]',
    likeButtonSelector:
      '[aria-label*="aime" i], [aria-label*="like" i], [aria-label*="tiako" i], [data-testid*="like" i], [data-action*="like" i], button[class*="like" i], a[class*="like" i], [class*="react" i] button',
    alreadyLikedCheck: 'false',
    authorSelector: 'header a, h2, h3, h4, strong, [class*="author"], [class*="username"]',
  },
  facebook: {
    matchUrls: ['https://www.facebook.com/*'],
    postSelector: '[role="article"]',
    likeButtonSelector: '[aria-label="Like"], [aria-label="J’aime"], [aria-label="Tiako"]',
    alreadyLikedCheck: 'btn.getAttribute("aria-pressed") === "true"',
    authorSelector: 'h2, h3, strong',
  },
  instagram: {
    matchUrls: ['https://www.instagram.com/*'],
    postSelector: 'article',
    likeButtonSelector: 'svg[aria-label="Like"], svg[aria-label="J’aime"]',
    alreadyLikedCheck: 'false',
    authorSelector: 'header a',
  },
  tiktok: {
    matchUrls: ['https://www.tiktok.com/*'],
    postSelector: '[data-e2e="recommend-list-item-container"]',
    likeButtonSelector: '[data-e2e="like-icon"]',
    alreadyLikedCheck: 'btn.getAttribute("aria-pressed") === "true"',
    authorSelector: '[data-e2e="video-author-uniqueid"]',
  },
  x: {
    matchUrls: ['https://x.com/*', 'https://twitter.com/*'],
    postSelector: 'article[data-testid="tweet"]',
    likeButtonSelector: 'button[data-testid="like"], button[data-testid="unlike"]',
    alreadyLikedCheck: 'btn.dataset.testid === "unlike"',
    authorSelector: '[data-testid="User-Name"]',
  },
  youtube: {
    matchUrls: ['https://www.youtube.com/*'],
    postSelector: 'ytd-comment-thread-renderer, ytd-reel-video-renderer',
    likeButtonSelector: '#like-button button',
    alreadyLikedCheck: 'btn.getAttribute("aria-pressed") === "true"',
    authorSelector: '#author-text',
  },
};

export function generateBotScript(config: BotConfig, format: ScriptFormat): string {
  const baseSelectors = PLATFORM_SELECTORS[config.platform];
  const postSelector = config.postSelector?.trim() || baseSelectors.postSelector;
  const likeButtonSelector =
    config.likeButtonSelector?.trim() || baseSelectors.likeButtonSelector;
  const alreadyLikedSelector = config.alreadyLikedSelector?.trim() || '';
  const targetUrl =
    config.targetUrl?.trim() ||
    PLATFORM_META[config.platform].url ||
    'https://afree.app';

  const serializedConfig = {
    platform: config.platform,
    targetUrl,
    targetMode: config.targetMode,
    includeKeywords: config.includeKeywords,
    excludeKeywords: config.excludeKeywords,
    targetAuthors: config.targetAuthors,
    minDelayMs: config.minDelaySec * 1000,
    maxDelayMs: config.maxDelaySec * 1000,
    jitterPercent: config.jitterPercent,
    maxLikesPerSession: config.maxLikesPerSession,
    cooldownAfterLikes: config.cooldownAfterLikes,
    cooldownDurationMs: config.cooldownDurationSec * 1000,
    skipAlreadyLiked: config.skipAlreadyLiked,
    autoScroll: config.autoScroll,
    postSelector,
    likeButtonSelector,
    alreadyLikedSelector,
  };

  const coreEngine = `
const CONFIG = ${JSON.stringify(serializedConfig, null, 2)};

let active = true;
let likedCount = 0;
const processed = new WeakSet();
const STORAGE_KEY = 'tiabot_liked_posts_' + CONFIG.platform;

function loadLikedHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function saveLikedKey(key) {
  if (!key) return;
  try {
    const set = loadLikedHistory();
    set.add(key);
    const trimmed = Array.from(set).slice(-1000);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {}
}

window.stopTiaBot = () => {
  active = false;
  console.log('[TiaBot] Stopped by user.');
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function computeHumanDelay() {
  const base =
    CONFIG.minDelayMs +
    Math.random() * Math.max(0, CONFIG.maxDelayMs - CONFIG.minDelayMs);
  const jitterFactor = 1 + ((Math.random() * 2 - 1) * CONFIG.jitterPercent) / 100;
  return Math.max(800, Math.round(base * jitterFactor));
}

function getPostKey(post) {
  const idAttr =
    post.getAttribute('data-post-id') ||
    post.getAttribute('data-id') ||
    post.id ||
    post.querySelector('a[href*="/post"], a[href*="/status"]')?.getAttribute('href');
  if (idAttr) return String(idAttr);
  const snippet = (post.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 120);
  return snippet ? 'txt:' + snippet : '';
}

function findLikeButton(post) {
  const raw = post.querySelector(CONFIG.likeButtonSelector);
  if (raw) {
    return raw.closest('button, [role="button"], a') || raw;
  }
  const candidates = post.querySelectorAll('button, [role="button"], a');
  for (const el of candidates) {
    const label = [
      el.getAttribute('aria-label'),
      el.getAttribute('title'),
      el.textContent,
    ]
      .filter(Boolean)
      .join(' ')
      .trim()
      .toLowerCase();
    if (
      /\\b(like|liked|unlike|j'aime|j’aime|aime|aimé|tiako|je n'aime plus|ne plus aimer)\\b/i.test(
        label
      )
    ) {
      return el;
    }
  }
  return null;
}

function isAlreadyLiked(btn, post, postKey) {
  if (CONFIG.alreadyLikedSelector) {
    try {
      if (
        btn.matches(CONFIG.alreadyLikedSelector) ||
        Boolean(post.querySelector(CONFIG.alreadyLikedSelector))
      ) {
        return true;
      }
    } catch {}
  }

  if (${baseSelectors.alreadyLikedCheck}) return true;

  const history = loadLikedHistory();
  if (postKey && history.has(postKey)) return true;

  if (
    btn.getAttribute('aria-pressed') === 'true' ||
    btn.getAttribute('aria-checked') === 'true' ||
    btn.dataset.liked === 'true' ||
    btn.dataset.reacted === 'true' ||
    btn.dataset.active === 'true' ||
    btn.dataset.status === 'liked'
  ) {
    return true;
  }

  const labelAndText = [
    btn.getAttribute('aria-label'),
    btn.getAttribute('title'),
    btn.textContent,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (
    /(unlike|je n'aime plus|je n’aime plus|ne plus aimer|tsy tiako intsony|already liked|vous aimez|efa tiako|\\bliked\\b|\\baimé\\b|\\baimée\\b)/i.test(
      labelAndText
    )
  ) {
    return true;
  }

  const cls = (btn.className || '').toString().toLowerCase();
  if (
    /\\b(liked|is-liked|active|is-active|reacted|selected|text-blue-\\d+|text-sky-\\d+|text-indigo-\\d+|text-red-\\d+|text-rose-\\d+|text-pink-\\d+|text-primary|fill-current)\\b/.test(
      cls
    )
  ) {
    return true;
  }

  const svg = btn.querySelector('svg');
  if (svg) {
    const svgCls = (svg.getAttribute('class') || '').toLowerCase();
    const fill = (svg.getAttribute('fill') || '').toLowerCase();
    const computedColor = window.getComputedStyle(btn).color;
    const isActiveColor =
      /rgb\\(\\s*(24|37|59|225|239|244),/.test(computedColor) ||
      svgCls.includes('fill-current') ||
      (fill && fill !== 'none' && fill !== 'transparent' && fill !== 'currentcolor');
    if (svg.dataset.liked === 'true' || isActiveColor) {
      return true;
    }
  }

  return false;
}

function getScrollContainer() {
  const docEl = document.scrollingElement || document.documentElement;
  if (docEl.scrollHeight > window.innerHeight + 60) {
    return window;
  }
  const all = Array.from(document.querySelectorAll('main, section, div'));
  let best = null;
  let bestHeight = 0;
  for (const el of all) {
    const style = window.getComputedStyle(el);
    if (
      (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
      el.scrollHeight > el.clientHeight + 80 &&
      el.clientHeight > bestHeight
    ) {
      best = el;
      bestHeight = el.clientHeight;
    }
  }
  return best || window;
}

async function autoScrollFeed() {
  const container = getScrollContainer();
  const distance = Math.round(window.innerHeight * 0.85);
  if (container === window) {
    window.scrollBy({ top: distance, behavior: 'smooth' });
    window.dispatchEvent(new Event('scroll'));
  } else {
    container.scrollBy({ top: distance, behavior: 'smooth' });
    container.dispatchEvent(new Event('scroll'));
  }
  console.log('[TiaBot] Auto-scrolling feed...');
  await sleep(2200);
}

function matchesRules(postText, authorText) {
  const text = (postText || '').toLowerCase();
  const author = (authorText || '').toLowerCase();

  for (const blocked of CONFIG.excludeKeywords) {
    if (blocked && text.includes(blocked.toLowerCase())) {
      return { ok: false, reason: 'Excluded keyword: ' + blocked };
    }
  }

  if (CONFIG.targetMode === 'all') {
    return { ok: true, reason: 'Matched all-feed mode' };
  }

  if (CONFIG.targetMode === 'authors') {
    const foundAuthor = CONFIG.targetAuthors.some((handle) => {
      const clean = handle.replace(/^@/, '').toLowerCase();
      return clean && (author.includes(clean) || text.includes(clean));
    });
    return foundAuthor
      ? { ok: true, reason: 'Matched target author' }
      : { ok: false, reason: 'Author not in target list' };
  }

  const terms = CONFIG.includeKeywords.map((k) => k.toLowerCase()).filter(Boolean);
  if (terms.length === 0) return { ok: true, reason: 'No keyword filter set' };

  const matchedTerm = terms.find((term) => {
    if (CONFIG.targetMode === 'hashtags') {
      const tag = term.startsWith('#') ? term : '#' + term;
      return text.includes(tag);
    }
    return text.includes(term);
  });

  return matchedTerm
    ? { ok: true, reason: 'Matched term: ' + matchedTerm }
    : { ok: false, reason: 'No matching keywords' };
}

async function runAutoLike() {
  console.log('[TiaBot] Started on', CONFIG.platform, '(' + CONFIG.targetUrl + ') — run window.stopTiaBot() to stop.');
  let idleScrolls = 0;

  while (active && likedCount < CONFIG.maxLikesPerSession) {
    const posts = Array.from(document.querySelectorAll(CONFIG.postSelector));
    let sawNewPost = false;

    for (const post of posts) {
      if (!active || likedCount >= CONFIG.maxLikesPerSession) break;
      if (processed.has(post)) continue;
      processed.add(post);
      sawNewPost = true;

      const postKey = getPostKey(post);
      const postText = post.innerText || '';
      const authorEl = post.querySelector(${JSON.stringify(baseSelectors.authorSelector)});
      const authorText = authorEl ? authorEl.textContent : '';
      const evaluation = matchesRules(postText, authorText);

      if (!evaluation.ok) {
        console.log('[TiaBot] Skipped:', evaluation.reason);
        continue;
      }

      const btn = findLikeButton(post);
      if (!btn) continue;

      if (CONFIG.skipAlreadyLiked && isAlreadyLiked(btn, post, postKey)) {
        console.log('[TiaBot] Skipped: efa vita J’aime (already liked)');
        continue;
      }

      post.scrollIntoView({ behavior: 'smooth', block: 'center' });
      await sleep(550);
      if (!active) break;

      btn.click();
      saveLikedKey(postKey);
      likedCount += 1;
      console.log(\`[TiaBot] Liked (\${likedCount}/\${CONFIG.maxLikesPerSession}) — \${evaluation.reason}\`);

      if (
        CONFIG.cooldownAfterLikes > 0 &&
        likedCount < CONFIG.maxLikesPerSession &&
        likedCount % CONFIG.cooldownAfterLikes === 0
      ) {
        console.log(\`[TiaBot] Cooldown pause for \${CONFIG.cooldownDurationMs / 1000}s...\`);
        await sleep(CONFIG.cooldownDurationMs);
      } else {
        const waitMs = computeHumanDelay();
        await sleep(waitMs);
      }
    }

    if (!active || likedCount >= CONFIG.maxLikesPerSession) break;

    if (CONFIG.autoScroll) {
      idleScrolls = sawNewPost ? 0 : idleScrolls + 1;
      if (idleScrolls >= 6) {
        console.log('[TiaBot] End of feed reached after multiple scrolls.');
        break;
      }
      await autoScrollFeed();
    } else if (!sawNewPost) {
      break;
    }
  }

  console.log(\`[TiaBot] Finished. Total likes: \${likedCount}\`);
}
`.trim();

  if (format === 'console') {
    return `(async () => {\n${coreEngine}\n\nawait runAutoLike();\n})();`;
  }

  if (format === 'userscript') {
    const matches = baseSelectors.matchUrls.map((u) => `// @match        ${u}`).join('\n');
    return `// ==UserScript==
// @name         TiaBot Auto-Like - ${config.name}
// @namespace    https://tiabot.local/
// @version      1.1.0
// @description  Auto-scroll and auto-like on ${targetUrl} while skipping posts already liked
${matches}
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

${coreEngine}

  // Inject floating Start/Stop control on page
  const toggleBtn = document.createElement('button');
  toggleBtn.textContent = 'Start TiaBot (0/${config.maxLikesPerSession})';
  Object.assign(toggleBtn.style, {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    zIndex: '99999',
    padding: '10px 16px',
    borderRadius: '8px',
    border: '1px solid #1e293b',
    background: '#0f172a',
    color: '#ffffff',
    fontFamily: 'system-ui, sans-serif',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
  });

  let started = false;
  toggleBtn.addEventListener('click', () => {
    if (!started) {
      started = true;
      active = true;
      toggleBtn.textContent = 'Stop TiaBot';
      runAutoLike().finally(() => {
        started = false;
        toggleBtn.textContent = \`Done (\${likedCount}/\${CONFIG.maxLikesPerSession})\`;
      });
    } else {
      window.stopTiaBot();
      started = false;
      toggleBtn.textContent = 'Start TiaBot';
    }
  });

  document.body.appendChild(toggleBtn);
})();`;
  }

  return `// Run with: npm install playwright && node tiabot-${config.platform}.mjs
// Opens ${targetUrl} with a persistent Chromium session (sign in manually once; no passwords in code).

import { chromium } from 'playwright';

const CONFIG = ${JSON.stringify(serializedConfig, null, 2)};

async function main() {
  const context = await chromium.launchPersistentContext('./tiabot-browser-session', {
    headless: false,
    viewport: { width: 1280, height: 860 },
  });

  const page = context.pages()[0] || (await context.newPage());
  await page.goto(CONFIG.targetUrl, { waitUntil: 'domcontentloaded' });

  console.log('[TiaBot] Make sure you are signed in to ' + CONFIG.targetUrl + ', starting in 5s...');
  await page.waitForTimeout(5000);

  await page.evaluate(async (cfg) => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    let liked = 0;
    let idleScrolls = 0;
    const seen = new WeakSet();
    const likedKeys = new Set();

    function getPostKey(post) {
      const id =
        post.getAttribute('data-post-id') ||
        post.getAttribute('data-id') ||
        post.id ||
        post.querySelector('a[href*="/post"], a[href*="/status"]')?.getAttribute('href');
      if (id) return String(id);
      return (post.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 120);
    }

    function findLikeButton(post) {
      const direct = post.querySelector(cfg.likeButtonSelector);
      if (direct) return direct.closest('button, [role="button"], a') || direct;
      for (const el of post.querySelectorAll('button, [role="button"], a')) {
        const txt = [el.getAttribute('aria-label'), el.getAttribute('title'), el.textContent]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (/\\b(like|liked|unlike|j'aime|j’aime|aime|aimé|tiako|je n'aime plus)\\b/i.test(txt)) {
          return el;
        }
      }
      return null;
    }

    function isAlreadyLiked(btn, post, key) {
      if (cfg.alreadyLikedSelector) {
        try {
          if (btn.matches(cfg.alreadyLikedSelector) || post.querySelector(cfg.alreadyLikedSelector)) {
            return true;
          }
        } catch {}
      }
      if (key && likedKeys.has(key)) return true;
      if (
        btn.getAttribute('aria-pressed') === 'true' ||
        btn.getAttribute('aria-checked') === 'true' ||
        btn.dataset.liked === 'true' ||
        btn.dataset.reacted === 'true' ||
        btn.dataset.active === 'true'
      ) {
        return true;
      }
      const txt = [btn.getAttribute('aria-label'), btn.getAttribute('title'), btn.textContent]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (/(unlike|je n'aime plus|je n’aime plus|ne plus aimer|tsy tiako intsony|already liked|vous aimez|efa tiako|\\bliked\\b|\\baimé\\b)/i.test(txt)) {
        return true;
      }
      const cls = (btn.className || '').toString().toLowerCase();
      if (/\\b(liked|is-liked|active|is-active|reacted|selected|text-blue-\\d+|text-red-\\d+|text-rose-\\d+|fill-current)\\b/.test(cls)) {
        return true;
      }
      return false;
    }

    function matches(text, author) {
      const t = (text || '').toLowerCase();
      const a = (author || '').toLowerCase();
      if (cfg.excludeKeywords.some((w) => w && t.includes(w.toLowerCase()))) return false;
      if (cfg.targetMode === 'all') return true;
      if (cfg.targetMode === 'authors') {
        return cfg.targetAuthors.some((h) => a.includes(h.replace(/^@/, '').toLowerCase()));
      }
      return cfg.includeKeywords.some((k) => {
        const clean = k.toLowerCase();
        return cfg.targetMode === 'hashtags' ? t.includes('#' + clean.replace(/^#/, '')) : t.includes(clean);
      });
    }

    while (liked < cfg.maxLikesPerSession) {
      const posts = document.querySelectorAll(cfg.postSelector);
      let sawNew = false;

      for (const post of posts) {
        if (liked >= cfg.maxLikesPerSession) break;
        if (seen.has(post)) continue;
        seen.add(post);
        sawNew = true;

        const key = getPostKey(post);
        const authorEl = post.querySelector(${JSON.stringify(baseSelectors.authorSelector)});
        if (!matches(post.innerText, authorEl?.textContent)) continue;

        const btn = findLikeButton(post);
        if (!btn) continue;

        if (cfg.skipAlreadyLiked && isAlreadyLiked(btn, post, key)) {
          console.log('[TiaBot] Skipped already-liked post');
          continue;
        }

        post.scrollIntoView({ behavior: 'smooth', block: 'center' });
        await sleep(500);
        btn.click();
        if (key) likedKeys.add(key);
        liked += 1;

        if (cfg.cooldownAfterLikes > 0 && liked < cfg.maxLikesPerSession && liked % cfg.cooldownAfterLikes === 0) {
          await sleep(cfg.cooldownDurationMs);
        } else {
          const base = cfg.minDelayMs + Math.random() * Math.max(0, cfg.maxDelayMs - cfg.minDelayMs);
          const jitter = 1 + ((Math.random() * 2 - 1) * cfg.jitterPercent) / 100;
          await sleep(Math.max(800, Math.round(base * jitter)));
        }
      }

      if (cfg.autoScroll) {
        idleScrolls = sawNew ? 0 : idleScrolls + 1;
        if (idleScrolls >= 6) break;
        window.scrollBy({ top: Math.round(window.innerHeight * 0.85), behavior: 'smooth' });
        window.dispatchEvent(new Event('scroll'));
        await sleep(2200);
      } else {
        break;
      }
    }
  }, CONFIG);

  console.log('[TiaBot] Automation pass finished.');
}

main().catch(console.error);
`;
}
