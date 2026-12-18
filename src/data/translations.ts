import { Language } from '../types/bot';

export interface Translations {
  brandName: string;
  navConfig: string;
  navSandbox: string;
  navScripts: string;
  navProfiles: string;
  quickPresets: string;
  themeLight: string;
  themeDark: string;
  breadcrumbRoot: string;
  startBot: string;
  stopBot: string;
  exportScript: string;
  saveProfile: string;
  // Config view
  configTitle: string;
  configSubtitle: string;
  platformSection: string;
  platformLabel: string;
  reactionLabel: string;
  targetModeSection: string;
  targetModeLabel: string;
  modeKeywords: string;
  modeHashtags: string;
  modeAuthors: string;
  modeAll: string;
  includeLabel: string;
  includePlaceholder: string;
  excludeLabel: string;
  excludePlaceholder: string;
  authorsLabel: string;
  authorsPlaceholder: string;
  addBtn: string;
  timingSection: string;
  minDelay: string;
  maxDelay: string;
  jitterPercent: string;
  maxLikesSession: string;
  dailyQuota: string;
  cooldownAfter: string;
  cooldownDuration: string;
  activeWindow: string;
  skipAlreadyLiked: string;
  autoScroll: string;
  // Sandbox view
  sandboxTitle: string;
  sandboxSubtitle: string;
  filterAll: string;
  filterMatched: string;
  filterLiked: string;
  filterSkipped: string;
  addTestPost: string;
  postAuthorLabel: string;
  postTextLabel: string;
  postTagsLabel: string;
  publishTestPost: string;
  cancel: string;
  resetFeed: string;
  clearLogs: string;
  downloadCsv: string;
  statLiked: string;
  statSkipped: string;
  statQuotaLeft: string;
  statNextAction: string;
  statusIdle: string;
  statusScanning: string;
  statusCoolingDown: string;
  statusQuotaReached: string;
  statusCompleted: string;
  logTableTitle: string;
  logColTime: string;
  logColAuthor: string;
  logColStatus: string;
  logColReason: string;
  logColDelay: string;
  searchLogsPlaceholder: string;
  emptyLogs: string;
  emptyFeed: string;
  // Scripts view
  scriptsTitle: string;
  scriptsSubtitle: string;
  formatConsole: string;
  formatUserscript: string;
  formatPlaywright: string;
  copyCode: string;
  copied: string;
  downloadFile: string;
  howToUse: string;
  safetyTitle: string;
  safetyDesc: string;
  // Profiles view
  profilesTitle: string;
  profilesSubtitle: string;
  newProfileName: string;
  newProfileDesc: string;
  createProfile: string;
  loadProfile: string;
  duplicateProfile: string;
  deleteProfile: string;
  activeLabel: string;
  importJson: string;
  exportJson: string;
  targetUrlLabel: string;
  selectorsSection: string;
  selectorsHint: string;
  postSelectorLabel: string;
  likeSelectorLabel: string;
  alreadyLikedSelectorLabel: string;
  alreadyLikedReason: string;
  autoScrollingMsg: string;
  autoScrollLabel: string;
  skipLikedLabel: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  mg: {
    brandName: 'TiaBot Studio',
    navConfig: 'Fandrindrana Bot',
    navSandbox: 'Fanandramana',
    navScripts: 'Kaody Bot',
    navProfiles: 'Profil Voatahiry',
    quickPresets: 'Modely Haingana',
    themeLight: 'Mazava',
    themeDark: 'Maizina',
    breadcrumbRoot: 'Tetikasa / TiaBot',
    startBot: 'Alefaso ny Bot',
    stopBot: 'Ajanony',
    exportScript: 'Alaivo ny Kaody',
    saveProfile: 'Tehirizo',
    configTitle: 'Fandrindrana ny Bot Auto-Like',
    configSubtitle: 'Safidio ny sehatra, teny fanalahidy, ary ny hafainganam-pandeha mba hitovy amin’ny olombelona.',
    platformSection: 'Sehatra & Fihetsika',
    platformLabel: 'Tambajotra sosialy',
    reactionLabel: 'Karazana fihetsika (Reaction)',
    targetModeSection: 'Sivana & Tanjona',
    targetModeLabel: 'Fomba fisafidianana lahatsoratra',
    modeKeywords: 'Teny fanalahidy',
    modeHashtags: 'Hashtags (#)',
    modeAuthors: 'Mpamorona manokana',
    modeAll: 'Ny lahatsoratra rehetra',
    includeLabel: 'Teny na tenifototra tiana ho-like-na',
    includePlaceholder: 'Ohatra: tech, varotra, madagascar...',
    excludeLabel: 'Teny voarara (tsipahina avy hatrany)',
    excludePlaceholder: 'Ohatra: spam, pub, arnaque...',
    authorsLabel: 'Anaran’ny kaonty na pejy arahina',
    authorsPlaceholder: 'Ohatra: @tana_tech, @design_mg...',
    addBtn: 'Ampio',
    timingSection: 'Elanelam-potoana & Fiarovana',
    minDelay: 'Elanelana farany kely (segondra)',
    maxDelay: 'Elanelana farany lava (segondra)',
    jitterPercent: 'Fiovaovana kisendrasendra (%)',
    maxLikesSession: 'Fetra like isaky ny fihazakazahana',
    dailyQuota: 'Fetra farany ambony isan’andro',
    cooldownAfter: 'Mijanona kely rehefa mahatratra like',
    cooldownDuration: 'Faharetan’ny fiatoana (segondra)',
    activeWindow: 'Ora fiasana (Active window)',
    skipAlreadyLiked: 'Aza averina like-na izay efa voa-like',
    autoScroll: 'Midina ho azy amin’ny pejy (Auto-scroll)',
    sandboxTitle: 'Fanandramana Mivantana (Sandbox)',
    sandboxSubtitle: 'Andramo amin’ny lahatsoratra tena izy aloha ny fitsipikao mba hijerena ny fiasan’ny bot.',
    filterAll: 'Rehetra',
    filterMatched: 'Mifanaraka',
    filterLiked: 'Voa-like',
    filterSkipped: 'Nodinganina',
    addTestPost: 'Hamorona lahatsoratra andrana',
    postAuthorLabel: 'Anaran’ny mpamorona',
    postTextLabel: 'Votoatin’ny lahatsoratra',
    postTagsLabel: 'Hashtags (saraho faingo)',
    publishTestPost: 'Ampidirina ao amin’ny feed',
    cancel: 'Aoka ihany',
    resetFeed: 'Avereno ny feed',
    clearLogs: 'Fafao ny tantara',
    downloadCsv: 'Alaivo CSV',
    statLiked: 'Voa-like',
    statSkipped: 'Nodinganina',
    statQuotaLeft: 'Sisa azo atao',
    statNextAction: 'Hetsika manaraka',
    statusIdle: 'Vonona hiasa',
    statusScanning: 'Mitily lahatsoratra...',
    statusCoolingDown: 'Miala sasatra kely...',
    statusQuotaReached: 'Feno ny fetra tiana tratrarina',
    statusCompleted: 'Vita ny fihazakazahana',
    logTableTitle: 'Tatitra mivantana',
    logColTime: 'Ora',
    logColAuthor: 'Mpamorona',
    logColStatus: 'Sata',
    logColReason: 'Antony',
    logColDelay: 'Elanelana',
    searchLogsPlaceholder: 'Karoka anarana na antony...',
    emptyLogs: 'Tsy mbola misy hetsika voarakitra. Tsindrio ny "Alefaso ny Bot" hanombohana.',
    emptyFeed: 'Tsy misy lahatsoratra mifanaraka amin’io sivana io.',
    scriptsTitle: 'Kaody Bot Azo Ampiasaina',
    scriptsSubtitle: 'Ity kaody ity dia namboarina manokana araka ny fandrindrana nataonao teo aloha.',
    formatConsole: 'Console Browser',
    formatUserscript: 'Tampermonkey',
    formatPlaywright: 'Playwright (Node.js)',
    copyCode: 'Adikao ny Kaody',
    copied: 'Voadika!',
    downloadFile: 'Alaivo ny Rakitra',
    howToUse: 'Torolalana fampiasana',
    safetyTitle: 'Fiarovana ny kaonty',
    safetyDesc: 'Tsy mangataka tenimiafina mihitsy ity fitaovana ity. Ampiasao amin’ny fomba voalanjalanja ny elanelam-potoana ary hajao ny fetran’ny sehatra tsirairay.',
    profilesTitle: 'Profil Bot Voatahiry',
    profilesSubtitle: 'Tehirizo sy ampifandimbiaso ny fandrindrana bot samihafa araka ny tetikasanao.',
    newProfileName: 'Anaran’ny profil vaovao',
    newProfileDesc: 'Famaritana fohy',
    createProfile: 'Tehirizo ho Profil Vaovao',
    loadProfile: 'Ampiasao',
    duplicateProfile: 'Adikao',
    deleteProfile: 'Fafao',
    activeLabel: 'Ampiasaina ankehitriny',
    importJson: 'Hampiditra JSON',
    exportJson: 'Hamoaka JSON',
    targetUrlLabel: 'Rohy tambajotra (URL)',
    selectorsSection: 'Sivana DOM manokana (Raha ilaina)',
    selectorsHint: 'Avelao ho foana mba hampiasa ny fitiliana mandeha ho azy ho an’ny afree.app, na ampidiro ny CSS selector.',
    postSelectorLabel: 'Selector lahatsoratra (Post)',
    likeSelectorLabel: 'Selector bokotra J’aime',
    alreadyLikedSelectorLabel: 'Selector efa vita J’aime',
    alreadyLikedReason: 'Efa vita J’aime (tsy kitiana intsony)',
    autoScrollingMsg: 'Midina ho azy amin’ny pejy...',
    autoScrollLabel: 'Auto-scroll: Mandeha',
    skipLikedLabel: 'Efa vita J’aime: Tsipahina',
  },
  en: {
    brandName: 'TiaBot Studio',
    navConfig: 'Bot Rules',
    navSandbox: 'Live Sandbox',
    navScripts: 'Export Script',
    navProfiles: 'Saved Profiles',
    quickPresets: 'Quick Presets',
    themeLight: 'Light',
    themeDark: 'Dark',
    breadcrumbRoot: 'Projects / TiaBot',
    startBot: 'Start Bot',
    stopBot: 'Stop Bot',
    exportScript: 'Export Script',
    saveProfile: 'Save Profile',
    configTitle: 'Auto-Like Bot Configuration',
    configSubtitle: 'Configure target platform, keyword filters, and human-like pacing limits.',
    platformSection: 'Platform & Reaction',
    platformLabel: 'Target network',
    reactionLabel: 'Reaction type',
    targetModeSection: 'Targeting & Filters',
    targetModeLabel: 'Post selection mode',
    modeKeywords: 'Keywords',
    modeHashtags: 'Hashtags (#)',
    modeAuthors: 'Specific creators',
    modeAll: 'All visible posts',
    includeLabel: 'Include keywords or tags',
    includePlaceholder: 'e.g. design, tech, startup...',
    excludeLabel: 'Exclude / blacklist words',
    excludePlaceholder: 'e.g. spam, giveaway, promo...',
    authorsLabel: 'Target creator handles',
    authorsPlaceholder: 'e.g. @tana_tech, @design_mg...',
    addBtn: 'Add',
    timingSection: 'Timing & Safety Guardrails',
    minDelay: 'Minimum delay (seconds)',
    maxDelay: 'Maximum delay (seconds)',
    jitterPercent: 'Random jitter (%)',
    maxLikesSession: 'Max likes per run',
    dailyQuota: 'Daily quota cap',
    cooldownAfter: 'Cooldown pause every (likes)',
    cooldownDuration: 'Cooldown duration (seconds)',
    activeWindow: 'Active hours window',
    skipAlreadyLiked: 'Skip posts already liked',
    autoScroll: 'Auto-scroll feed between checks',
    sandboxTitle: 'Live Feed Sandbox',
    sandboxSubtitle: 'Test your exact rules against a simulated feed before running your script.',
    filterAll: 'All',
    filterMatched: 'Matched',
    filterLiked: 'Liked',
    filterSkipped: 'Skipped',
    addTestPost: 'Add test post',
    postAuthorLabel: 'Author name',
    postTextLabel: 'Post content',
    postTagsLabel: 'Hashtags (comma separated)',
    publishTestPost: 'Add to feed',
    cancel: 'Cancel',
    resetFeed: 'Reset feed',
    clearLogs: 'Clear logs',
    downloadCsv: 'Export CSV',
    statLiked: 'Liked',
    statSkipped: 'Skipped',
    statQuotaLeft: 'Quota left',
    statNextAction: 'Next action',
    statusIdle: 'Ready',
    statusScanning: 'Scanning feed...',
    statusCoolingDown: 'Cooling down...',
    statusQuotaReached: 'Session limit reached',
    statusCompleted: 'Run completed',
    logTableTitle: 'Execution log',
    logColTime: 'Time',
    logColAuthor: 'Author',
    logColStatus: 'Status',
    logColReason: 'Reason',
    logColDelay: 'Delay',
    searchLogsPlaceholder: 'Filter by author or reason...',
    emptyLogs: 'No activity recorded yet. Click "Start Bot" to begin the simulation.',
    emptyFeed: 'No posts match the current filter.',
    scriptsTitle: 'Ready-to-Run Bot Scripts',
    scriptsSubtitle: 'Generated dynamically from your current rules, filters, and pacing limits.',
    formatConsole: 'Browser Console',
    formatUserscript: 'Tampermonkey',
    formatPlaywright: 'Playwright (Node.js)',
    copyCode: 'Copy Code',
    copied: 'Copied!',
    downloadFile: 'Download File',
    howToUse: 'Usage instructions',
    safetyTitle: 'Account safety notice',
    safetyDesc: 'This studio never collects passwords or tokens. Keep realistic human delays and respect platform rate limits.',
    profilesTitle: 'Saved Bot Profiles',
    profilesSubtitle: 'Save, switch, or export reusable automation configurations locally.',
    newProfileName: 'New profile name',
    newProfileDesc: 'Short description',
    createProfile: 'Save as New Profile',
    loadProfile: 'Activate',
    duplicateProfile: 'Duplicate',
    deleteProfile: 'Delete',
    activeLabel: 'Active',
    importJson: 'Import JSON',
    exportJson: 'Export JSON',
    targetUrlLabel: 'Target network URL',
    selectorsSection: 'Custom DOM Selectors (Optional)',
    selectorsHint: 'Leave blank to use automatic smart detection for afree.app, or enter custom CSS selectors.',
    postSelectorLabel: 'Post container selector',
    likeSelectorLabel: 'Like button selector',
    alreadyLikedSelectorLabel: 'Already-liked indicator selector',
    alreadyLikedReason: 'Already liked (skipped)',
    autoScrollingMsg: 'Auto-scrolling feed...',
    autoScrollLabel: 'Auto-scroll: ON',
    skipLikedLabel: 'Skip liked: ON',
  },
  fr: {
    brandName: 'TiaBot Studio',
    navConfig: 'Configuration',
    navSandbox: 'Simulateur',
    navScripts: 'Code du Bot',
    navProfiles: 'Profils',
    quickPresets: 'Modèles rapides',
    themeLight: 'Clair',
    themeDark: 'Sombre',
    breadcrumbRoot: 'Projets / TiaBot',
    startBot: 'Lancer le Bot',
    stopBot: 'Arrêter',
    exportScript: 'Exporter Code',
    saveProfile: 'Enregistrer',
    configTitle: 'Configuration du Bot Auto-Like',
    configSubtitle: 'Définissez la plateforme, les filtres par mots-clés et les délais humains.',
    platformSection: 'Plateforme & Réaction',
    platformLabel: 'Réseau social cible',
    reactionLabel: 'Type de réaction',
    targetModeSection: 'Ciblage & Filtres',
    targetModeLabel: 'Mode de sélection des publications',
    modeKeywords: 'Mots-clés',
    modeHashtags: 'Hashtags (#)',
    modeAuthors: 'Créateurs ciblés',
    modeAll: 'Toutes les publications',
    includeLabel: 'Mots-clés ou tags à aimer',
    includePlaceholder: 'ex: tech, design, startup...',
    excludeLabel: 'Mots exclus (liste noire)',
    excludePlaceholder: 'ex: spam, arnaque, pub...',
    authorsLabel: 'Comptes / pages ciblés',
    authorsPlaceholder: 'ex: @tana_tech, @design_mg...',
    addBtn: 'Ajouter',
    timingSection: 'Délais & Sécurité',
    minDelay: 'Délai minimum (secondes)',
    maxDelay: 'Délai maximum (secondes)',
    jitterPercent: 'Variation aléatoire (%)',
    maxLikesSession: 'Max likes par session',
    dailyQuota: 'Quota maximum par jour',
    cooldownAfter: 'Pause automatique après (likes)',
    cooldownDuration: 'Durée de la pause (secondes)',
    activeWindow: 'Plage horaire active',
    skipAlreadyLiked: 'Ignorer les publications déjà aimées',
    autoScroll: 'Défilement automatique de la page',
    sandboxTitle: 'Simulateur en direct',
    sandboxSubtitle: 'Testez vos règles sur un fil simulé avant d’exécuter votre script.',
    filterAll: 'Tout',
    filterMatched: 'Ciblés',
    filterLiked: 'Aimés',
    filterSkipped: 'Ignorés',
    addTestPost: 'Ajouter un post test',
    postAuthorLabel: 'Auteur',
    postTextLabel: 'Contenu du post',
    postTagsLabel: 'Hashtags (séparés par virgule)',
    publishTestPost: 'Ajouter au fil',
    cancel: 'Annuler',
    resetFeed: 'Réinitialiser le fil',
    clearLogs: 'Effacer les logs',
    downloadCsv: 'Exporter CSV',
    statLiked: 'Aimés',
    statSkipped: 'Ignorés',
    statQuotaLeft: 'Quota restant',
    statNextAction: 'Prochaine action',
    statusIdle: 'Prêt',
    statusScanning: 'Analyse en cours...',
    statusCoolingDown: 'Pause de sécurité...',
    statusQuotaReached: 'Limite de session atteinte',
    statusCompleted: 'Simulation terminée',
    logTableTitle: 'Journal d’exécution',
    logColTime: 'Heure',
    logColAuthor: 'Auteur',
    logColStatus: 'Statut',
    logColReason: 'Raison',
    logColDelay: 'Délai',
    searchLogsPlaceholder: 'Filtrer par auteur ou raison...',
    emptyLogs: 'Aucune action enregistrée. Cliquez sur "Lancer le Bot" pour démarrer.',
    emptyFeed: 'Aucune publication ne correspond à ce filtre.',
    scriptsTitle: 'Scripts Bot Prêts à l’Emploi',
    scriptsSubtitle: 'Générés dynamiquement selon vos filtres et délais actuels.',
    formatConsole: 'Console Navigateur',
    formatUserscript: 'Tampermonkey',
    formatPlaywright: 'Playwright (Node.js)',
    copyCode: 'Copier le Code',
    copied: 'Copié !',
    downloadFile: 'Télécharger',
    howToUse: 'Instructions d’utilisation',
    safetyTitle: 'Sécurité du compte',
    safetyDesc: 'Cet outil ne demande jamais vos mots de passe. Gardez des délais réalistes et respectez les limites de chaque plateforme.',
    profilesTitle: 'Profils Sauvegardés',
    profilesSubtitle: 'Enregistrez, basculez et exportez vos configurations en local.',
    newProfileName: 'Nom du profil',
    newProfileDesc: 'Courte description',
    createProfile: 'Enregistrer comme nouveau profil',
    loadProfile: 'Activer',
    duplicateProfile: 'Dupliquer',
    deleteProfile: 'Supprimer',
    activeLabel: 'Actif',
    importJson: 'Importer JSON',
    exportJson: 'Exporter JSON',
    targetUrlLabel: 'URL du réseau cible',
    selectorsSection: 'Sélecteurs DOM personnalisés (Optionnel)',
    selectorsHint: 'Laissez vide pour utiliser la détection automatique sur afree.app, ou saisissez vos sélecteurs CSS.',
    postSelectorLabel: 'Sélecteur de publication',
    likeSelectorLabel: 'Sélecteur du bouton J’aime',
    alreadyLikedSelectorLabel: 'Sélecteur déjà aimé',
    alreadyLikedReason: 'Déjà aimé (ignoré)',
    autoScrollingMsg: 'Défilement automatique...',
    autoScrollLabel: 'Auto-scroll : Activé',
    skipLikedLabel: 'Déjà aimés : Ignorés',
  },
};
