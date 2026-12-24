import {
  CONTENT_TYPES,
  TONES,
  LANGUAGES,
  VISUAL_DIRECTIONS,
  INITIAL_LIBRARY,
} from '@/data/studioData.js';

const PROJECTS_STORAGE_KEY = 'storylab-ai-user-projects-v2';
const SETTINGS_STORAGE_KEY = 'storylab-ai-settings-v1';
const CLIENT_TIMEOUT_MS = 35000;

const TYPE_META = {
  music: {
    label: 'Music',
    shortLabel: 'Music',
    badgeCls: 'border-[#4fd1c5]/40 bg-[#4fd1c5]/12 text-[#a6f3ec]',
    iconSvg:
      '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  },
  film: {
    label: 'Film',
    shortLabel: 'Film',
    badgeCls: 'border-[#c084fc]/40 bg-[#c084fc]/14 text-[#e9d5ff]',
    iconSvg:
      '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>',
  },
  'short-film': {
    label: 'Short Film',
    shortLabel: 'Short',
    badgeCls: 'border-[#f4a4b8]/40 bg-[#f4a4b8]/14 text-[#fbcfe8]',
    iconSvg:
      '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/></svg>',
  },
};

const COPY_ICON_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" data-icon-copy aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';

const CHECK_ICON_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="hidden text-sage" data-icon-check aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

const VIEW_LABELS = {
  create: 'Home',
  projects: 'My Projects',
  settings: 'Settings',
};

function formatRelativeTime(isoString, fallback = 'Saved') {
  if (!isoString) return fallback;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return fallback;
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function clonePack(pack) {
  return {
    titles: Array.isArray(pack?.titles)
      ? pack.titles.map((t) => ({ text: String(t.text || ''), angle: String(t.angle || 'Release Hook') }))
      : [],
    description: typeof pack?.description === 'string' ? pack.description : '',
    hashtags: Array.isArray(pack?.hashtags) ? pack.hashtags.map((h) => String(h)) : [],
  };
}

export function initStorylabStudio() {
  const settings = loadSettings();

  const state = {
    activeView: 'create',
    currentStep: 1,
    hasGenerated: false,
    activeTab: 'titles',
    contentType: 'music',
    tone: settings.defaultTone,
    language: settings.defaultLanguage,
    isGenerating: false,
    pack: {
      titles: [],
      description: '',
      hashtags: [],
    },
    projects: loadUserProjects(),
  };

  // Layout & nav
  const sidebar = document.getElementById('app-sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarOpenBtn = document.getElementById('sidebar-open-btn');
  const sidebarCloseBtn = document.getElementById('sidebar-close-btn');
  const topbarViewLabel = document.getElementById('topbar-view-label');

  // Create start vs workflow
  const createStartScreen = document.getElementById('create-start-screen');
  const createWorkflowShell = document.getElementById('create-workflow-shell');

  // Stepper & composer
  const stepResultsBtn = document.getElementById('step-indicator-results');
  const formatStepTitle = document.getElementById('format-step-title');
  const formatStepSubtitle = document.getElementById('format-step-subtitle');
  const formatCardsGrid = document.getElementById('format-cards-grid');
  const briefSelectedFormat = document.getElementById('brief-selected-format');
  const stepToBriefBtn = document.getElementById('step-to-brief-btn');
  const briefBackBtn = document.getElementById('brief-back-btn');
  const editBriefBtn = document.getElementById('edit-brief-btn');

  const form = document.getElementById('creative-brief-form');
  const ideaInput = document.getElementById('idea-input');
  const ideaCharCount = document.getElementById('idea-char-count');
  const ideaError = document.getElementById('idea-error');
  const ideaErrorText = ideaError?.querySelector('span');
  const briefApiError = document.getElementById('brief-api-error');
  const briefApiErrorText = document.getElementById('brief-api-error-text');
  const audienceInput = document.getElementById('audience-input');
  const languageSelect = document.getElementById('language-select');
  const starterChipsContainer = document.getElementById('starter-chips');
  const clearBtn = document.getElementById('clear-brief-btn');
  const generateBtn = document.getElementById('generate-btn');
  const regenerateBtn = document.getElementById('regenerate-btn');
  const saveLibraryBtn = document.getElementById('save-library-btn');
  const copyAllBtn = document.getElementById('copy-all-btn');

  // Output elements
  const outputPanel = document.getElementById('output-panel');
  const outputApiError = document.getElementById('output-api-error');
  const outputApiErrorText = document.getElementById('output-api-error-text');
  const outputTypeLabel = document.getElementById('output-type-label');
  const outputToneLabel = document.getElementById('output-tone-label');
  const outputLanguageLabel = document.getElementById('output-language-label');
  const outputAudienceLabel = document.getElementById('output-audience-label');
  const outputStatusLine = document.getElementById('output-status-line');

  const titlesList = document.getElementById('output-titles-list');
  const descriptionInput = document.getElementById('output-description-input');
  const descriptionWords = document.getElementById('output-description-words');
  const copyDescriptionBtn = document.getElementById('copy-description-btn');
  const hashtagsList = document.getElementById('output-hashtags-list');
  const hashtagsCount = document.getElementById('output-hashtags-count');
  const tabHashtagsCount = document.getElementById('tab-hashtags-count');
  const copyHashtagsBtn = document.getElementById('copy-hashtags-btn');
  const addTagForm = document.getElementById('add-tag-form');
  const addTagInput = document.getElementById('add-tag-input');

  // Visual Direction moodboard
  const visualImg = document.getElementById('visual-preview-img');
  const visualCaption = document.getElementById('visual-preview-caption');
  const visualAspect = document.getElementById('visual-aspect');
  const visualLighting = document.getElementById('visual-lighting');
  const visualThumbnail = document.getElementById('visual-thumbnail');
  const visualPalette = document.getElementById('visual-palette');

  // My Projects & compact sidebar
  const recentSectionEl = document.getElementById('sidebar-recent-section');
  const recentListEl = document.getElementById('sidebar-recent-list');
  const libraryGridEl = document.getElementById('library-grid');

  // Settings
  const defaultLangSetting = document.getElementById('setting-default-language');
  const defaultToneSetting = document.getElementById('setting-default-tone');
  const settingsSavedCount = document.getElementById('settings-saved-count');
  const clearAllBtn = document.getElementById('clear-all-projects-btn');
  const clearConfirmGroup = document.getElementById('clear-confirm-group');
  const confirmClearBtn = document.getElementById('confirm-clear-projects-btn');
  const cancelClearBtn = document.getElementById('cancel-clear-projects-btn');

  const toast = document.getElementById('studio-toast');
  const toastText = document.getElementById('studio-toast-text');
  let toastTimer = null;

  function loadSettings() {
    const defaults = { defaultLanguage: 'en', defaultTone: 'cinematic' };
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          defaultLanguage: LANGUAGES.some((l) => l.id === parsed.defaultLanguage)
            ? parsed.defaultLanguage
            : defaults.defaultLanguage,
          defaultTone: TONES.some((t) => t.id === parsed.defaultTone)
            ? parsed.defaultTone
            : defaults.defaultTone,
        };
      }
    } catch {
      // Ignore storage access issues
    }
    return defaults;
  }

  function persistSettings() {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota issues
    }
  }

  function loadUserProjects() {
    try {
      const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage access issues
    }
    return [];
  }

  function persistProjects() {
    try {
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(state.projects));
    } catch {
      // Ignore storage quota issues
    }
  }

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.remove('invisible', 'opacity-0', 'translate-y-3', 'pointer-events-none');
    toast.classList.add('opacity-100', 'translate-y-0');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('opacity-100', 'translate-y-0');
      toast.classList.add('invisible', 'opacity-0', 'translate-y-3', 'pointer-events-none');
    }, 2200);
  }

  function showApiError(message, target = 'brief') {
    const banner = target === 'output' ? outputApiError : briefApiError;
    const textEl = target === 'output' ? outputApiErrorText : briefApiErrorText;
    if (textEl) textEl.textContent = message;
    banner?.classList.remove('hidden');
    banner?.classList.add('flex');
  }

  function clearApiErrors() {
    briefApiError?.classList.add('hidden');
    briefApiError?.classList.remove('flex');
    outputApiError?.classList.add('hidden');
    outputApiError?.classList.remove('flex');
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  function flashCopyButton(btn, feedbackLabel = 'Copied') {
    if (!btn) return;
    const copyIcon = btn.querySelector('[data-icon-copy]');
    const checkIcon = btn.querySelector('[data-icon-check]');
    const labelEl = btn.querySelector('[data-copy-label]');

    copyIcon?.classList.add('hidden');
    checkIcon?.classList.remove('hidden');

    const prevLabel = labelEl ? labelEl.textContent : '';
    if (labelEl) labelEl.textContent = feedbackLabel;

    btn.classList.add('copy-done');

    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(() => {
      copyIcon?.classList.remove('hidden');
      checkIcon?.classList.add('hidden');
      if (labelEl && prevLabel) labelEl.textContent = prevLabel;
      btn.classList.remove('copy-done');
    }, 1800);
  }

  // Mobile drawer
  function openDrawer() {
    if (!sidebar || !sidebarBackdrop) return;
    sidebar.classList.remove('-translate-x-full');
    sidebarBackdrop.classList.remove('hidden');
    requestAnimationFrame(() => {
      sidebarBackdrop.classList.remove('opacity-0');
      sidebarBackdrop.classList.add('opacity-100');
    });
    sidebarOpenBtn?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    if (!sidebar || !sidebarBackdrop) return;
    sidebar.classList.add('-translate-x-full');
    sidebarBackdrop.classList.remove('opacity-100');
    sidebarBackdrop.classList.add('opacity-0');
    sidebarOpenBtn?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (sidebar.classList.contains('-translate-x-full')) {
        sidebarBackdrop.classList.add('hidden');
      }
    }, 200);
  }

  sidebarOpenBtn?.addEventListener('click', openDrawer);
  sidebarCloseBtn?.addEventListener('click', closeDrawer);
  sidebarBackdrop?.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar && !sidebar.classList.contains('-translate-x-full')) {
      closeDrawer();
    }
  });

  // View navigation
  function switchView(viewId) {
    state.activeView = viewId;
    document.querySelectorAll('[data-view-panel]').forEach((panel) => {
      panel.classList.toggle('hidden', panel.getAttribute('data-view-panel') !== viewId);
    });

    document.querySelectorAll('.nav-item[data-nav-target]').forEach((btn) => {
      if (btn.getAttribute('data-nav-target') === viewId) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    if (topbarViewLabel) {
      topbarViewLabel.textContent = VIEW_LABELS[viewId] || 'Home';
    }
    if (viewId === 'settings') {
      resetClearConfirm();
    }
    closeDrawer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showCreateStart() {
    clearApiErrors();
    createStartScreen?.classList.remove('hidden');
    createWorkflowShell?.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showCreateWorkflow(stepNum = 1) {
    createStartScreen?.classList.add('hidden');
    createWorkflowShell?.classList.remove('hidden');
    goToStep(stepNum);
  }

  // Stepper navigation
  function goToStep(stepNum) {
    if (stepNum === 3 && !state.hasGenerated) return;
    state.currentStep = stepNum;

    document.querySelectorAll('[data-step-panel]').forEach((panel) => {
      const panelStep = Number(panel.getAttribute('data-step-panel'));
      panel.classList.toggle('hidden', panelStep !== stepNum);
    });

    document.querySelectorAll('[data-goto-step]').forEach((btn) => {
      const btnStep = Number(btn.getAttribute('data-goto-step'));
      const num = btn.querySelector('.step-num');
      const txt = btn.querySelector('.step-text');
      const isCurrent = btnStep === stepNum;
      const isDone = btnStep < stepNum || (btnStep === 3 && state.hasGenerated);

      if (num) {
        num.className = isCurrent
          ? 'step-num flex h-6 w-6 items-center justify-center rounded-full border border-amber-bright bg-amber-bright text-[10px] font-medium text-[#080b14]'
          : isDone
            ? 'step-num flex h-6 w-6 items-center justify-center rounded-full border border-amber-cinema/55 bg-amber-cinema/18 text-[10px] font-medium text-amber-bright'
            : 'step-num flex h-6 w-6 items-center justify-center rounded-full border rule-warm text-[10px] text-bone-dim';
      }
      if (txt) {
        txt.className = isCurrent
          ? 'step-text text-bone'
          : isDone
            ? 'step-text text-bone/80'
            : 'step-text text-bone-dim';
      }
    });

    if (stepResultsBtn) {
      stepResultsBtn.disabled = !state.hasGenerated;
      stepResultsBtn.classList.toggle('opacity-50', !state.hasGenerated);
      stepResultsBtn.classList.toggle('cursor-not-allowed', !state.hasGenerated);
      stepResultsBtn.classList.toggle('cursor-pointer', state.hasGenerated);
    }

    if (stepNum === 3) {
      requestAnimationFrame(resizeAllTitleInputs);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Tabs inside Results
  function switchResultTab(tabId) {
    state.activeTab = tabId;
    document.querySelectorAll('[data-result-tab]').forEach((tab) => {
      const active = tab.getAttribute('data-result-tab') === tabId;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.classList.toggle('border-amber-cinema', active);
      tab.classList.toggle('text-bone', active);
      tab.classList.toggle('border-transparent', !active);
      tab.classList.toggle('text-bone-muted', !active);
    });

    document.querySelectorAll('[data-result-panel]').forEach((panel) => {
      panel.classList.toggle('hidden', panel.getAttribute('data-result-panel') !== tabId);
    });
    if (tabId === 'titles') {
      requestAnimationFrame(resizeAllTitleInputs);
    }
  }

  document.querySelector('[role="tablist"]')?.addEventListener('keydown', (e) => {
    const tabs = Array.from(document.querySelectorAll('[data-result-tab]'));
    const idx = tabs.indexOf(document.activeElement);
    if (idx === -1) return;
    if (e.key === 'ArrowRight') {
      const next = tabs[(idx + 1) % tabs.length];
      next.focus();
      switchResultTab(next.getAttribute('data-result-tab'));
    } else if (e.key === 'ArrowLeft') {
      const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
      prev.focus();
      switchResultTab(prev.getAttribute('data-result-tab'));
    }
  });

  // Format / Tone / Inputs
  function updateCharCount() {
    if (!ideaInput || !ideaCharCount) return;
    ideaCharCount.textContent = String(ideaInput.value.length);
  }

  function showIdeaError(msg) {
    if (ideaErrorText && msg) ideaErrorText.textContent = msg;
    ideaError?.classList.remove('hidden');
    ideaError?.classList.add('flex');
    ideaInput?.setAttribute('aria-invalid', 'true');
  }

  function clearValidationError() {
    ideaError?.classList.add('hidden');
    ideaError?.classList.remove('flex');
    ideaInput?.removeAttribute('aria-invalid');
  }

  function configureFormatStep(mode = 'all') {
    const isFilmOnly = mode === 'film';
    const musicCard = document.querySelector('[data-content-type="music"]');
    if (musicCard) musicCard.classList.toggle('hidden', isFilmOnly);
    if (formatCardsGrid) {
      formatCardsGrid.classList.toggle('md:grid-cols-2', isFilmOnly);
      formatCardsGrid.classList.toggle('md:grid-cols-3', !isFilmOnly);
      formatCardsGrid.classList.toggle('max-w-2xl', isFilmOnly);
    }
    if (formatStepTitle) {
      formatStepTitle.textContent = isFilmOnly
        ? 'Feature film or short film?'
        : 'What are you releasing?';
    }
    if (formatStepSubtitle) {
      formatStepSubtitle.textContent = isFilmOnly
        ? 'Choose the film format that matches your release.'
        : 'Choose the format closest to your project. You can adjust this anytime before generating.';
    }
  }

  function setContentType(typeId) {
    if (state.isGenerating) return;
    const typeConfig = CONTENT_TYPES.find((t) => t.id === typeId);
    if (!typeConfig) return;
    state.contentType = typeId;

    document.querySelectorAll('[data-content-type]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-content-type') === typeId ? 'true' : 'false');
    });

    if (briefSelectedFormat) briefSelectedFormat.textContent = typeConfig.label;
    if (ideaInput) ideaInput.placeholder = typeConfig.placeholder;
    if (audienceInput) audienceInput.placeholder = typeConfig.defaultAudience;

    if (starterChipsContainer) {
      starterChipsContainer.innerHTML = '';
      typeConfig.examples.forEach((example, idx) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.setAttribute('data-example-text', example);
        chip.className =
          'focus-ring cursor-pointer rounded-md border rule-warm bg-bone/[0.02] px-2.5 py-1 font-mono text-[10.5px] text-bone-muted transition-colors hover:border-amber-cinema/45 hover:text-amber-bright';
        chip.textContent = `Idea 0${idx + 1}`;
        starterChipsContainer.appendChild(chip);
      });
    }
  }

  function setTone(toneId) {
    if (state.isGenerating) return;
    if (!TONES.some((t) => t.id === toneId)) return;
    state.tone = toneId;

    document.querySelectorAll('[data-tone]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-tone') === toneId ? 'true' : 'false');
    });
  }

  function setLanguage(langId) {
    if (!LANGUAGES.some((l) => l.id === langId)) return;
    state.language = langId;
    if (languageSelect && languageSelect.value !== langId) {
      languageSelect.value = langId;
    }
  }

  function updateDescriptionWordCount() {
    if (!descriptionWords || !descriptionInput) return;
    const words = descriptionInput.value.trim().split(/\s+/).filter(Boolean).length;
    descriptionWords.textContent = `${words} words`;
  }

  function autoSizeTextarea(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }

  function resizeAllTitleInputs() {
    titlesList?.querySelectorAll('[data-title-textarea]').forEach((el) => {
      autoSizeTextarea(el);
    });
  }

  function renderTitles() {
    if (!titlesList) return;
    titlesList.innerHTML = '';

    state.pack.titles.forEach((item, idx) => {
      const len = item.text.length;
      const pct = Math.min(100, Math.round((len / 75) * 100));

      const row = document.createElement('div');
      row.className = 'flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:py-5';

      const left = document.createElement('div');
      left.className = 'flex min-w-0 flex-1 items-start gap-2.5 sm:gap-3.5';

      const num = document.createElement('span');
      num.className = 'mt-1.5 shrink-0 font-mono text-[11px] text-amber-cinema sm:mt-2';
      num.textContent = `0${idx + 1}`;

      const inputWrap = document.createElement('div');
      inputWrap.className = 'min-w-0 flex-1';

      const titleInput = document.createElement('textarea');
      titleInput.rows = 1;
      titleInput.value = item.text;
      titleInput.setAttribute('data-title-textarea', '');
      titleInput.setAttribute('aria-label', `Editable title ${idx + 1}`);
      titleInput.className =
        'block w-full resize-none overflow-hidden whitespace-normal break-words rounded-md border border-transparent bg-transparent px-1.5 py-1 font-serif-display text-[20px] leading-[1.28] text-bone transition-colors hover:border-white/15 focus:border-amber-bright/65 focus:bg-inset focus:outline-none sm:px-2 sm:text-[23px] sm:leading-snug';

      const metaRow = document.createElement('div');
      metaRow.className = 'mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 px-1.5 sm:px-2';

      const angle = document.createElement('span');
      angle.className = 'font-mono text-[10px] tracking-[0.1em] text-bone-muted uppercase';
      angle.textContent = item.angle;

      const meterWrap = document.createElement('span');
      meterWrap.className = 'inline-flex items-center gap-2 font-mono text-[10px] text-bone-dim';

      const track = document.createElement('span');
      track.className = 'h-1 w-12 overflow-hidden rounded-full bg-bone/10';
      const fill = document.createElement('span');
      fill.className = 'block h-full rounded-full bg-amber-cinema/75 transition-all';
      fill.style.width = `${pct}%`;
      track.appendChild(fill);

      const countSpan = document.createElement('span');
      countSpan.textContent = `${len} ch`;
      meterWrap.append(track, countSpan);
      metaRow.append(angle, meterWrap);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.setAttribute('data-copy-title-index', String(idx));
      copyBtn.className =
        'btn-base btn-secondary btn-sm h-9 w-full shrink-0 hover:border-amber-cinema/45 hover:text-amber-bright sm:ml-2 sm:h-8 sm:w-auto';
      copyBtn.innerHTML = `${COPY_ICON_SVG}${CHECK_ICON_SVG}<span data-copy-label>Copy</span>`;

      titleInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          titleInput.blur();
        }
      });

      titleInput.addEventListener('input', () => {
        const cleaned = titleInput.value.replace(/\r?\n/g, ' ');
        if (cleaned !== titleInput.value) titleInput.value = cleaned;
        state.pack.titles[idx].text = cleaned;
        const newLen = cleaned.length;
        countSpan.textContent = `${newLen} ch`;
        fill.style.width = `${Math.min(100, Math.round((newLen / 75) * 100))}%`;
        autoSizeTextarea(titleInput);
      });

      inputWrap.append(titleInput, metaRow);
      left.append(num, inputWrap);
      row.append(left, copyBtn);
      titlesList.appendChild(row);
    });

    requestAnimationFrame(resizeAllTitleInputs);
  }

  function renderHashtags() {
    if (!hashtagsList) return;
    hashtagsList.innerHTML = '';

    state.pack.hashtags.forEach((tag, idx) => {
      const wrap = document.createElement('span');
      wrap.className =
        'inline-flex max-w-full items-center overflow-hidden rounded-md border rule-warm bg-inset transition-colors hover:border-amber-cinema/45';

      const copyChip = document.createElement('button');
      copyChip.type = 'button';
      copyChip.setAttribute('data-copy-tag', tag);
      copyChip.title = `Click to copy ${tag}`;
      copyChip.className =
        'focus-ring min-w-0 cursor-pointer break-all px-3 py-2 font-mono text-[11.5px] text-bone/85 transition-colors hover:bg-amber-cinema/12 hover:text-amber-bright sm:py-1.5';
      copyChip.textContent = tag;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.setAttribute('data-remove-tag', String(idx));
      removeBtn.setAttribute('aria-label', `Remove ${tag}`);
      removeBtn.className =
        'focus-ring shrink-0 cursor-pointer border-l rule-warm px-2.5 py-2 font-mono text-[11px] text-bone-dim transition-colors hover:bg-[#fda4af]/15 hover:text-[#fecdd3] sm:px-2 sm:py-1.5';
      removeBtn.textContent = '×';

      wrap.append(copyChip, removeBtn);
      hashtagsList.appendChild(wrap);
    });

    const count = state.pack.hashtags.length;
    if (hashtagsCount) hashtagsCount.textContent = `${count} tags`;
    if (tabHashtagsCount) tabHashtagsCount.textContent = `(${count})`;
  }

  function renderVisualDirection() {
    const dir = VISUAL_DIRECTIONS[state.contentType] || VISUAL_DIRECTIONS.music;
    if (visualImg) visualImg.src = dir.image;
    if (visualCaption) visualCaption.textContent = dir.caption;
    if (visualAspect) visualAspect.textContent = dir.aspect;
    if (visualLighting) visualLighting.textContent = dir.lighting;
    if (visualThumbnail) visualThumbnail.textContent = dir.thumbnailCue;

    if (visualPalette) {
      visualPalette.innerHTML = '';
      dir.palette.forEach((swatch) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-copy-tag', swatch.hex);
        btn.className =
          'focus-ring flex cursor-pointer items-center gap-2.5 rounded-md border rule-warm bg-inset p-2.5 text-left transition-colors hover:border-amber-cinema/45';

        const dot = document.createElement('span');
        dot.className = 'h-6 w-6 shrink-0 rounded border border-bone/15';
        dot.style.backgroundColor = swatch.hex;

        const info = document.createElement('span');
        info.className = 'min-w-0';

        const nameEl = document.createElement('span');
        nameEl.className = 'block truncate text-[11px] font-medium text-bone';
        nameEl.textContent = swatch.name;

        const hexEl = document.createElement('span');
        hexEl.className = 'block font-mono text-[10px] text-bone-dim';
        hexEl.textContent = swatch.hex;

        info.append(nameEl, hexEl);
        btn.append(dot, info);
        visualPalette.appendChild(btn);
      });
    }
  }

  function renderResultsHeader() {
    const typeConfig = CONTENT_TYPES.find((t) => t.id === state.contentType) || CONTENT_TYPES[0];
    const toneLabel = TONES.find((t) => t.id === state.tone)?.label || 'Cinematic';
    const langLabel = LANGUAGES.find((l) => l.id === state.language)?.label || 'English';
    const aud = (audienceInput?.value || '').trim() || typeConfig.defaultAudience;

    if (outputTypeLabel) outputTypeLabel.textContent = typeConfig.cardTitle;
    if (outputToneLabel) outputToneLabel.textContent = toneLabel;
    if (outputLanguageLabel) outputLanguageLabel.textContent = langLabel;
    if (outputAudienceLabel) outputAudienceLabel.textContent = aud;
  }

  function renderFullPack() {
    renderResultsHeader();
    renderTitles();
    if (descriptionInput) {
      descriptionInput.value = state.pack.description;
      updateDescriptionWordCount();
    }
    renderHashtags();
    renderVisualDirection();
  }

  function setLoadingUI(isLoading) {
    state.isGenerating = isLoading;

    const idleLabel = generateBtn?.querySelector('[data-btn-idle]');
    const loadingLabel = generateBtn?.querySelector('[data-btn-loading]');
    if (generateBtn) generateBtn.disabled = isLoading;
    if (regenerateBtn) {
      regenerateBtn.disabled = isLoading;
      const regenIcon = regenerateBtn.querySelector('svg');
      regenIcon?.classList.toggle('animate-spin', isLoading);
    }

    if (isLoading) {
      idleLabel?.classList.remove('inline-flex');
      idleLabel?.classList.add('hidden');
      loadingLabel?.classList.remove('hidden');
      loadingLabel?.classList.add('inline-flex');
      if (state.currentStep === 3) {
        outputPanel?.classList.add('is-generating');
      }
    } else {
      loadingLabel?.classList.remove('inline-flex');
      loadingLabel?.classList.add('hidden');
      idleLabel?.classList.remove('hidden');
      idleLabel?.classList.add('inline-flex');
      outputPanel?.classList.remove('is-generating');
    }
  }

  async function triggerGenerate({ alternate = false } = {}) {
    if (state.isGenerating) return;

    const rawIdea = (ideaInput?.value || '').trim();
    if (!rawIdea) {
      showIdeaError('Please write a short idea or pick an example above before generating.');
      ideaInput?.focus();
      return;
    }
    if (rawIdea.length < 5) {
      showIdeaError('Please enter at least 5 characters so Gemini has enough context.');
      ideaInput?.focus();
      return;
    }

    clearValidationError();
    clearApiErrors();
    setLoadingUI(true);

    const errorTarget = state.currentStep === 3 ? 'output' : 'brief';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contentType: state.contentType,
          tone: state.tone,
          language: state.language,
          idea: rawIdea,
          audience: (audienceInput?.value || '').trim(),
          regenerate: alternate,
          avoidTitles: alternate ? state.pack.titles.map((t) => t.text).filter(Boolean) : [],
        }),
        signal: controller.signal,
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const message =
          payload?.error || 'Could not generate release content right now. Please try again.';
        showApiError(message, errorTarget);
        return;
      }

      if (
        !Array.isArray(payload?.titles) ||
        payload.titles.length === 0 ||
        typeof payload?.description !== 'string' ||
        !Array.isArray(payload?.hashtags)
      ) {
        showApiError('Received an incomplete response from the server. Please try again.', errorTarget);
        return;
      }

      state.pack = clonePack(payload);
      state.hasGenerated = true;
      renderFullPack();

      if (outputStatusLine) {
        outputStatusLine.textContent = alternate
          ? 'Fresh variation generated with Gemini. Edit any field freely before copying.'
          : 'Generated with Gemini. Click any title, description, or hashtag to edit directly before copying.';
      }

      if (state.currentStep !== 3) {
        goToStep(3);
        switchResultTab('titles');
      }

      showToast(alternate ? 'Fresh variations generated' : 'Release pack ready');
    } catch (err) {
      if (err?.name === 'AbortError') {
        showApiError('The request timed out. Please try again.', errorTarget);
      } else {
        showApiError('Network error — could not reach the generation endpoint.', errorTarget);
      }
    } finally {
      clearTimeout(timeoutId);
      setLoadingUI(false);
    }
  }

  function renderProjectsUI() {
    const count = state.projects.length;
    if (settingsSavedCount) settingsSavedCount.textContent = String(count);

    // Compact sidebar recent list — ONLY shown when real user projects exist
    if (recentSectionEl && recentListEl) {
      recentSectionEl.classList.toggle('hidden', count === 0);
      recentListEl.innerHTML = '';

      state.projects.slice(0, 3).forEach((project) => {
        const meta = TYPE_META[project.contentType] || TYPE_META.music;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-load-project', project.id);
        btn.className =
          'group flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-left transition-colors duration-150 hover:bg-bone/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-cinema/60';

        const iconWrap = document.createElement('span');
        iconWrap.className = `flex h-5 w-5 shrink-0 items-center justify-center rounded border ${meta.badgeCls}`;
        iconWrap.innerHTML = meta.iconSvg;

        const titleSpan = document.createElement('span');
        titleSpan.className = 'min-w-0 flex-1 truncate text-[12px] font-medium text-bone/85 group-hover:text-bone';
        titleSpan.textContent = project.title;

        btn.append(iconWrap, titleSpan);
        recentListEl.appendChild(btn);
      });
    }

    // My Projects grid (real saves only)
    if (libraryGridEl) {
      libraryGridEl.innerHTML = '';
      if (count === 0) {
        const emptyCard = document.createElement('div');
        emptyCard.className = 'surface-card col-span-full px-6 py-10 text-center';
        emptyCard.innerHTML =
          '<p class="font-serif-display text-2xl text-bone">No saved projects yet.</p>' +
          '<p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-bone-muted">Start a project from Home and click Save to keep it here, or try one of the labeled example briefs below.</p>' +
          '<button type="button" data-action="new-brief" class="btn-base btn-primary btn-sm mt-5 h-9 px-4">New Project</button>';
        libraryGridEl.appendChild(emptyCard);
        return;
      }

      state.projects.forEach((item) => {
        const meta = TYPE_META[item.contentType] || TYPE_META.music;
        const langLabel = LANGUAGES.find((l) => l.id === item.language)?.label || 'English';
        const displayTime = formatRelativeTime(item.savedAt, item.updatedAt || 'Saved');

        const card = document.createElement('article');
        card.className =
          'surface-card flex flex-col justify-between p-4 transition-colors duration-150 hover:border-amber-cinema/40 sm:p-6';

        const top = document.createElement('div');
        const headRow = document.createElement('div');
        headRow.className = 'mb-3.5 flex items-center justify-between gap-2 sm:mb-4';

        const badge = document.createElement('span');
        badge.className = `inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${meta.badgeCls}`;
        badge.innerHTML = `${meta.iconSvg}<span>${meta.label}</span>`;

        const time = document.createElement('span');
        time.className = 'font-mono text-[10px] text-bone-dim';
        time.textContent = displayTime;
        headRow.append(badge, time);

        const h3 = document.createElement('h3');
        h3.className = 'break-words font-serif-display text-2xl leading-tight text-bone';
        h3.textContent = item.title;

        const desc = document.createElement('p');
        desc.className = 'mt-2.5 line-clamp-3 break-words text-sm leading-relaxed text-bone-muted';
        desc.textContent = item.idea;

        top.append(headRow, h3, desc);

        const footer = document.createElement('div');
        footer.className = 'mt-5 flex flex-wrap items-center justify-between gap-2 border-t rule-warm pt-4 sm:mt-6';

        const metaChip = document.createElement('span');
        metaChip.className = 'font-mono text-[10px] tracking-[0.08em] text-bone-dim uppercase';
        metaChip.textContent = `${item.tone} · ${langLabel}`;

        const actions = document.createElement('div');
        actions.className = 'flex items-center gap-3';

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.setAttribute('data-delete-project', item.id);
        delBtn.setAttribute('aria-label', `Delete ${item.title}`);
        delBtn.className =
          'focus-ring cursor-pointer rounded px-1 py-0.5 font-mono text-[10.5px] uppercase text-bone-dim transition-colors hover:text-[#fda4af]';
        delBtn.textContent = 'Delete';

        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.setAttribute('data-load-project', item.id);
        openBtn.className =
          'focus-ring inline-flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 font-mono text-[10.5px] font-medium text-amber-bright transition-colors hover:text-bone';
        openBtn.textContent = 'Open →';

        actions.append(delBtn, openBtn);
        footer.append(metaChip, actions);
        card.append(top, footer);
        libraryGridEl.appendChild(card);
      });
    }
  }

  function resetBrief() {
    if (ideaInput) ideaInput.value = '';
    if (audienceInput) audienceInput.value = '';
    setTone(settings.defaultTone);
    setLanguage(settings.defaultLanguage);
    updateCharCount();
    clearValidationError();
    clearApiErrors();
  }

  function openProjectData(project, { isExample = false } = {}) {
    clearApiErrors();
    clearValidationError();
    setContentType(project.contentType);
    setTone(project.tone);
    setLanguage(project.language || settings.defaultLanguage);
    if (ideaInput) {
      ideaInput.value = project.idea || '';
      updateCharCount();
    }
    if (audienceInput) {
      audienceInput.value = project.audience || '';
    }

    switchView('create');

    if (isExample) {
      state.hasGenerated = false;
      showCreateWorkflow(2);
      setTimeout(() => ideaInput?.focus(), 120);
      showToast(`${project.title} example loaded — click Generate when ready`);
      return;
    }

    // Restore saved output pack directly without calling Gemini again
    const hasSavedPack =
      project.pack &&
      Array.isArray(project.pack.titles) &&
      project.pack.titles.length > 0 &&
      typeof project.pack.description === 'string';

    if (hasSavedPack) {
      state.pack = clonePack(project.pack);
      state.hasGenerated = true;
      renderFullPack();
      if (outputStatusLine) {
        outputStatusLine.textContent = 'Restored from My Projects. Edit freely or click Regenerate for a fresh variation.';
      }
      showCreateWorkflow(3);
      switchResultTab('titles');
      showToast(`Opened “${project.title}”`);
    } else {
      state.hasGenerated = false;
      showCreateWorkflow(2);
      showToast(`Loaded brief “${project.title}” — click Generate to create content`);
    }
  }

  function resetClearConfirm() {
    clearAllBtn?.classList.remove('hidden');
    clearConfirmGroup?.classList.add('hidden');
    clearConfirmGroup?.classList.remove('flex');
  }

  // Click delegation
  document.addEventListener('click', async (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const navHome = target.closest('[data-nav-home]');
    if (navHome) {
      event.preventDefault();
      switchView('create');
      showCreateStart();
      return;
    }

    const startChoice = target.closest('[data-start-choice]');
    if (startChoice) {
      const choice = startChoice.getAttribute('data-start-choice');
      const switchingCategory =
        (choice === 'music' && state.contentType !== 'music') ||
        (choice === 'film' && state.contentType === 'music');

      if (switchingCategory || state.hasGenerated) {
        resetBrief();
        state.hasGenerated = false;
      }

      if (choice === 'music') {
        configureFormatStep('all');
        setContentType('music');
        switchView('create');
        showCreateWorkflow(2);
        setTimeout(() => ideaInput?.focus(), 120);
      } else {
        configureFormatStep('film');
        setContentType('film');
        switchView('create');
        showCreateWorkflow(1);
      }
      return;
    }

    const navBtn = target.closest('[data-nav-target]');
    if (navBtn) {
      const view = navBtn.getAttribute('data-nav-target');
      switchView(view);
      if (view === 'create') {
        showCreateStart();
      }
      return;
    }

    const newBriefBtn = target.closest('[data-action="new-brief"]');
    if (newBriefBtn) {
      resetBrief();
      state.hasGenerated = false;
      switchView('create');
      showCreateStart();
      showToast('Ready to start a new project');
      return;
    }

    const backStartBtn = target.closest('[data-action="back-to-start"]');
    if (backStartBtn) {
      showCreateStart();
      return;
    }

    const stepBtn = target.closest('[data-goto-step]');
    if (stepBtn) {
      const s = Number(stepBtn.getAttribute('data-goto-step'));
      if (s === 1) {
        if (state.contentType === 'music') {
          showCreateStart();
        } else {
          configureFormatStep('film');
          goToStep(1);
        }
        return;
      }
      if (!stepBtn.disabled) goToStep(s);
      return;
    }

    const typeBtn = target.closest('[data-content-type]');
    if (typeBtn) {
      setContentType(typeBtn.getAttribute('data-content-type'));
      if (state.currentStep === 1 && !state.isGenerating) {
        setTimeout(() => {
          goToStep(2);
          setTimeout(() => ideaInput?.focus(), 80);
        }, 160);
      }
      return;
    }

    const toneBtn = target.closest('[data-tone]');
    if (toneBtn) {
      setTone(toneBtn.getAttribute('data-tone'));
      return;
    }

    const tabBtn = target.closest('[data-result-tab]');
    if (tabBtn) {
      switchResultTab(tabBtn.getAttribute('data-result-tab'));
      return;
    }

    const exampleBtn = target.closest('[data-example-text]');
    if (exampleBtn && ideaInput) {
      ideaInput.value = exampleBtn.getAttribute('data-example-text') || '';
      updateCharCount();
      clearValidationError();
      clearApiErrors();
      ideaInput.focus();
      showToast('Example idea added');
      return;
    }

    const audChip = target.closest('[data-audience-chip]');
    if (audChip && audienceInput) {
      audienceInput.value = audChip.getAttribute('data-audience-chip') || '';
      audienceInput.focus();
      return;
    }

    const copyTitleBtn = target.closest('[data-copy-title-index]');
    if (copyTitleBtn) {
      const idx = Number(copyTitleBtn.getAttribute('data-copy-title-index'));
      const text = state.pack.titles[idx]?.text || '';
      if (await copyToClipboard(text)) {
        flashCopyButton(copyTitleBtn, 'Copied');
        showToast('Title copied');
      }
      return;
    }

    const copyBtn = target.closest('[data-copy-btn]');
    if (copyBtn) {
      let value = '';
      if (copyBtn === copyDescriptionBtn) {
        value = descriptionInput?.value || state.pack.description;
      } else if (copyBtn === copyHashtagsBtn) {
        value = state.pack.hashtags.join(' ');
      }
      const kind = copyBtn.getAttribute('data-copy-kind') || 'Copied';
      if (await copyToClipboard(value)) {
        flashCopyButton(copyBtn, 'Copied');
        showToast(kind);
      }
      return;
    }

    const tagBtn = target.closest('[data-copy-tag]');
    if (tagBtn) {
      const tag = tagBtn.getAttribute('data-copy-tag') || '';
      if (await copyToClipboard(tag)) {
        showToast(`Copied ${tag}`);
      }
      return;
    }

    const removeTagBtn = target.closest('[data-remove-tag]');
    if (removeTagBtn) {
      const idx = Number(removeTagBtn.getAttribute('data-remove-tag'));
      state.pack.hashtags.splice(idx, 1);
      renderHashtags();
      return;
    }

    const loadProjectBtn = target.closest('[data-load-project]');
    if (loadProjectBtn) {
      const id = loadProjectBtn.getAttribute('data-load-project');
      const project = state.projects.find((p) => p.id === id);
      if (project) openProjectData(project);
      return;
    }

    const loadExampleBtn = target.closest('[data-load-example]');
    if (loadExampleBtn) {
      const id = loadExampleBtn.getAttribute('data-load-example');
      const example = INITIAL_LIBRARY.find((p) => p.id === id);
      if (example) openProjectData(example, { isExample: true });
      return;
    }

    const deleteProjectBtn = target.closest('[data-delete-project]');
    if (deleteProjectBtn) {
      const id = deleteProjectBtn.getAttribute('data-delete-project');
      state.projects = state.projects.filter((p) => p.id !== id);
      persistProjects();
      renderProjectsUI();
      showToast('Project deleted');
    }
  });

  // Direct listeners
  stepToBriefBtn?.addEventListener('click', () => {
    goToStep(2);
    setTimeout(() => ideaInput?.focus(), 120);
  });

  briefBackBtn?.addEventListener('click', () => {
    if (state.contentType === 'music') {
      showCreateStart();
    } else {
      configureFormatStep('film');
      goToStep(1);
    }
  });

  editBriefBtn?.addEventListener('click', () => {
    clearApiErrors();
    goToStep(2);
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    triggerGenerate();
  });

  ideaInput?.addEventListener('input', () => {
    updateCharCount();
    if (ideaInput.value.trim().length > 0) {
      clearValidationError();
      clearApiErrors();
    }
  });

  ideaInput?.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      triggerGenerate();
    }
  });

  languageSelect?.addEventListener('change', () => {
    state.language = languageSelect.value;
  });

  descriptionInput?.addEventListener('input', () => {
    state.pack.description = descriptionInput.value;
    updateDescriptionWordCount();
  });

  addTagForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = (addTagInput?.value || '').trim().replace(/\s+/g, '');
    if (!raw) return;
    const tag = raw.startsWith('#') ? raw : `#${raw}`;
    if (!state.pack.hashtags.includes(tag)) {
      state.pack.hashtags.push(tag);
      renderHashtags();
      showToast(`Added ${tag}`);
    }
    if (addTagInput) addTagInput.value = '';
  });

  clearBtn?.addEventListener('click', () => {
    resetBrief();
    ideaInput?.focus();
    showToast('Brief cleared');
  });

  regenerateBtn?.addEventListener('click', () => {
    triggerGenerate({ alternate: true });
  });

  saveLibraryBtn?.addEventListener('click', () => {
    const typeLabel = CONTENT_TYPES.find((t) => t.id === state.contentType)?.label || 'Music';
    const toneLabel = TONES.find((t) => t.id === state.tone)?.label || 'Cinematic';
    const rawIdea = (ideaInput?.value || '').trim();
    const idea =
      rawIdea ||
      `${typeLabel} creative release brief crafted with a ${toneLabel.toLowerCase()} tone.`;
    const shortTitle =
      rawIdea.length > 0
        ? rawIdea.length > 40
          ? `${rawIdea.slice(0, 40).trim()}…`
          : rawIdea
        : `${typeLabel} — ${toneLabel} Release`;

    const savedAt = new Date().toISOString();
    const entry = {
      id: `saved-${Date.now()}`,
      title: shortTitle,
      contentType: state.contentType,
      tone: state.tone,
      audience: (audienceInput?.value || '').trim(),
      language: state.language,
      idea,
      savedAt,
      pack: clonePack({
        titles: state.pack.titles,
        description: descriptionInput?.value ?? state.pack.description,
        hashtags: state.pack.hashtags,
      }),
    };

    state.projects = [entry, ...state.projects];
    persistProjects();
    renderProjectsUI();
    showToast('Saved to My Projects');
  });

  copyAllBtn?.addEventListener('click', async () => {
    const titlesBlock = state.pack.titles
      .map((t, i) => `${i + 1}. ${t.text}`)
      .join('\n');
    const fullPack = [
      'YOUTUBE TITLES',
      titlesBlock,
      '',
      'DESCRIPTION',
      descriptionInput?.value || state.pack.description,
      '',
      'HASHTAGS',
      state.pack.hashtags.join(' '),
    ].join('\n');

    if (await copyToClipboard(fullPack)) {
      flashCopyButton(copyAllBtn, 'Copied All');
      showToast('Entire pack copied');
    }
  });

  // Settings listeners (persist defaults without clobbering an active brief)
  defaultLangSetting?.addEventListener('change', () => {
    settings.defaultLanguage = defaultLangSetting.value;
    persistSettings();
    if (!state.hasGenerated && !(ideaInput?.value || '').trim()) {
      setLanguage(settings.defaultLanguage);
    }
    showToast('Default language saved');
  });

  defaultToneSetting?.addEventListener('change', () => {
    settings.defaultTone = defaultToneSetting.value;
    persistSettings();
    if (!state.hasGenerated && !(ideaInput?.value || '').trim()) {
      setTone(settings.defaultTone);
    }
    showToast('Default mood saved');
  });

  clearAllBtn?.addEventListener('click', () => {
    if (state.projects.length === 0) {
      showToast('No saved projects to clear');
      return;
    }
    clearAllBtn.classList.add('hidden');
    clearConfirmGroup?.classList.remove('hidden');
    clearConfirmGroup?.classList.add('flex');
  });

  cancelClearBtn?.addEventListener('click', resetClearConfirm);

  confirmClearBtn?.addEventListener('click', () => {
    state.projects = [];
    persistProjects();
    renderProjectsUI();
    resetClearConfirm();
    showToast('All saved projects cleared');
  });

  // Initial sync
  if (defaultLangSetting) defaultLangSetting.value = settings.defaultLanguage;
  if (defaultToneSetting) defaultToneSetting.value = settings.defaultTone;
  setTone(settings.defaultTone);
  setLanguage(settings.defaultLanguage);
  updateCharCount();
  renderProjectsUI();

  window.addEventListener('resize', () => {
    if (state.currentStep === 3 && state.activeTab === 'titles') {
      resizeAllTitleInputs();
    }
  });
}
