import { useRef, useState } from 'react';
import { Copy, Download, Plus, Trash2, Upload } from 'lucide-react';
import { PLATFORM_META } from '../data/presets';
import { Translations } from '../data/translations';
import { BotConfig, BotProfile } from '../types/bot';

interface ProfilesViewProps {
  profiles: BotProfile[];
  activeConfig: BotConfig;
  onActivateProfile: (profile: BotProfile) => void;
  onCreateProfile: (name: string, description: string) => void;
  onDuplicateProfile: (profile: BotProfile) => void;
  onDeleteProfile: (profileId: string) => void;
  onImportProfile: (profile: BotProfile) => void;
  t: Translations;
}

export function ProfilesView({
  profiles,
  activeConfig,
  onActivateProfile,
  onCreateProfile,
  onDuplicateProfile,
  onDeleteProfile,
  onImportProfile,
  t,
}: ProfilesViewProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(activeConfig, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tiabot-profile-${activeConfig.platform}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw) as BotConfig;
      if (!parsed.platform || !parsed.targetMode) {
        setImportError('Invalid profile JSON format.');
        return;
      }
      const id = `imported-${Date.now()}`;
      onImportProfile({
        id,
        name: parsed.name || 'Imported Bot',
        description: `Imported ${PLATFORM_META[parsed.platform]?.label || ''} config`,
        updatedAt: new Date().toISOString().slice(0, 10),
        config: { ...parsed, id },
      });
      setImportError('');
    } catch {
      setImportError('Could not parse JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
            {t.profilesTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {t.profilesSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.importJson}</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.exportJson}</span>
          </button>
        </div>
      </div>

      {importError && (
        <div className="px-4 py-3 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300">
          {importError}
        </div>
      )}

      {/* Save Current Config as Profile */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          onCreateProfile(name.trim(), description.trim());
          setName('');
          setDescription('');
        }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
      >
        <label className="sm:col-span-4 space-y-1">
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.newProfileName}
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ohatra: Varotra Facebook Maraina"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </label>

        <label className="sm:col-span-5 space-y-1">
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.newProfileDesc}
          </span>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Famaritana fohy momba ny fitsipika..."
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </label>

        <button
          type="submit"
          className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 h-[38px]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.createProfile}</span>
        </button>
      </form>

      {/* Profiles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {profiles.map((profile) => {
          const isCurrent = activeConfig.id === profile.config.id;
          return (
            <div
              key={profile.id}
              className={`bg-white dark:bg-slate-900 border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                isCurrent
                  ? 'border-blue-600'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {profile.name}
                  </h3>
                  {isCurrent && (
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 shrink-0">
                      {t.activeLabel}
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {PLATFORM_META[profile.config.platform].label} ·{' '}
                  {profile.config.targetMode} ·{' '}
                  <span className="font-mono tabular-nums">
                    {profile.config.minDelaySec}–{profile.config.maxDelaySec}s
                  </span>{' '}
                  ·{' '}
                  <span className="font-mono tabular-nums">
                    {profile.config.maxLikesPerSession} max
                  </span>
                </div>

                {profile.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 pt-1">
                    {profile.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onActivateProfile(profile)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90'
                  }`}
                >
                  {t.loadProfile}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onDuplicateProfile(profile)}
                    title={t.duplicateProfile}
                    className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {profiles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteProfile(profile.id)}
                      title={t.deleteProfile}
                      className="p-2 rounded-lg text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
