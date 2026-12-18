import { useMemo, useState } from 'react';
import { Check, Copy, Download, ShieldCheck } from 'lucide-react';
import { PLATFORM_META } from '../data/presets';
import { Translations } from '../data/translations';
import { BotConfig, Language, ScriptFormat } from '../types/bot';
import { generateBotScript } from '../utils/scriptGenerator';

interface ScriptExporterViewProps {
  config: BotConfig;
  language: Language;
  t: Translations;
}

const INSTRUCTIONS: Record<Language, Record<ScriptFormat, string[]>> = {
  mg: {
    console: [
      'Sokafy ao amin’ny navigateur (Chrome / Edge) ny pejy https://afree.app (na ny tambajotra nofidinao) ary ataovy azo antoka fa tafiditra amin’ny kaontinao ianao.',
      'Tsindrio ny F12 (na Ctrl+Shift+J / Cmd+Option+J) mba hanokafana ny Console.',
      'Adikao ity kaody eto ambany ity, apetaho ao amin’ny Console, ary tsindrio Enter — handeha hidina ho azy (auto-scroll) izy ary tsy hikitika izay efa vita J’aime.',
      'Raha te hanajanona avy hatrany ianao dia soraty ao amin’ny Console hoe: window.stopTiaBot()',
    ],
    userscript: [
      'Apetraho amin’ny navigateur ny extension Tampermonkey na Violentmonkey.',
      'Alaivo ity rakitra (.user.js) ity na mamorona script vaovao dia apetaho ao anatiny ny kaody.',
      'Rehefa manokatra ny tranonkala voafidy ianao dia hisy bokotra "Start TiaBot" eo ambany havanana.',
      'Tsindrio ilay bokotra mba hanombohana na hanajanona ny bot amin’ny fotoana rehetra.',
    ],
    playwright: [
      'Ataovy azo antoka fa manana Node.js (v18+) ianao ary alaivo ity rakitra (.mjs) ity.',
      'Sokafy ny terminal dia manorata: npm install playwright',
      'Alefaso amin’ny baiko: node tiabot-runner.mjs',
      'Hiditra amin’ny kaontinao indray mandeha ao amin’ny varavarankely Chromium misokatra, dia hitahiry ny session ho azy izy.',
    ],
  },
  en: {
    console: [
      'Open https://afree.app (or your target network feed) in Chrome or Edge while signed into your account.',
      'Press F12 (or Ctrl+Shift+J / Cmd+Option+J) to open the Developer Console.',
      'Copy the generated script below, paste it into the Console, and press Enter—it auto-scrolls the feed and skips posts already liked.',
      'To stop execution immediately at any moment, run: window.stopTiaBot()',
    ],
    userscript: [
      'Install the Tampermonkey or Violentmonkey browser extension.',
      'Download the .user.js file or paste the code into a new userscript.',
      'Visit the target platform—a floating "Start TiaBot" button appears in the bottom-right corner.',
      'Click the button anytime to start or stop the automation loop.',
    ],
    playwright: [
      'Ensure Node.js 18+ is installed and download the tiabot-runner.mjs file.',
      'In your terminal, install Playwright: npm install playwright',
      'Run the script: node tiabot-runner.mjs',
      'Sign in once inside the opened Chromium window; your session persists locally without storing passwords.',
    ],
  },
  fr: {
    console: [
      'Ouvrez https://afree.app (ou le réseau cible) dans Chrome ou Edge en étant connecté à votre compte.',
      'Appuyez sur F12 (ou Ctrl+Shift+J / Cmd+Option+J) pour ouvrir la Console développeur.',
      'Copiez le script ci-dessous, collez-le dans la Console et appuyez sur Entrée : il défile automatiquement et ignore les publications déjà aimées.',
      'Pour arrêter immédiatement le bot à tout moment, tapez : window.stopTiaBot()',
    ],
    userscript: [
      'Installez l’extension Tampermonkey ou Violentmonkey dans votre navigateur.',
      'Téléchargez le fichier .user.js ou collez le code dans un nouveau script.',
      'Ouvrez le réseau cible : un bouton "Start TiaBot" apparaît en bas à droite.',
      'Cliquez dessus pour démarrer ou arrêter le bot à tout moment.',
    ],
    playwright: [
      'Vérifiez que Node.js 18+ est installé et téléchargez le fichier tiabot-runner.mjs.',
      'Dans votre terminal, installez Playwright : npm install playwright',
      'Lancez le script avec : node tiabot-runner.mjs',
      'Connectez-vous une fois dans la fenêtre Chromium ouverte ; la session reste enregistrée localement.',
    ],
  },
};

export function ScriptExporterView({
  config,
  language,
  t,
}: ScriptExporterViewProps) {
  const [format, setFormat] = useState<ScriptFormat>('console');
  const [copied, setCopied] = useState(false);

  const generatedCode = useMemo(
    () => generateBotScript(config, format),
    [config, format]
  );

  const codeLines = useMemo(() => generatedCode.split('\n'), [generatedCode]);

  const fileExtension =
    format === 'userscript'
      ? '.user.js'
      : format === 'playwright'
      ? '.mjs'
      : '.js';

  const fileName = `tiabot-${config.platform}${fileExtension}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([generatedCode], { type: 'text/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formats: { id: ScriptFormat; label: string }[] = [
    { id: 'console', label: t.formatConsole },
    { id: 'userscript', label: t.formatUserscript },
    { id: 'playwright', label: t.formatPlaywright },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
            {t.scriptsTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {t.scriptsSubtitle}
          </p>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums shrink-0">
          {config.targetUrl || PLATFORM_META[config.platform].url} · {config.maxLikesPerSession} max ·{' '}
          {config.minDelaySec}–{config.maxDelaySec}s
        </div>
      </div>

      {/* Format Switcher + Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start">
          {formats.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFormat(f.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                format === f.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{t.copyCode}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.downloadFile}</span>
          </button>
        </div>
      </div>

      {/* Code Block */}
      <div className="bg-slate-950 text-slate-100 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>{fileName}</span>
          <span className="tabular-nums">{codeLines.length} lines</span>
        </div>
        <div className="p-4 overflow-x-auto max-h-[460px] overflow-y-auto">
          <pre className="text-xs leading-6 font-mono text-slate-200">
            <code>{generatedCode}</code>
          </pre>
        </div>
      </div>

      {/* Usage Steps & Safety Notice */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.howToUse}
          </h2>
          <ol className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
            {INSTRUCTIONS[language][format].map((step, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="font-mono tabular-nums text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5 shrink-0">
                  0{idx + 1}.
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-display text-base font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{t.safetyTitle}</span>
          </div>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {t.safetyDesc}
          </p>
        </div>
      </div>
    </div>
  );
}
