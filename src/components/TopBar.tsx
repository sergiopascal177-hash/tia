import { Code2, Menu, Play, Square } from 'lucide-react';
import { Translations } from '../data/translations';
import { AppView } from '../types/bot';

interface TopBarProps {
  activeView: AppView;
  configName: string;
  isRunning: boolean;
  onStartStop: () => void;
  onOpenScripts: () => void;
  onOpenMobileMenu: () => void;
  t: Translations;
}

export function TopBar({
  activeView,
  configName,
  isRunning,
  onStartStop,
  onOpenScripts,
  onOpenMobileMenu,
  t,
}: TopBarProps) {
  const viewTitles: Record<AppView, string> = {
    config: t.navConfig,
    sandbox: t.navSandbox,
    scripts: t.navScripts,
    profiles: t.navProfiles,
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
            {t.breadcrumbRoot}
          </span>
          <span className="hidden sm:inline text-slate-400 dark:text-slate-600" aria-hidden="true">
            /
          </span>
          <span className="hidden md:inline text-slate-600 dark:text-slate-300 truncate max-w-[180px]">
            {configName}
          </span>
          <span className="hidden md:inline text-slate-400 dark:text-slate-600" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap truncate">
            {viewTitles[activeView]}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenScripts}
          className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>{t.exportScript}</span>
        </button>

        <button
          type="button"
          onClick={onStartStop}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            isRunning
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isRunning ? (
            <>
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>{t.stopBot}</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{t.startBot}</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
