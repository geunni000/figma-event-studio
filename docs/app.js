import {
  extractSceneGraph,
  buildFigmaSvg,
  buildCombinedPcMoFigmaSvg,
  buildCombinedPcMoPluginPayload,
  renderSceneToPngBlob,
} from './figma-bridge.js?v=40';
import {
  CLIENT_SAMPLE_SPECS,
  generateLocalClientPage,
  fetchFigmaClientDirect,
  testFigmaTokenDirect,
  callAiClientDirect,
  generateAiImageDirect,
  buildSamsungKvCompositionHint,
  getMoodArtDirectionHint,
  refineNoticeGroupsDirect,
} from './client-engine.js?v=40';
import { composeWithTdsComponents, extractNoticeGroupsFromSpec, extractEventBnFromSpec } from './tds-components.js?v=40';
import { renderBlueprintToHtml } from './module-renderer.js?v=40';

const STORAGE_KEY = 'figma_event_studio_settings_v1';
const AUTOSAVE_KEY = 'figma_event_studio_autosave_v10';
const PROJECTS_KEY = 'figma_event_studio_projects_v1';
const THEME_KEY = 'figma_event_studio_theme_v1';
const AUTH_KEY = 'figma_event_studio_auth_v1';
const AUTH_SALT = 'tds-studio-gate-2026:';
const AUTH_HASH_HEX = 'b586343a291f2c19bc972eb03121228dc49161144d7686d818e2a13c8549e03b';

function sha256Fallback(ascii) {
  const rightRotate = (v, a) => (v >>> a) | (v << (32 - a));
  const maxWord = Math.pow(2, 32);
  let result = '';
  const words = [];
  const bytes = new TextEncoder().encode(ascii);
  const asciiBitLength = bytes.length * 8;
  const hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  for (let i = 0; i < bytes.length; i++) {
    words[i >> 2] |= bytes[i] << (((3 - i) % 4) * 8);
  }
  words[bytes.length >> 2] |= 0x80 << (((3 - bytes.length) % 4) * 8);
  words[(((bytes.length + 8) >> 6) << 4) + 15] = asciiBitLength;
  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i] | 0
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

async function hashPasscode(raw) {
  const input = `${AUTH_SALT}${raw}`;
  try {
    if (window.crypto?.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {}
  return sha256Fallback(input);
}

function setupAuthGate() {
  const form = $('authLockForm');
  const input = $('authPasswordInput');
  const errEl = $('authErrorMsg');
  const rememberChk = $('chkAuthRemember');

  const unlock = () => {
    document.documentElement.dataset.authUnlocked = '1';
    errEl?.classList.add('hidden');
    if (input) input.value = '';
    if (state.currentHtml) {
      requestAnimationFrame(() => applyZoom());
    }
  };

  const lock = () => {
    try {
      localStorage.removeItem(AUTH_KEY);
      sessionStorage.removeItem(AUTH_KEY);
    } catch {}
    delete document.documentElement.dataset.authUnlocked;
    errEl?.classList.add('hidden');
    if (input) {
      input.value = '';
      setTimeout(() => input.focus(), 40);
    }
  };

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const val = input?.value || '';
    const digest = await hashPasscode(val);
    if (digest === AUTH_HASH_HEX) {
      try {
        if (rememberChk?.checked) {
          localStorage.setItem(AUTH_KEY, AUTH_HASH_HEX);
        } else {
          sessionStorage.setItem(AUTH_KEY, AUTH_HASH_HEX);
        }
      } catch {}
      unlock();
    } else {
      errEl?.classList.remove('hidden');
      form.classList.remove('is-shake');
      void form.offsetWidth;
      form.classList.add('is-shake');
      input?.select();
    }
  });

  $('btnLockStudio')?.addEventListener('click', () => {
    lock();
  });
}

const state = {
  backendAvailable: false,
  samples: [],
  savedProjects: loadSavedProjects(),
  priority: 'pc', // 'pc' | 'mo' (제작 우선순위)
  viewMode: 'pc', // 'pc' | 'mo' | 'both' (현재 캔버스 보기 모드)
  layoutMode: 'pc-full', // 'pc-full' | 'pc-boxed'
  canvasWidth: 1920,
  contentWidth: 1180,
  includeGnb: true,
  includeEventBn: true,
  includeNotice: true,
  includeFooter: true,
  includeSticky: true,
  stickyStyle: 'split',
  kvPlacement: 'bg-seamless', // 'bg-seamless' | 'bg-blend' | 'card-box'
  kvTextAlign: 'left', // 'left' | 'right' | 'top' | 'center'
  kvTextTone: 'auto', // 'auto' | 'dark' | 'light'
  kvImgPos: 'center', // 'top' | 'center' | 'bottom'
  kvImgFit: 'cover', // 'cover' | 'contain'
  customNoticeGroups: null,
  customEventBn: null,
  generateAiImages: true,
  activeRefRole: 'visual', // 'visual' | 'mood' | 'ui'
  referenceImages: [], // max 5: [{ id, role, dataUrl }]
  referenceImageDataUrl: null, // backward-compat primary ref
  lockColorPalette: false,
  colorPalette: {
    primary: '#3617CE',
    accent: '#FF404E',
    tint: '#F5F5F5',
    dark: '#0F005B',
  },
  selectMode: true,
  selectedSection: null, // { key, index, label }
  selectedIframeId: 'previewIframe',
  inlineEditActive: false,
  domDirty: false,
  activeInlineEl: null,
  zoom: 'fit',
  showGuide: true,
  mood: 'AI 자유 제안',
  rawBodyHtml: '',
  currentHtml: '',
  currentPcHtml: '',
  currentMoHtml: '',
  currentConcept: null,
  currentBlueprint: null,
  currentImages: {},
  currentEngine: 'local',
  currentTitle: 'AI Event Promotion',
  previewImageUrl: null,
  lastScene: null,
  serverDefaults: null,
  settings: loadSettings(),
};

function loadSavedProjects() {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistSavedProjects() {
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(state.savedProjects.slice(0, 15)));
  } catch {}
}

function getCurrentProjectSnapshot() {
  return {
    version: '1.0',
    app: 'figma-event-studio',
    savedAt: new Date().toISOString(),
    title: state.currentTitle,
    figmaUrl: $('figmaUrlInput')?.value?.trim() || '',
    specText: $('specTextarea')?.value || '',
    priority: state.priority,
    viewMode: state.viewMode,
    layoutMode: state.layoutMode,
    canvasWidth: state.canvasWidth,
    contentWidth: state.contentWidth,
    includeGnb: state.includeGnb,
    includeEventBn: state.includeEventBn,
    includeNotice: state.includeNotice,
    includeFooter: state.includeFooter,
    includeSticky: state.includeSticky,
    stickyStyle: state.stickyStyle,
    kvPlacement: state.kvPlacement,
    kvTextAlign: state.kvTextAlign,
    kvTextTone: state.kvTextTone,
    kvImgPos: state.kvImgPos,
    kvImgFit: state.kvImgFit,
    customNoticeGroups: state.customNoticeGroups,
    customEventBn: state.customEventBn,
    mood: state.mood,
    customPrompt: $('customPromptInput')?.value || '',
    concept: state.currentConcept,
    blueprint: state.currentBlueprint,
    engine: state.currentEngine,
    html: state.rawBodyHtml || state.currentHtml,
  };
}

function saveAutosave() {
  try {
    if (!state.currentHtml && !$('specTextarea')?.value?.trim()) return;
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(getCurrentProjectSnapshot()));
  } catch {}
}

function loadAutosave() {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function applyProjectSnapshot(snap, silent = false) {
  if (!snap) return;
  state.currentTitle = snap.title || 'AI Event Promotion';
  state.priority = snap.priority || 'pc';
  state.viewMode = snap.viewMode || state.priority;
  state.layoutMode = snap.layoutMode === 'pc-boxed' ? 'pc-boxed' : 'pc-full';
  state.canvasWidth = state.viewMode === 'mo' ? 720 : 1920;
  state.contentWidth = state.viewMode === 'mo' ? 720 : 1180;
  state.includeGnb = snap.includeGnb !== undefined ? snap.includeGnb : true;
  state.includeEventBn = snap.includeEventBn !== undefined ? snap.includeEventBn : true;
  state.includeNotice = snap.includeNotice !== undefined ? snap.includeNotice : true;
  state.includeFooter = snap.includeFooter !== undefined ? snap.includeFooter : true;
  state.includeSticky = snap.includeSticky !== undefined ? snap.includeSticky : true;
  state.stickyStyle = snap.stickyStyle || 'split';
  const rawKvPlace = snap.kvPlacement;
  state.kvPlacement = ['bg-seamless', 'bg-blend', 'card-box'].includes(rawKvPlace)
    ? rawKvPlace
    : rawKvPlace === 'background'
    ? 'bg-seamless'
    : ['right', 'left', 'bottom'].includes(rawKvPlace)
    ? 'card-box'
    : 'bg-seamless';
  state.kvTextAlign = ['left', 'right', 'top', 'center'].includes(snap.kvTextAlign)
    ? snap.kvTextAlign
    : rawKvPlace === 'left'
    ? 'right'
    : rawKvPlace === 'bottom'
    ? 'top'
    : 'left';
  state.kvTextTone = ['auto', 'dark', 'light'].includes(snap.kvTextTone) ? snap.kvTextTone : 'auto';
  state.kvImgPos = ['top', 'center', 'bottom'].includes(snap.kvImgPos) ? snap.kvImgPos : 'center';
  state.kvImgFit = snap.kvImgFit === 'contain' ? 'contain' : 'cover';
  state.customNoticeGroups = Array.isArray(snap.customNoticeGroups) ? snap.customNoticeGroups : null;
  state.customEventBn = snap.customEventBn && typeof snap.customEventBn === 'object' ? snap.customEventBn : null;
  state.mood = snap.mood || 'AI 자유 제안';
  state.currentEngine = snap.engine || 'local';
  state.currentBlueprint = snap.blueprint || null;
  state.currentImages = {};

  $('figmaUrlInput').value = snap.figmaUrl || '';
  $('specTextarea').value = snap.specText || '';
  $('customPromptInput').value = snap.customPrompt || '';
  if ($('chkIncludeGnb')) $('chkIncludeGnb').checked = state.includeGnb;
  if ($('chkIncludeEventBn')) $('chkIncludeEventBn').checked = state.includeEventBn;
  if ($('chkIncludeNotice')) $('chkIncludeNotice').checked = state.includeNotice;
  if ($('chkIncludeFooter')) $('chkIncludeFooter').checked = state.includeFooter;
  if ($('chkIncludeSticky')) $('chkIncludeSticky').checked = state.includeSticky;
  document.querySelectorAll('#stickyStyleSegment .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.sticky === state.stickyStyle);
  });
  $('stickyStyleSegment')?.classList.toggle('hidden', !state.includeSticky);

  document.querySelectorAll('#prioritySegment .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.priority === state.priority);
  });
  document.querySelectorAll('#widthSegment .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === state.layoutMode);
  });
  document.querySelectorAll('#viewportSwitch .vp-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.view === state.viewMode);
  });
  document.querySelectorAll('#moodChips .chip').forEach((c) => {
    c.classList.toggle('active', c.dataset.mood === state.mood);
  });
  syncKvPlacementUi();

  if (snap.concept) {
    renderConceptBanner(snap.concept, state.currentEngine);
  }
  if (snap.html) {
    renderHtmlInPreview(snap.html);
  }
  saveAutosave();
  if (!silent) {
    showToast(`"${state.currentTitle}" 작업을 불러왔습니다.`);
  }
}

function renderSavedProjectsList() {
  const listEl = $('savedProjectList');
  if (!listEl) return;
  if (!state.savedProjects.length) {
    listEl.innerHTML =
      '<span class="helper-text">작업 내용은 브라우저에 자동 저장되며, [작업 저장]으로 파일 보관 후 웹/로컬 어디서든 이어서 쓸 수 있습니다.</span>';
    return;
  }
  listEl.innerHTML = '';
  state.savedProjects.forEach((proj, idx) => {
    const row = document.createElement('div');
    row.className = 'saved-item';
    const dt = proj.savedAt ? new Date(proj.savedAt).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
    row.innerHTML = `
      <div class="saved-item-main">
        <div class="saved-item-title"></div>
        <div class="saved-item-meta"></div>
      </div>
      <button type="button" class="saved-item-del" title="삭제">&times;</button>
    `;
    row.querySelector('.saved-item-title').textContent = proj.title || '이름 없는 기획전';
    row.querySelector('.saved-item-meta').textContent = `${
      proj.canvasWidth >= 1000
        ? proj.layoutMode === 'pc-boxed'
          ? 'PC 1180 박스'
          : 'PC 1920 풀배경(1180)'
        : 'MO 720'
    } · ${proj.mood || 'AI'} · ${dt}`;
    row.querySelector('.saved-item-main').addEventListener('click', () => applyProjectSnapshot(proj));
    row.querySelector('.saved-item-del').addEventListener('click', () => {
      state.savedProjects.splice(idx, 1);
      persistSavedProjects();
      renderSavedProjectsList();
    });
    listEl.appendChild(row);
  });
}

const $ = (id) => document.getElementById(id);

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    figmaToken: '',
    provider: 'local',
    model: '',
    apiKey: '',
  };
}

function saveSettings(next) {
  state.settings = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  updateEngineStatusUi();
  setExportEnabled(Boolean(state.currentHtml));
}

let toastTimer = null;
function showToast(msg, duration = 3200) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), duration);
}

function updateEngineStatusUi() {
  const dot = $('engineStatusDot');
  const label = $('engineStatusLabel');
  const { provider, apiKey } = state.settings;
  const defaults = state.serverDefaults || {};

  const hasServerKey =
    (provider === 'gemini' && defaults.hasGeminiKey) ||
    (provider === 'openai' && defaults.hasOpenaiKey) ||
    (provider === 'anthropic' && defaults.hasAnthropicKey);

  if (provider !== 'local' && (apiKey || hasServerKey)) {
    dot.className = 'status-dot ready';
    const names = { gemini: 'Gemini AI', openai: 'OpenAI', anthropic: 'Claude AI' };
    label.textContent = `설정 · ${names[provider] || provider}`;
  } else {
    dot.className = 'status-dot local';
    label.textContent = '설정 · 로컬 데모 엔진';
  }
}

function setExportEnabled(enabled) {
  $('btnCopyFigmaSvg').disabled = !enabled;
  $('btnDownloadSvg').disabled = !enabled;
  $('btnCopyFigmaJson').disabled = !enabled;
  $('btnCopyHtml').disabled = !enabled;
  $('btnDownloadHtml').disabled = !enabled;
  $('btnDownloadPng').disabled = !enabled;
  $('btnExportProject').disabled = !enabled;
  $('btnRefine').disabled = !enabled;
  const uploadKvBtn = $('btnUploadKvImg');
  if (uploadKvBtn) uploadKvBtn.disabled = !enabled;
  const regenBtn = $('btnRegenKvImage');
  if (regenBtn) {
    const canGenImg =
      enabled &&
      (state.settings.provider === 'gemini' ||
        state.settings.provider === 'openai' ||
        (state.backendAvailable && Boolean(state.serverDefaults?.hasGeminiKey)));
    regenBtn.disabled = !canGenImg;
  }
}

function getEffectiveZoomFor(targetW, isBoth = false) {
  if (state.zoom === 'fit') {
    const stageEl = $('tabPreview');
    const availableW = Math.max(320, (stageEl?.clientWidth || window.innerWidth - 420) - 56);
    if (isBoth) {
      // PC(1920) + MO(720) + 간격(28)을 동일한 스케일로 나란히 맞춤
      return Math.min(0.6, Math.max(0.2, (availableW - 28) / (1920 + 720)));
    }
    return Math.min(1, Math.max(0.25, availableW / targetW));
  }
  return Number(state.zoom) || 0.5;
}

function updateGuideOverlay() {
  const overlay = $('contentGuideOverlay');
  const btn = $('btnToggleGuide');
  const showPc = state.viewMode !== 'mo';
  if (btn) {
    btn.classList.toggle('hidden', !showPc);
    btn.classList.toggle('active-toggle', showPc && state.showGuide);
  }
  if (overlay) {
    overlay.classList.toggle('hidden', !(showPc && state.showGuide));
  }
}

function updateViewportVisibility() {
  const pcCol = $('pcArtboardCol');
  const moCol = $('moArtboardCol');
  if (pcCol) pcCol.classList.toggle('hidden', state.viewMode === 'mo');
  if (moCol) moCol.classList.toggle('hidden', state.viewMode === 'pc');

  // 복사 버튼 라벨에 현재 모드 명확히 표시
  const copyBtn = $('btnCopyFigmaSvg');
  if (copyBtn) {
    const text =
      state.viewMode === 'both'
        ? 'PC+MO 동시 Figma 복사 (Cmd+V)'
        : state.viewMode === 'mo'
        ? 'MO 720 Figma 복사 (Cmd+V)'
        : 'PC 1920 Figma 복사 (Cmd+V)';
    copyBtn.innerHTML = `<span class="btn-dot"></span>${text}`;
  }
}

function applyZoom() {
  const isBoth = state.viewMode === 'both';
  const zPc = getEffectiveZoomFor(1920, isBoth);
  const zMo = isBoth ? zPc : getEffectiveZoomFor(720, false);

  const pcIframe = $('previewIframe');
  const pcScaler = $('canvasScaler');
  const pcZoomBox = $('canvasZoomBox');
  const pcH = pcIframe.dataset.contentHeight ? Number(pcIframe.dataset.contentHeight) : 1200;

  pcIframe.style.width = '1920px';
  pcIframe.style.height = `${pcH}px`;
  pcScaler.style.width = '1920px';
  pcScaler.style.height = `${pcH}px`;
  pcScaler.style.transform = `scale(${zPc})`;
  if (pcZoomBox) {
    pcZoomBox.style.width = `${Math.round(1920 * zPc)}px`;
    pcZoomBox.style.height = `${Math.round(pcH * zPc)}px`;
  }

  const moIframe = $('moPreviewIframe');
  const moScaler = $('moCanvasScaler');
  const moZoomBox = $('moCanvasZoomBox');
  if (moIframe && moScaler && moZoomBox) {
    const moH = moIframe.dataset.contentHeight ? Number(moIframe.dataset.contentHeight) : 1200;
    moIframe.style.width = '720px';
    moIframe.style.height = `${moH}px`;
    moScaler.style.width = '720px';
    moScaler.style.height = `${moH}px`;
    moScaler.style.transform = `scale(${zMo})`;
    moZoomBox.style.width = `${Math.round(720 * zMo)}px`;
    moZoomBox.style.height = `${Math.round(moH * zMo)}px`;
  }

  updateViewportVisibility();
  updateGuideOverlay();
  positionFloatingSectionToolbar();
}

function updateSizeBadge() {
  const pcH = $('previewIframe')?.dataset?.contentHeight || '-';
  const moH = $('moPreviewIframe')?.dataset?.contentHeight || '-';
  const pcCap = $('pcArtboardCaption');
  if (pcCap) {
    pcCap.textContent =
      state.layoutMode === 'pc-boxed'
        ? 'PC · 1180px 박스형 (KV 포함 전체 1180px · 좌우 여백 흰색)'
        : 'PC · 1920px 풀배경 (배경 1920px · 콘텐츠 1180px / 실콘텐츠 1060px)';
  }
  if (state.viewMode === 'both') {
    $('canvasSizeInfo').textContent = `PC ${state.layoutMode === 'pc-boxed' ? '1180박스' : '1920풀'}×${pcH} · MO 720×${moH}`;
  } else if (state.viewMode === 'mo') {
    $('canvasSizeInfo').textContent = `MO 720 × ${moH}px (좌우 40px)`;
  } else {
    $('canvasSizeInfo').textContent =
      state.layoutMode === 'pc-boxed'
        ? `PC 1180 박스형 (1920 × ${pcH}px)`
        : `PC 1920 풀배경 (콘텐츠 1180 × ${pcH}px)`;
  }
}

function measureTrueContentHeight(doc) {
  if (!doc?.body) return 800;
  // 실제 콘텐츠 루트(.ev-page)의 정확한 바운딩 높이를 측정 (iframe 높이·sticky에 의한 푸터 하단 빈 여백 팽창 원천 차단)
  const page = doc.querySelector('.ev-page');
  if (page) {
    const r = page.getBoundingClientRect();
    if (r.height > 100) {
      return Math.max(800, Math.ceil(r.bottom));
    }
  }
  let maxBottom = 0;
  for (const child of Array.from(doc.body.children)) {
    if (child.dataset?.studioUi === '1') continue;
    const tag = child.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK') continue;
    const cs = doc.defaultView?.getComputedStyle?.(child);
    if (cs && (cs.display === 'none' || cs.position === 'fixed')) continue;
    const b = child.getBoundingClientRect().bottom;
    if (b > maxBottom) maxBottom = b;
  }
  return Math.max(800, Math.ceil(maxBottom || doc.body.offsetHeight || 800));
}

function renderHtmlInPreview(html, { skipCompose = false } = {}) {
  const specText = $('specTextarea')?.value || '';
  const pcHtml = skipCompose
    ? html
    : composeWithTdsComponents(html, {
        canvasWidth: 1920,
        layoutMode: state.layoutMode,
        specText,
        eventTitle: state.currentTitle,
        includeGnb: state.includeGnb,
        includeEventBn: state.includeEventBn,
        includeNotice: state.includeNotice,
        includeFooter: state.includeFooter,
        includeSticky: state.includeSticky,
        stickyStyle: state.stickyStyle,
        customNoticeGroups: state.customNoticeGroups,
        customEventBn: state.customEventBn,
      });

  const moHtml = skipCompose
    ? html
    : composeWithTdsComponents(html, {
        canvasWidth: 720,
        layoutMode: 'mobile-720',
        specText,
        eventTitle: state.currentTitle,
        includeGnb: state.includeGnb,
        includeEventBn: state.includeEventBn,
        includeNotice: state.includeNotice,
        includeFooter: state.includeFooter,
        includeSticky: state.includeSticky,
        stickyStyle: state.stickyStyle,
        customNoticeGroups: state.customNoticeGroups,
        customEventBn: state.customEventBn,
      });

  if (!skipCompose) {
    state.rawBodyHtml = html;
  }
  state.currentPcHtml = pcHtml;
  state.currentMoHtml = moHtml;
  state.currentHtml = state.viewMode === 'mo' ? moHtml : pcHtml;
  $('codeEditor').value = state.currentHtml;

  $('emptyState').classList.add('hidden');
  $('canvasFrameWrapper').classList.remove('hidden');

  const pcIframe = $('previewIframe');
  if (pcIframe._ro) {
    try { pcIframe._ro.disconnect(); } catch {}
    pcIframe._ro = null;
  }
  delete pcIframe.dataset.contentHeight;
  pcIframe.style.width = '1920px';
  pcIframe.style.height = '1200px';
  pcIframe.onload = () => {
    const syncPcHeight = () => {
      try {
        const doc = pcIframe.contentDocument;
        if (!doc?.body) return;
        const height = measureTrueContentHeight(doc);
        const nextStr = String(height);
        if (nextStr === pcIframe.dataset.contentHeight && pcIframe.style.height === `${height}px`) return;
        pcIframe.style.height = `${height}px`;
        pcIframe.dataset.contentHeight = nextStr;
        updateSizeBadge();
        applyZoom();
        refreshFigmaScenePreview();
      } catch (e) {
        console.warn('PC preview resize warning:', e);
      }
    };
    requestAnimationFrame(() => {
      syncPcHeight();
      try {
        const doc = pcIframe.contentDocument;
        const observeTarget = doc?.querySelector('.ev-page') || doc?.body;
        if (observeTarget && typeof ResizeObserver !== 'undefined') {
          if (pcIframe._ro) pcIframe._ro.disconnect();
          pcIframe._ro = new ResizeObserver(syncPcHeight);
          pcIframe._ro.observe(observeTarget);
        }
        attachCanvasSectionPicker(pcIframe);
      } catch {}
    });
  };
  pcIframe.srcdoc = pcHtml;

  const moIframe = $('moPreviewIframe');
  if (moIframe) {
    if (moIframe._ro) {
      try { moIframe._ro.disconnect(); } catch {}
      moIframe._ro = null;
    }
    delete moIframe.dataset.contentHeight;
    moIframe.style.width = '720px';
    moIframe.style.height = '1200px';
    moIframe.onload = () => {
      const syncMoHeight = () => {
        try {
          const doc = moIframe.contentDocument;
          if (!doc?.body) return;
          const height = measureTrueContentHeight(doc);
          const nextStr = String(height);
          if (nextStr === moIframe.dataset.contentHeight && moIframe.style.height === `${height}px`) return;
          moIframe.style.height = `${height}px`;
          moIframe.dataset.contentHeight = nextStr;
          updateSizeBadge();
          applyZoom();
          if (state.viewMode === 'mo') refreshFigmaScenePreview();
        } catch (e) {
          console.warn('MO preview resize warning:', e);
        }
      };
      requestAnimationFrame(() => {
        syncMoHeight();
        try {
          const doc = moIframe.contentDocument;
          const observeTarget = doc?.querySelector('.ev-page') || doc?.body;
          if (observeTarget && typeof ResizeObserver !== 'undefined') {
            if (moIframe._ro) moIframe._ro.disconnect();
            moIframe._ro = new ResizeObserver(syncMoHeight);
            moIframe._ro.observe(observeTarget);
          }
          attachCanvasSectionPicker(moIframe);
        } catch {}
      });
    };
    moIframe.srcdoc = moHtml;
  }

  setExportEnabled(true);
  saveAutosave();
}

function parseSectionDescriptor(el) {
  const key = el.dataset?.section || '';
  if (!key) return null;
  const headingEl = el.querySelector('h1, h2, h3, .m-hl-title, .m-line-main');
  const rawHeading = headingEl ? headingEl.textContent.replace(/\s+/g, ' ').trim().slice(0, 26) : '';
  if (key === 'hero') {
    return { key, index: 'hero', label: `상단 KV · ${rawHeading || '히어로 배너'}` };
  }
  if (key === 'line-banner') {
    return { key, index: 'line-banner', label: `띠배너 · ${rawHeading || '라인 배너'}` };
  }
  if (key === 'tds-event-bn') {
    return { key, index: 'tds-event-bn', label: 'Event_Bn (공식 이벤트 배너)' };
  }
  if (key === 'tds-notice') {
    return { key, index: 'tds-notice', label: '유의사항 (꼭 확인하세요! 고정)' };
  }
  const idxMatch = key.match(/-(\d+)$/);
  const idx = idxMatch ? Number(idxMatch[1]) : null;
  const prefix = idx !== null ? `섹션 ${idx + 1}` : key;
  return {
    key,
    index: idx !== null ? idx : key,
    label: rawHeading ? `${prefix} · ${rawHeading}` : prefix,
  };
}

function syncSelectionHighlight() {
  const iframes = [$('previewIframe'), $('moPreviewIframe')].filter(Boolean);
  for (const ifr of iframes) {
    const doc = ifr.contentDocument;
    if (!doc) continue;
    doc.querySelectorAll('[data-studio-selected]').forEach((el) => el.removeAttribute('data-studio-selected'));
    doc.querySelectorAll('[data-studio-inline-edit]').forEach((el) => el.removeAttribute('data-studio-inline-edit'));
    if (state.selectedSection?.key) {
      const target = doc.querySelector(`[data-section="${CSS.escape(state.selectedSection.key)}"]`);
      if (target) {
        target.setAttribute('data-studio-selected', '1');
        if (state.inlineEditActive) {
          target.setAttribute('data-studio-inline-edit', '1');
        }
      }
    }
  }
  if (state.selectedSection) {
    requestAnimationFrame(positionFloatingSectionToolbar);
  }
}

function getSelectedTargetIframe() {
  if (state.viewMode === 'mo') return $('moPreviewIframe');
  if (state.viewMode === 'pc') return $('previewIframe');
  return $(state.selectedIframeId) || $('previewIframe');
}

function positionFloatingSectionToolbar() {
  const bar = $('selectedSectionBar');
  const stage = $('tabPreview');
  if (!bar || !stage || !state.selectedSection || stage.classList.contains('hidden')) return;

  const ifr = getSelectedTargetIframe();
  const doc = ifr?.contentDocument;
  const sec = doc?.querySelector(`[data-section="${CSS.escape(state.selectedSection.key)}"]`);
  const stageRect = stage.getBoundingClientRect();
  if (!stageRect.width || !stageRect.height) return;

  const tbRect = bar.getBoundingClientRect();
  const tbW = tbRect.width || 520;
  const tbH = tbRect.height || 88;

  if (!ifr || !sec) {
    bar.style.left = `${Math.round(stageRect.left + Math.max(12, (stageRect.width - tbW) / 2))}px`;
    bar.style.top = `${Math.round(stageRect.top + 12)}px`;
    return;
  }

  const ifrRect = ifr.getBoundingClientRect();
  const baseW = ifr.id === 'moPreviewIframe' ? 720 : 1920;
  const scale = ifrRect.width > 0 ? ifrRect.width / baseW : 1;
  const secRect = sec.getBoundingClientRect();

  const secTop = ifrRect.top + secRect.top * scale;
  const secCenterX = ifrRect.left + (secRect.left + secRect.width / 2) * scale;

  const desiredTop = secTop - tbH - 10;
  const clampedTop = Math.max(stageRect.top + 10, Math.min(desiredTop, stageRect.bottom - tbH - 12));
  const clampedLeft = Math.max(stageRect.left + 12, Math.min(secCenterX - tbW / 2, stageRect.right - tbW - 12));

  bar.style.top = `${Math.round(clampedTop)}px`;
  bar.style.left = `${Math.round(clampedLeft)}px`;
}

function updateSelectedSectionUi() {
  const bar = $('selectedSectionBar');
  const lbl = $('selectedSectionLabel');
  const input = $('refineInput');
  const inlineBtn = $('btnInlineEditSec');
  const upBtn = $('btnMoveSecUp');
  const downBtn = $('btnMoveSecDown');
  const delBtn = $('btnDeleteSec');

  if (!bar) return;
  if (!state.selectedSection || $('tabPreview')?.classList.contains('hidden')) {
    bar.classList.add('hidden');
    if (input) input.placeholder = '선택 영역 AI 수정 지시 입력 (예: 배경색 변경, 혜택 강조)';
    syncSelectionHighlight();
    return;
  }

  bar.classList.remove('hidden');
  if (lbl) lbl.textContent = state.selectedSection.label;
  if (input) {
    input.placeholder =
      state.selectedSection.index === 'tds-notice'
        ? `[유의사항] AI 수정 지시 (예: 문구 간결하게, 경품 안내 탭 추가 · '꼭 확인하세요!' 고정)`
        : `[${state.selectedSection.label}] AI 수정 지시 (예: 배경색 변경, 3열로 변경)`;
  }
  if (inlineBtn) {
    inlineBtn.textContent = state.inlineEditActive || state.domDirty ? '✅ 저장' : '✏️ 직접 편집';
    inlineBtn.classList.toggle('active-toggle', state.inlineEditActive || state.domDirty);
  }
  const styleBar = $('inlineStyleToolbar');
  if (styleBar) {
    const showSubBar = Boolean(state.inlineEditActive || state.activeInlineEl);
    styleBar.classList.toggle('hidden', !showSubBar);
  }

  const isNotice = state.selectedSection.index === 'tds-notice';
  const isEventBn = state.selectedSection.index === 'tds-event-bn';
  const isFixedTds = isNotice || isEventBn;
  const isSectionIdx = typeof state.selectedSection.index === 'number';
  const totalSecs = state.currentBlueprint?.sections?.length || 0;
  const canDomMove = !isFixedTds && state.selectedSection.index !== 'hero' && state.selectedSection.index !== 'line-banner';
  if (upBtn) upBtn.disabled = isFixedTds || (totalSecs ? !isSectionIdx || state.selectedSection.index <= 0 : !canDomMove);
  if (downBtn) downBtn.disabled = isFixedTds || (totalSecs ? !isSectionIdx || state.selectedSection.index >= totalSecs - 1 : !canDomMove);
  if (delBtn) delBtn.disabled = isNotice || state.selectedSection.index === 'hero';
  syncSelectionHighlight();
  requestAnimationFrame(positionFloatingSectionToolbar);
}

function clearSelectedSection() {
  if (state.inlineEditActive || state.domDirty) {
    commitInlineTextEdits(false);
  }
  clearSubElementHighlight();
  state.selectedSection = null;
  state.inlineEditActive = false;
  state.domDirty = false;
  state.activeInlineEl = null;
  updateSelectedSectionUi();
}

function switchSidebarTab(tabName = 'spec') {
  document.querySelectorAll('#sidebarTabs .sb-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.sbtab === tabName);
  });
  $('sbPaneSpec')?.classList.toggle('hidden', tabName !== 'spec');
  $('sbPaneDesign')?.classList.toggle('hidden', tabName !== 'design');
  $('sbPaneEdit')?.classList.toggle('hidden', tabName !== 'edit');

  // 1. 기획서: 다음 단계 버튼 / 2. 디자인: 최종 생성 버튼 / 3. 부분 수정: 하단 생성 바 숨김
  $('sidebarFooter')?.classList.toggle('hidden', tabName === 'edit');
  $('btnGoDesignStep')?.classList.toggle('hidden', tabName !== 'spec');
  $('btnGenerate')?.classList.toggle('hidden', tabName !== 'design');
}

function applyTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', next === 'dark' ? '#16181f' : '#ffffff');
  const icon = $('themeIcon');
  const label = $('themeLabel');
  if (icon) icon.textContent = next === 'dark' ? '☀️' : '🌙';
  if (label) label.textContent = next === 'dark' ? '라이트' : '다크';
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {}
}

function selectCanvasSection(secInfo, iframeId = 'previewIframe') {
  if ((state.inlineEditActive || state.domDirty) && state.selectedSection?.key !== secInfo?.key) {
    commitInlineTextEdits(false);
  }
  clearSubElementHighlight();
  state.activeInlineEl = null;
  state.selectedSection = secInfo;
  state.selectedIframeId = iframeId || 'previewIframe';
  // 상단 KV를 선택했을 때만 좌측 KV 이미지 배치 패널을 자동으로 열어 함께 조작할 수 있게 함
  if (secInfo?.index === 'hero') {
    switchSidebarTab('edit');
  }
  updateSelectedSectionUi();
  showToast(`🎯 [${secInfo.label}] 선택됨 — 내부 탭·카드·버튼을 한 번 더 클릭하면 세부 요소만 따로 수정할 수 있습니다.`, 3400);
}

const SUB_EL_SELECTOR = [
  '.m-tab-pill',
  '.m-tab-pills',
  '.m-carousel-nav',
  '.m-col-cta',
  '.m-sc-cta',
  '.m-card-cta',
  '.m-cta-primary',
  '.m-cta-solid',
  '.m-bento-cta',
  '.tds-evbn-btn',
  '.m-col-detail-row',
  '.m-col-total',
  '.m-receipt-row',
  '.m-receipt-total',
  '.m-sc-disc',
  '.m-col-visual',
  '.m-sc-visual',
  '.m-mp-img',
  '.m-product-stage',
  '.m-hub-main-visual',
  '.m-event-bn-visual',
  '.m-hero-art-box',
  '.m-hero-banner-visual',
  '.tds-evbn-img',
  '.m-col-card',
  '.m-sc-card',
  '.m-bento-card',
  '.m-product-card',
  '.m-coupon-ticket',
  '.m-hub-main',
  '.m-hub-side',
  '.m-mini-prod',
  '.m-plan-main',
  '.m-plan-perk',
  '.m-step-card',
  '.m-faq-item',
  '.m-hl-box',
  '.ev-bento-card',
  '.ev-product-card',
  '.ev-step-card',
  '.tds-arc-item',
  'button',
  'a',
  'img',
  'h1',
  'h2',
  'h3',
  'h4',
  'p',
  'li',
].join(',');

function findSelectableSubElement(rawTarget, sectionEl) {
  if (!rawTarget || !sectionEl || rawTarget === sectionEl) return null;
  if (rawTarget.closest?.('[data-notice-fixed="1"], .tds-notice-head, [data-studio-ui="1"]')) return null;
  const matched = rawTarget.closest?.(SUB_EL_SELECTOR);
  if (matched && sectionEl.contains(matched) && matched !== sectionEl) return matched;
  if (sectionEl.contains(rawTarget) && rawTarget !== sectionEl) return rawTarget;
  return null;
}

function describeSubElement(el) {
  if (!el) return '세부 요소';
  const cls = String(el.className || '');
  const tag = el.tagName || '';
  const text = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 14);
  if (/m-tab-pill\b/.test(cls)) return `탭 버튼 · ${text || '탭'}`;
  if (/m-tab-pills/.test(cls)) return '탭 바 전체';
  if (/m-carousel-nav/.test(cls)) return '좌우 화살표';
  if (/m-col-card|m-sc-card|m-bento-card|m-product-card|m-coupon-ticket|m-hub-main|m-hub-side|m-mini-prod|m-plan-main|m-step-card|ev-bento-card|ev-product-card|ev-step-card/.test(cls)) {
    return `카드 · ${text || '영역'}`;
  }
  if (/m-col-detail-row|m-col-total|m-receipt-row|m-receipt-total|m-sc-disc/.test(cls)) {
    return `가격/항목 · ${text || '행'}`;
  }
  if (/visual|stage|mp-img|art-box|evbn-img/.test(cls) || tag === 'IMG') return '이미지 영역';
  if (tag === 'A' || tag === 'BUTTON' || /cta|btn/.test(cls)) return `버튼 · ${text || 'CTA'}`;
  if (/^H[1-4]$/.test(tag)) return `제목 · ${text || tag}`;
  if (/tds-arc-item/.test(cls)) return `유의사항 탭 · ${text || ''}`;
  return text ? `요소 · ${text}` : tag;
}

function clearSubElementHighlight() {
  [$('previewIframe'), $('moPreviewIframe')].filter(Boolean).forEach((ifr) => {
    try {
      ifr.contentDocument?.querySelectorAll('[data-studio-sub-el],[data-studio-sub-hover]').forEach((n) => {
        n.removeAttribute('data-studio-sub-el');
        n.removeAttribute('data-studio-sub-hover');
      });
    } catch {}
  });
}

function attachCanvasSectionPicker(iframe) {
  const doc = iframe?.contentDocument;
  if (!doc || !doc.head || !doc.body) return;

  if (!doc.getElementById('studio-picker-style')) {
    const st = doc.createElement('style');
    st.id = 'studio-picker-style';
    st.setAttribute('data-studio-ui', '1');
    st.textContent = `
      [data-studio-hover="1"] { outline: 3px dashed #8b5cf6 !important; outline-offset: -3px !important; cursor: pointer !important; }
      [data-studio-selected="1"] { outline: 4px solid #8b5cf6 !important; outline-offset: -4px !important; box-shadow: inset 0 0 0 9999px rgba(139, 92, 246, 0.045) !important; }
      [data-studio-sub-hover="1"] { outline: 2px dashed #007eff !important; outline-offset: 2px !important; cursor: pointer !important; }
      [data-studio-sub-el="1"] { outline: 3px solid #007eff !important; outline-offset: 2px !important; box-shadow: 0 0 0 5px rgba(0, 126, 255, 0.14) !important; }
      [data-studio-inline-edit="1"] { outline: 4px solid #22c55e !important; outline-offset: -4px !important; box-shadow: inset 0 0 0 9999px rgba(34, 197, 94, 0.05) !important; }
      [data-studio-inline-edit="1"] [contenteditable="true"]:focus { outline: 2px solid #22c55e !important; border-radius: 4px; background: rgba(34, 197, 94, 0.08); }
    `;
    doc.head.appendChild(st);
  }

  let tagEl = doc.getElementById('studioHoverTag');
  if (!tagEl) {
    tagEl = doc.createElement('div');
    tagEl.id = 'studioHoverTag';
    tagEl.setAttribute('data-studio-ui', '1');
    tagEl.style.cssText =
      'position:fixed;top:8px;left:8px;z-index:99999;pointer-events:none;background:#8b5cf6;color:#fff;font:700 13px/1 Pretendard,sans-serif;padding:7px 12px;border-radius:999px;box-shadow:0 6px 18px rgba(0,0,0,0.28);display:none;';
    doc.body.appendChild(tagEl);
  }

  let lastHover = null;
  let lastSubHover = null;
  const clearHover = () => {
    if (lastHover) {
      lastHover.removeAttribute('data-studio-hover');
      lastHover = null;
    }
    if (lastSubHover) {
      lastSubHover.removeAttribute('data-studio-sub-hover');
      lastSubHover = null;
    }
    if (tagEl) tagEl.style.display = 'none';
  };

  doc.addEventListener('mousemove', (e) => {
    if (!state.selectMode || state.inlineEditActive) {
      clearHover();
      return;
    }
    const sec = e.target?.closest?.('[data-section]');
    if (!sec || /^tds-(gnb|event-title|bottom-nav|footer|sticky|floating)$/.test(sec.dataset.section || '')) {
      clearHover();
      return;
    }

    // 이미 선택된 섹션 안에서는 내부 세부 요소(탭·카드·버튼·항목)를 파란 점선으로 하이라이트!
    if (state.selectedSection?.key && sec.dataset.section === state.selectedSection.key) {
      if (lastHover) {
        lastHover.removeAttribute('data-studio-hover');
        lastHover = null;
      }
      const subEl = findSelectableSubElement(e.target, sec);
      if (lastSubHover !== subEl) {
        if (lastSubHover) lastSubHover.removeAttribute('data-studio-sub-hover');
        lastSubHover = subEl;
        if (subEl) subEl.setAttribute('data-studio-sub-hover', '1');
      }
      if (subEl && tagEl) {
        const r = subEl.getBoundingClientRect();
        tagEl.style.background = '#007eff';
        tagEl.textContent = `🔍 세부 선택 · ${describeSubElement(subEl)}`;
        tagEl.style.display = 'block';
        tagEl.style.top = `${Math.max(8, Math.min(r.top - 30, doc.documentElement.clientHeight - 40))}px`;
        tagEl.style.left = `${Math.max(12, r.left)}px`;
      } else if (tagEl) {
        tagEl.style.display = 'none';
      }
      return;
    }

    if (lastSubHover) {
      lastSubHover.removeAttribute('data-studio-sub-hover');
      lastSubHover = null;
    }
    if (lastHover !== sec) {
      clearHover();
      lastHover = sec;
      sec.setAttribute('data-studio-hover', '1');
    }
    const desc = parseSectionDescriptor(sec);
    if (desc && tagEl) {
      const r = sec.getBoundingClientRect();
      tagEl.style.background = '#8b5cf6';
      tagEl.textContent = `🎯 클릭하여 선택 · ${desc.label}`;
      tagEl.style.display = 'block';
      tagEl.style.top = `${Math.max(8, Math.min(r.top + 10, doc.documentElement.clientHeight - 40))}px`;
      tagEl.style.left = `${Math.max(12, r.left + 14)}px`;
    }
  });

  doc.addEventListener('mouseleave', clearHover);

  doc.addEventListener(
    'click',
    (e) => {
      if (!state.selectMode || state.inlineEditActive) return;
      const sec = e.target?.closest?.('[data-section]');
      if (!sec) return;
      const key = sec.dataset.section || '';
      if (/^tds-(gnb|event-title|bottom-nav|footer|sticky|floating)$/.test(key)) {
        showToast('GNB · Footer · 스티키 버튼은 좌측 [TDS 공식 컴포넌트]에서 ON/OFF 할 수 있습니다.');
        return;
      }
      e.preventDefault();
      e.stopPropagation();

      // 이미 선택된 섹션 내부를 클릭하면 해당 탭·카드·버튼·이미지 세부 요소만 바로 선택!
      if (state.selectedSection?.key === key) {
        const subEl = findSelectableSubElement(e.target, sec);
        if (subEl) {
          state.selectedIframeId = iframe?.id || 'previewIframe';
          setActiveInlineElement(subEl);
          updateSelectedSectionUi();
          return;
        }
      }

      const desc = parseSectionDescriptor(sec);
      if (desc) selectCanvasSection(desc, iframe?.id || 'previewIframe');
    },
    true
  );

  doc.addEventListener(
    'dblclick',
    (e) => {
      if (!state.selectMode || state.inlineEditActive) return;
      const sec = e.target?.closest?.('[data-section]');
      if (!sec) return;
      const key = sec.dataset.section || '';
      if (/^tds-(gnb|event-title|bottom-nav|footer|sticky|floating)$/.test(key)) return;
      e.preventDefault();
      e.stopPropagation();
      if (state.selectedSection?.key !== key) {
        const desc = parseSectionDescriptor(sec);
        if (desc) selectCanvasSection(desc, iframe?.id || 'previewIframe');
      }
      const subEl = findSelectableSubElement(e.target, sec);
      toggleInlineTextEdit();
      if (subEl) {
        setActiveInlineElement(subEl);
        if (subEl.getAttribute('contenteditable') === 'true') {
          subEl.focus();
        }
      }
    },
    true
  );

  syncSelectionHighlight();
}

function extractEditedNoticeGroupsFromDoc(doc) {
  const noticeSec = doc?.querySelector('[data-section="tds-notice"]');
  if (!noticeSec) return null;
  const items = Array.from(noticeSec.querySelectorAll('.tds-arc-item'));
  if (!items.length) return null;
  const groups = items
    .map((li) => {
      const titleEl = li.querySelector('.tds-arc-q-text');
      const title = (titleEl?.textContent || '').replace(/^[ㆍ·•]\s*/, '').trim();
      const bulletItems = [];
      li.querySelectorAll('.tds-dlist li').forEach((b) => {
        const lines = (b.innerText || b.textContent || '')
          .split(/\r?\n/)
          .map((s) => s.replace(/^[-•*ㆍ]\s*/, '').trim())
          .filter(Boolean);
        bulletItems.push(...lines);
      });
      return { title, items: bulletItems };
    })
    .filter((g) => g.title || g.items.length > 0);
  return groups.length > 0 ? groups : null;
}

function extractEditedEventBnFromDoc(doc) {
  const bnSec = doc?.querySelector('[data-section="tds-event-bn"]');
  if (!bnSec) return null;
  const base = state.customEventBn || extractEventBnFromSpec($('specTextarea')?.value || '', state.currentTitle);
  const sub = bnSec.querySelector('.tds-evbn-sub')?.textContent?.trim() ?? base.sub;
  const titleLine1 = bnSec.querySelector('.tds-evbn-t1')?.textContent?.trim() ?? base.titleLine1;
  const titleHighlight = bnSec.querySelector('.tds-evbn-t2')?.textContent?.trim() ?? base.titleHighlight;
  const notice = bnSec.querySelector('.tds-evbn-notice')?.textContent?.trim() ?? '';
  const ctaText = bnSec.querySelector('.tds-evbn-btn span')?.textContent?.trim() || base.ctaText || '자세히 보기';
  const imgSrc = bnSec.querySelector('.tds-evbn-img img')?.getAttribute('src') || base.imageDataUrl || null;
  const inlineBg = bnSec.style.backgroundColor || bnSec.querySelector('.tds-event-bn')?.style.backgroundColor;
  const bgColor = (inlineBg && (rgbStrToHex(inlineBg) || inlineBg)) || base.bgColor || '#EFF6FF';
  return { sub, titleLine1, titleHighlight, notice, ctaText, bgColor, imageDataUrl: imgSrc };
}

function commitInlineTextEdits(showFeedback = true) {
  const ifr = getActiveIframe();
  const doc = ifr?.contentDocument;
  const wasEditingNotice =
    state.selectedSection?.key === 'tds-notice' ||
    Boolean(doc?.querySelector('[data-section="tds-notice"][data-studio-inline-edit]'));
  const wasEditingEventBn =
    state.selectedSection?.key === 'tds-event-bn' ||
    Boolean(doc?.querySelector('[data-section="tds-event-bn"][data-studio-inline-edit]'));
  state.inlineEditActive = false;
  state.domDirty = false;
  state.activeInlineEl = null;

  if (doc) {
    if (wasEditingNotice) {
      const editedGroups = extractEditedNoticeGroupsFromDoc(doc);
      if (editedGroups) {
        state.customNoticeGroups = editedGroups;
      }
    }
    if (wasEditingEventBn) {
      const editedBn = extractEditedEventBnFromDoc(doc);
      if (editedBn) {
        state.customEventBn = editedBn;
      }
    }

    doc.querySelectorAll('[contenteditable="true"]').forEach((el) => el.removeAttribute('contenteditable'));
    doc.querySelectorAll('[data-studio-ui="1"]').forEach((el) => {
      if (el.id !== 'studio-picker-style' && el.id !== 'studioHoverTag') el.remove();
    });
    doc
      .querySelectorAll('[data-studio-selected],[data-studio-hover],[data-studio-inline-edit],[data-studio-sub-el],[data-studio-sub-hover]')
      .forEach((el) => {
        el.removeAttribute('data-studio-selected');
        el.removeAttribute('data-studio-hover');
        el.removeAttribute('data-studio-inline-edit');
        el.removeAttribute('data-studio-sub-el');
        el.removeAttribute('data-studio-sub-hover');
      });

    // 수정된 본문을 깨끗하게 추출해 PC/MO 양쪽과 Figma 복사에 반영
    const clone = doc.documentElement.cloneNode(true);
    clone.querySelectorAll('[data-studio-ui="1"]').forEach((n) => n.remove());
    let serialized = `<!DOCTYPE html>\n${clone.outerHTML}`;
    serialized = serialized
      .replace(/<!--TDS_SHELL_STYLE_START-->[\s\S]*?<!--TDS_SHELL_STYLE_END-->/g, '')
      .replace(/<!--TDS_GNB_START-->[\s\S]*?<!--TDS_GNB_END-->/g, '')
      .replace(/<!--TDS_EVENT_BN_START-->[\s\S]*?<!--TDS_EVENT_BN_END-->/g, '')
      .replace(/<!--TDS_STICKY_START-->[\s\S]*?<!--TDS_STICKY_END-->/g, '')
      .replace(/<!--TDS_NOTICE_START-->[\s\S]*?<!--TDS_NOTICE_END-->/g, '')
      .replace(/<!--TDS_FOOTER_START-->[\s\S]*?<!--TDS_FOOTER_END-->/g, '')
      .replace(/<!--TDS_STAGE_OPEN--><div class="tds-event-stage[^"]*">/g, '')
      .replace(/<\/div><!--TDS_STAGE_CLOSE-->/g, '');
    state.rawBodyHtml = serialized;
    renderHtmlInPreview(serialized);
    if (showFeedback) {
      showToast(
        wasEditingNotice
          ? '✅ 유의사항 수정 내용이 PC·MO 및 Figma 복사에 반영되었습니다! (꼭 확인하세요! 고정 유지)'
          : wasEditingEventBn
          ? '✅ Event_Bn 배너 수정 내용이 PC(1920/1180)·MO(720)에 동시 반영되었습니다!'
          : '✅ 직접 수정한 텍스트가 PC·MO 및 Figma 복사에 반영되었습니다!'
      );
    }
  }
  updateSelectedSectionUi();
}

function rgbStrToHex(rgb = '') {
  const m = rgb.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (!m) return null;
  return `#${[m[1], m[2], m[3]].map((v) => Number(v).toString(16).padStart(2, '0')).join('')}`;
}

function setActiveInlineElement(el) {
  clearSubElementHighlight();
  state.activeInlineEl = el || null;
  const hint = $('activeElHint');
  const badge = $('subElBadgeText');
  if (!el) {
    if (badge) badge.textContent = '세부 요소 선택됨';
    if (hint) hint.textContent = '이동:';
    return;
  }
  if (!el.dataset?.section) {
    el.setAttribute('data-studio-sub-el', '1');
  }
  const ifr = getSelectedTargetIframe();
  const win = ifr?.contentWindow;
  const descLabel = describeSubElement(el);
  if (win) {
    const cs = win.getComputedStyle(el);
    const tc = rgbStrToHex(cs.color);
    const bc = rgbStrToHex(cs.backgroundColor);
    if (tc && $('elTextColor')) $('elTextColor').value = tc;
    if (bc && $('elBgColor')) $('elBgColor').value = bc;
    const fz = Math.round(parseFloat(cs.fontSize) || 16);
    if (badge) badge.textContent = `🔍 ${descLabel} (${fz}px)`;
    if (hint) hint.textContent = '이동:';
  } else if (badge) {
    badge.textContent = `🔍 ${descLabel}`;
  }
  const sec = el.closest?.('[data-section]');
  const isRoot = !sec || el === sec;
  const hasParent = Boolean(!isRoot && el.parentElement && el.parentElement !== sec);
  const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
  const sibIdx = siblings.indexOf(el);
  if ($('btnElSelectParent')) $('btnElSelectParent').disabled = !hasParent;
  if ($('btnElDuplicate')) $('btnElDuplicate').disabled = isRoot;
  if ($('btnElDelete')) $('btnElDelete').disabled = isRoot;
  if ($('btnElSwapPrev')) $('btnElSwapPrev').disabled = isRoot || sibIdx <= 0;
  if ($('btnElSwapNext')) $('btnElSwapNext').disabled = isRoot || sibIdx < 0 || sibIdx >= siblings.length - 1;
  requestAnimationFrame(positionFloatingSectionToolbar);
}

function toggleInlineTextEdit() {
  if (!state.selectedSection) return;
  if (state.inlineEditActive || state.domDirty) {
    state.activeInlineEl = null;
    commitInlineTextEdits(true);
    return;
  }

  const ifr = getActiveIframe();
  const doc = ifr?.contentDocument;
  if (!doc) return;
  const target = doc.querySelector(`[data-section="${CSS.escape(state.selectedSection.key)}"]`);
  if (!target) return;

  state.inlineEditActive = true;
  state.activeInlineEl = target;
  const isNotice = state.selectedSection.key === 'tds-notice';

  if (isNotice) {
    // 모든 아코디언을 열어 편집 가능하게 표시하되, '꼭 확인하세요!'(.tds-notice-head)는 고정
    target.querySelectorAll('.tds-arc-item').forEach((item) => item.classList.add('on'));
    target.querySelectorAll('.tds-arc-q-text, .tds-dlist li').forEach((el) => {
      if (el.closest('[data-notice-fixed="1"], .tds-notice-head')) return;
      el.setAttribute('contenteditable', 'true');
    });

    const addItemBtnStyle =
      'margin-top:12px;padding:6px 12px;border:1px dashed #3617CE;border-radius:8px;background:#F4F1FF;color:#3617CE;font:700 13px/1 Pretendard,sans-serif;cursor:pointer;';
    target.querySelectorAll('.tds-arc-a').forEach((panel) => {
      const addBtn = doc.createElement('button');
      addBtn.type = 'button';
      addBtn.setAttribute('data-studio-ui', '1');
      addBtn.style.cssText = addItemBtnStyle;
      addBtn.textContent = '+ 유의사항 항목 추가';
      addBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const ul = panel.querySelector('.tds-dlist');
        if (!ul) return;
        const li = doc.createElement('li');
        li.setAttribute('contenteditable', 'true');
        li.textContent = '새 유의사항 내용을 입력하세요.';
        ul.appendChild(li);
        li.focus();
      });
      panel.appendChild(addBtn);
    });

    const arcList = target.querySelector('.tds-arc-list');
    if (arcList) {
      const addTabBtn = doc.createElement('button');
      addTabBtn.type = 'button';
      addTabBtn.setAttribute('data-studio-ui', '1');
      addTabBtn.style.cssText =
        'margin-top:16px;padding:10px 16px;border:1.5px dashed #3617CE;border-radius:10px;background:#F4F1FF;color:#3617CE;font:700 14px/1 Pretendard,sans-serif;cursor:pointer;display:inline-block;';
      addTabBtn.textContent = '+ 유의사항 탭 추가';
      addTabBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const li = doc.createElement('li');
        li.className = 'tds-arc-item on';
        li.innerHTML = `<button type="button" class="tds-arc-q"><span class="tds-arc-q-text" contenteditable="true">ㆍ새 유의 사항 탭</span></button><div class="tds-arc-a"><ul class="tds-dlist"><li contenteditable="true">새 유의사항 내용을 입력하세요.</li></ul></div>`;
        arcList.appendChild(li);
        li.querySelector('.tds-arc-q-text')?.focus();
      });
      arcList.after(addTabBtn);
    }
  } else {
    target.querySelectorAll('h1, h2, h3, h4, p, span, a, li, strong, button, div').forEach((el) => {
      if (el.closest('[data-notice-fixed="1"], .tds-notice-head')) return;
      const hasDirectText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
      if (hasDirectText) {
        el.setAttribute('contenteditable', 'true');
      }
    });
  }

  const onSelectInlineEl = (e) => {
    if (!state.inlineEditActive) return;
    if (e.target.closest?.('[data-notice-fixed="1"], .tds-notice-head')) {
      showToast('🔒 "꼭 확인하세요!" 타이틀은 TDS 고정 영역입니다. 아래 탭 제목과 내용을 수정해주세요.', 2600);
      return;
    }
    if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON') {
      e.preventDefault();
    }
    setActiveInlineElement(e.target);
  };
  target.addEventListener('mousedown', onSelectInlineEl);
  target.addEventListener('focusin', onSelectInlineEl);
  setActiveInlineElement(
    isNotice ? target.querySelector('.tds-arc-q-text') || target : target.querySelector('h1, h2, h3') || target
  );
  updateSelectedSectionUi();
  showToast(
    isNotice
      ? '✏️ 유의사항 편집 ON! "꼭 확인하세요!"는 고정이며, 아래 탭 제목·내용 수정 및 항목/탭 추가 후 [편집 내용 저장]을 누르세요.'
      : '✏️ 직접 편집 ON! 문구 클릭해 수정·색상/크기/이미지/위치 이동 후 [편집 내용 저장]을 누르세요.',
    4800
  );
}

function nudgeActiveInlineEl(dx, dy, reset = false) {
  const el = state.activeInlineEl;
  if (!el) {
    showToast('먼저 편집 모드에서 이동할 텍스트나 카드를 클릭해주세요.');
    return;
  }
  if (reset) {
    el.dataset.nudgeX = '0';
    el.dataset.nudgeY = '0';
    el.style.transform = '';
    return;
  }
  const nx = (Number(el.dataset.nudgeX) || 0) + dx;
  const ny = (Number(el.dataset.nudgeY) || 0) + dy;
  el.dataset.nudgeX = String(nx);
  el.dataset.nudgeY = String(ny);
  el.style.transform = `translate(${nx}px, ${ny}px)`;
}

function replaceImageInSelectedSection(file) {
  if (!file || !file.type?.startsWith('image/') || !state.selectedSection) return;
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = String(reader.result || '');
    if (state.selectedSection.index === 'hero') {
      state.currentImages = { ...(state.currentImages || {}), kv: dataUrl };
      if (state.inlineEditActive) {
        commitInlineTextEdits(false);
      }
      applyKvPlacementNow(false);
      const modeLabel =
        state.kvPlacement === 'bg-seamless'
          ? '전체 배경 (삼성형)'
          : state.kvPlacement === 'bg-blend'
          ? '배경 자연합성'
          : '개별 오브제';
      showToast(`🖼️ KV 이미지를 [${modeLabel}]에 적용했습니다! 텍스트 위치·톤도 바로 조정할 수 있습니다.`);
      return;
    }
    if (state.selectedSection.index === 'tds-event-bn') {
      const baseBn = state.customEventBn || extractEventBnFromSpec($('specTextarea')?.value || '', state.currentTitle);
      state.customEventBn = { ...baseBn, imageDataUrl: dataUrl };
      if (state.inlineEditActive) {
        commitInlineTextEdits(false);
      } else {
        renderHtmlInPreview(state.rawBodyHtml || state.currentHtml);
      }
      showToast('🖼️ Event_Bn 우측 이미지를 PC(500×400) · MO(400×480)에 동시 반영했습니다!');
      return;
    }
    const ifr = getSelectedTargetIframe();
    const doc = ifr?.contentDocument;
    const sec = doc?.querySelector(`[data-section="${CSS.escape(state.selectedSection.key)}"]`);
    if (!sec) return;
    const visualSelector =
      '.m-hero-art-box, .m-hero-banner-visual, .m-hero-poster-frame, .m-hub-main-visual, .m-event-bn-visual, .m-sc-visual, .m-col-visual, .m-mp-img, .m-product-stage, .ev-product-stage';
    const scope = state.activeInlineEl && sec.contains(state.activeInlineEl) ? state.activeInlineEl : sec;
    const existingImg =
      (scope.tagName === 'IMG' ? scope : scope.querySelector('img')) || sec.querySelector('img');
    const targetBox =
      (scope.matches?.(visualSelector) ? scope : scope.querySelector?.(visualSelector)) ||
      sec.querySelector(visualSelector);
    if (scope.matches?.(visualSelector)) {
      scope.innerHTML = `<img src="${dataUrl}" alt="Custom Visual" style="width:100%;height:100%;object-fit:contain;display:block;" />`;
    } else if (existingImg) {
      existingImg.src = dataUrl;
    } else if (targetBox) {
      targetBox.innerHTML = `<img src="${dataUrl}" alt="Custom Visual" style="width:100%;height:100%;object-fit:contain;display:block;" />`;
    } else {
      showToast('이 영역에서 교체할 이미지 슬롯을 찾지 못했습니다.');
      return;
    }
    commitInlineTextEdits(false);
    showToast('🖼️ 선택한 영역의 이미지를 PC·MO에 바로 반영했습니다!');
  };
  reader.readAsDataURL(file);
}

function renderCurrentBlueprintHtml() {
  if (!state.currentBlueprint) return '';
  return renderBlueprintToHtml(state.currentBlueprint, {
    layoutMode: state.layoutMode,
    images: state.currentImages,
    kvPlacement: state.kvPlacement,
    kvTextAlign: state.kvTextAlign,
    kvTextTone: state.kvTextTone,
    kvImgPos: state.kvImgPos,
    kvImgFit: state.kvImgFit,
  });
}

function syncKvPlacementUi() {
  document
    .querySelectorAll('#kvPlacementSegment .seg-btn, #kvPlacementDesignSegment .seg-btn')
    .forEach((b) => b.classList.toggle('active', b.dataset.kvplace === state.kvPlacement));
  document
    .querySelectorAll('#kvTextAlignSegment .seg-btn, #kvTextAlignDesignSegment .seg-btn')
    .forEach((b) => b.classList.toggle('active', b.dataset.kvalign === state.kvTextAlign));
  document
    .querySelectorAll('#kvTextToneSegment .seg-btn')
    .forEach((b) => b.classList.toggle('active', b.dataset.kvtone === state.kvTextTone));
  document
    .querySelectorAll('#kvImgPosSegment .seg-btn')
    .forEach((b) => b.classList.toggle('active', b.dataset.kvpos === state.kvImgPos));
  document
    .querySelectorAll('#kvImgFitSegment .seg-btn')
    .forEach((b) => b.classList.toggle('active', b.dataset.kvfit === state.kvImgFit));
}

function applyKvPlacementToRawHtml(rawHtml) {
  if (!rawHtml) return rawHtml;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');
    const hero = doc.querySelector('[data-section="hero"]');
    if (!hero) return rawHtml;

    doc.getElementById('studio-kv-placement-style')?.remove();
    hero.querySelectorAll('.studio-kv-bg-img, .studio-kv-bg-scrim, .studio-kv-blend-wrap').forEach((n) => n.remove());

    const placement = state.kvPlacement || 'bg-seamless';
    const align = state.kvTextAlign || 'left';
    const tone = state.kvTextTone || 'auto';
    const pos = state.kvImgPos || 'center';
    const fit = state.kvImgFit || 'cover';
    const kvImg = state.currentImages?.kv || null;

    hero.setAttribute('data-kv-placement', placement);
    hero.setAttribute('data-kv-align', align);

    const visualBox = hero.querySelector(
      '.ev-hero-visual, .m-hero-art-box, .m-hero-banner-visual, .m-hero-poster-frame'
    );
    const bgHost = hero.querySelector('.m-hero-banner-card') || hero;
    const existingSrc = kvImg || visualBox?.querySelector('img')?.getAttribute('src') || null;

    if (placement === 'bg-seamless' && existingSrc) {
      const bgImgEl = doc.createElement('img');
      bgImgEl.className = 'studio-kv-bg-img';
      bgImgEl.src = existingSrc;
      bgImgEl.alt = 'Key Visual';
      bgImgEl.style.cssText = `position:absolute;inset:0;width:100%;height:100%;object-fit:${fit};object-position:${pos};z-index:0;display:block;`;
      bgHost.prepend(bgImgEl);

      const scrim = doc.createElement('div');
      scrim.className = 'studio-kv-bg-scrim';
      const isDarkText = tone === 'dark';
      const gradDir =
        align === 'right' ? '270deg' : align === 'top' ? '180deg' : align === 'center' ? 'circle' : '90deg';
      const scrimBg =
        gradDir === 'circle'
          ? isDarkText
            ? 'radial-gradient(ellipse at center, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0.14) 54%, rgba(255,255,255,0) 80%)'
            : 'radial-gradient(ellipse at center, rgba(10,12,28,0.52) 0%, rgba(10,12,28,0.22) 56%, rgba(10,12,28,0.08) 100%)'
          : isDarkText
          ? `linear-gradient(${gradDir}, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.12) 44%, rgba(255,255,255,0) 68%)`
          : `linear-gradient(${gradDir}, rgba(10,12,28,0.52) 0%, rgba(10,12,28,0.16) 46%, rgba(10,12,28,0) 72%)`;
      scrim.style.cssText = `position:absolute;inset:0;background:${scrimBg};z-index:1;pointer-events:none;`;
      bgHost.insertBefore(scrim, bgImgEl.nextSibling);
    } else if (placement === 'bg-blend' && existingSrc) {
      const wrap = doc.createElement('div');
      wrap.className = 'studio-kv-blend-wrap';
      const maskStyle =
        align === 'right'
          ? 'top:0;left:0;bottom:0;width:62%;-webkit-mask-image:linear-gradient(to left,transparent 0%,rgba(0,0,0,0.45) 16%,#000 34%,#000 100%);mask-image:linear-gradient(to left,transparent 0%,rgba(0,0,0,0.45) 16%,#000 34%,#000 100%);'
          : align === 'top'
          ? 'left:0;right:0;bottom:0;height:64%;-webkit-mask-image:linear-gradient(to bottom,transparent 0%,rgba(0,0,0,0.5) 18%,#000 38%,#000 100%);mask-image:linear-gradient(to bottom,transparent 0%,rgba(0,0,0,0.5) 18%,#000 38%,#000 100%);'
          : align === 'center'
          ? 'inset:0;opacity:0.86;'
          : 'top:0;right:0;bottom:0;width:62%;-webkit-mask-image:linear-gradient(to right,transparent 0%,rgba(0,0,0,0.45) 16%,#000 34%,#000 100%);mask-image:linear-gradient(to right,transparent 0%,rgba(0,0,0,0.45) 16%,#000 34%,#000 100%);';
      wrap.style.cssText = `position:absolute;z-index:0;overflow:hidden;pointer-events:none;${maskStyle}`;
      wrap.innerHTML = `<img src="${existingSrc}" alt="Key Visual" style="width:100%;height:100%;object-fit:${fit};object-position:${pos};display:block;" />`;
      bgHost.prepend(wrap);
    } else if (kvImg && visualBox) {
      visualBox.innerHTML = `<img src="${kvImg}" alt="Key Visual" style="width:100%;height:100%;object-fit:${fit};object-position:${pos};display:block;border-radius:${fit === 'contain' ? '0' : '20px'};" />`;
    } else if (visualBox?.querySelector('img')) {
      const img = visualBox.querySelector('img');
      img.style.objectFit = fit;
      img.style.objectPosition = pos;
    }

    const toneCss =
      tone === 'dark'
        ? `
        .ev-hero, .m-hero, .m-hero-banner-card { color: #111111 !important; }
        .ev-hero-sub, .m-hero-sub, .m-hero-banner-sub { color: #2F3440 !important; }
        .ev-hero-pill, .m-hero-pill { color: #111111 !important; background: rgba(255,255,255,0.72) !important; border-color: rgba(17,17,17,0.14) !important; }
        .ev-cta-btn, .m-cta-primary { background: #111111 !important; color: #FFFFFF !important; }
      `
        : tone === 'light'
        ? `
        .ev-hero, .m-hero, .m-hero-banner-card { color: #FFFFFF !important; }
        .ev-hero-sub, .m-hero-sub, .m-hero-banner-sub { color: #FFFFFF !important; }
        .ev-hero-pill, .m-hero-pill { color: #FFFFFF !important; background: rgba(255,255,255,0.16) !important; border-color: rgba(255,255,255,0.32) !important; }
        .ev-cta-btn, .m-cta-primary { background: #FFFFFF !important; color: #111111 !important; }
      `
        : '';

    let layoutCss = '';
    if (placement === 'bg-seamless' || placement === 'bg-blend') {
      const hideVisual = Boolean(existingSrc);
      const justifyVal = align === 'right' ? 'flex-end' : align === 'left' ? 'flex-start' : 'center';
      const alignItemsVal = align === 'top' ? 'flex-start' : 'center';
      const textAlignVal = align === 'top' || align === 'center' ? 'center' : 'left';
      const maxCopyW = align === 'top' || align === 'center' ? '780px' : '540px';
      layoutCss = `
        .ev-hero, .m-hero { position: relative !important; min-height: ${align === 'top' ? '600px' : '540px'} !important; display: flex !important; align-items: ${alignItemsVal} !important; padding: ${align === 'top' ? '68px 0 84px' : '72px 0'} !important; }
        .m-hero-banner-card { position: relative !important; min-height: ${align === 'top' ? '490px' : '420px'} !important; justify-content: ${justifyVal} !important; align-items: ${alignItemsVal} !important; }
        .ev-hero > .ev-inner, .m-hero > .ev-inner { position: relative !important; z-index: 2 !important; }
        .ev-hero-grid, .m-hero-split-grid { justify-content: ${justifyVal} !important; align-items: ${alignItemsVal} !important; ${!hideVisual && align === 'right' ? 'flex-direction: row-reverse !important;' : ''} ${!hideVisual && (align === 'top' || align === 'center') ? 'flex-direction: column !important;' : ''} }
        .ev-hero-copy, .m-hero-copy, .m-hero-banner-copy { position: relative !important; z-index: 2 !important; flex: 0 1 auto !important; max-width: ${maxCopyW} !important; text-align: ${textAlignVal} !important; }
        .ev-hero-meta, .m-pills-left, .m-hero-pills { justify-content: ${textAlignVal === 'center' ? 'center' : 'flex-start'} !important; }
        ${hideVisual ? '.ev-hero-visual, .m-hero-art-box, .m-hero-banner-visual, .m-hero-poster-frame { display: none !important; }' : ''}
      `;
    } else {
      const isCentered = align === 'top' || align === 'center';
      const cleanBox = fit === 'contain' ? 'background: transparent !important; border: none !important; box-shadow: none !important;' : '';
      if (isCentered) {
        layoutCss = `
          .ev-hero-grid, .m-hero-split-grid, .m-hero-banner-card { flex-direction: column !important; text-align: center !important; gap: 36px !important; }
          .ev-hero-copy, .m-hero-copy, .m-hero-banner-copy { text-align: center !important; max-width: 820px; margin: 0 auto; }
          .ev-hero-meta, .m-pills-left { justify-content: center !important; }
          .ev-hero-visual, .m-hero-art-box, .m-hero-banner-visual { width: 100% !important; max-width: 920px !important; height: 360px !important; border-radius: 26px; overflow: hidden; ${cleanBox} }
        `;
      } else {
        layoutCss = `
          .ev-hero-grid, .m-hero-split-grid, .m-hero-banner-card { flex-direction: ${align === 'right' ? 'row-reverse' : 'row'} !important; }
          ${kvImg ? `.ev-hero-visual { width: 420px !important; height: 340px !important; border-radius: 26px; overflow: hidden; ${cleanBox} }` : ''}
          .m-hero-art-box, .m-hero-banner-visual { ${cleanBox} }
          @media (max-width: 768px) {
            .ev-hero-grid, .m-hero-split-grid, .m-hero-banner-card { flex-direction: column !important; }
            ${kvImg ? '.ev-hero-visual { width: 100% !important; height: 300px !important; }' : ''}
          }
        `;
      }
    }

    const styleEl = doc.createElement('style');
    styleEl.id = 'studio-kv-placement-style';
    styleEl.textContent = `${layoutCss}\n${toneCss}`;
    doc.head.appendChild(styleEl);

    return `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;
  } catch {
    return rawHtml;
  }
}

function applyKvPlacementNow(showMsg = true) {
  syncKvPlacementUi();
  if (state.currentBlueprint) {
    const nextHtml = renderCurrentBlueprintHtml();
    renderHtmlInPreview(nextHtml);
  } else if (state.rawBodyHtml) {
    const nextHtml = applyKvPlacementToRawHtml(state.rawBodyHtml);
    renderHtmlInPreview(nextHtml);
  } else {
    saveAutosave();
    return;
  }
  if (showMsg) {
    const placeMap = {
      'bg-seamless': '전체 배경',
      'bg-blend': '배경 자연합성',
      'card-box': '개별 오브제',
    };
    const alignMap = { left: '텍스트 좌측', right: '텍스트 우측', top: '텍스트 상단', center: '텍스트 중앙' };
    showToast(
      `🖼️ KV [${placeMap[state.kvPlacement] || state.kvPlacement} · ${alignMap[state.kvTextAlign] || '좌측'}] PC·MO 즉시 반영!`
    );
  }
}

function uploadKvImageFile(file) {
  if (!file || !file.type?.startsWith('image/')) {
    showToast('이미지 파일(PNG, JPG, WebP)을 선택해주세요.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = String(reader.result || '');
    state.currentImages = { ...(state.currentImages || {}), kv: dataUrl };
    applyKvPlacementNow(false);
    const modeLabel =
      state.kvPlacement === 'bg-seamless'
        ? '전체 배경'
        : state.kvPlacement === 'bg-blend'
        ? '배경 자연합성'
        : '개별 오브제';
    showToast(`🖼️ KV 이미지를 [${modeLabel}]에 바로 적용했습니다!`);
  };
  reader.readAsDataURL(file);
}

function moveSelectedSection(delta) {
  if (!state.selectedSection) return;
  if (typeof state.selectedSection.index === 'number' && state.currentBlueprint?.sections?.length) {
    const secs = state.currentBlueprint.sections;
    const idx = state.selectedSection.index;
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= secs.length) return;
    const [moved] = secs.splice(idx, 1);
    secs.splice(nextIdx, 0, moved);

    const nextHtml = renderCurrentBlueprintHtml();
    const baseKey = state.selectedSection.key.replace(/-\d+$/, '');
    state.selectedSection = {
      ...state.selectedSection,
      key: `${baseKey}-${nextIdx}`,
      index: nextIdx,
      label: state.selectedSection.label.replace(/^섹션 \d+/, `섹션 ${nextIdx + 1}`),
    };
    renderHtmlInPreview(nextHtml);
    updateSelectedSectionUi();
    showToast(`섹션 순서를 ${delta < 0 ? '위로' : '아래로'} 이동했습니다.`);
    return;
  }

  // Blueprint가 없는 HTML에서도 DOM 섹션 순서 직접 이동!
  const ifr = getActiveIframe();
  const doc = ifr?.contentDocument;
  const target = doc?.querySelector(`[data-section="${CSS.escape(state.selectedSection.key)}"]`);
  if (!target || !target.parentElement) return;
  const siblings = Array.from(target.parentElement.children).filter(
    (c) => c.dataset?.section && !/^tds-/.test(c.dataset.section) && c.dataset.section !== 'hero'
  );
  const pos = siblings.indexOf(target);
  const nextPos = pos + delta;
  if (pos === -1 || nextPos < 0 || nextPos >= siblings.length) {
    showToast('더 이상 이동할 수 없는 위치입니다.');
    return;
  }
  if (delta < 0) {
    target.parentElement.insertBefore(target, siblings[nextPos]);
  } else {
    target.parentElement.insertBefore(target, siblings[nextPos].nextSibling);
  }
  commitInlineTextEdits(false);
  showToast(`섹션 순서를 ${delta < 0 ? '위로' : '아래로'} 이동했습니다.`);
}

function deleteSelectedSection() {
  if (!state.selectedSection) return;
  if (state.selectedSection.index === 'tds-event-bn') {
    state.includeEventBn = false;
    if ($('chkIncludeEventBn')) $('chkIncludeEventBn').checked = false;
    clearSelectedSection();
    renderHtmlInPreview(state.rawBodyHtml || state.currentHtml);
    showToast('🗑️ Event_Bn 배너를 숨겼습니다. [2. 디자인 → TDS 공식 컴포넌트]에서 다시 켤 수 있습니다.');
    return;
  }
  if (state.selectedSection.index === 'hero') {
    showToast('상단 KV(히어로) 영역은 삭제할 수 없습니다.');
    return;
  }
  if (state.currentBlueprint) {
    if (state.selectedSection.index === 'line-banner') {
      state.currentBlueprint.lineBanner = null;
    } else if (typeof state.selectedSection.index === 'number' && Array.isArray(state.currentBlueprint.sections)) {
      state.currentBlueprint.sections.splice(state.selectedSection.index, 1);
    }
    const nextHtml = renderCurrentBlueprintHtml();
    const removedName = state.selectedSection.label;
    state.selectedSection = null;
    state.inlineEditActive = false;
    renderHtmlInPreview(nextHtml);
    updateSelectedSectionUi();
    showToast(`🗑️ [${removedName}] 영역을 삭제했습니다.`);
    return;
  }
  // Blueprint 없는 경우 DOM에서 직접 제거
  const ifr = getActiveIframe();
  const doc = ifr?.contentDocument;
  const target = doc?.querySelector(`[data-section="${CSS.escape(state.selectedSection.key)}"]`);
  if (target) {
    target.remove();
    commitInlineTextEdits(false);
    clearSelectedSection();
    showToast('🗑️ 선택한 영역을 삭제했습니다.');
  }
}

function renderConceptBanner(concept, engine) {
  if (!concept) {
    $('conceptBanner').classList.add('hidden');
    return;
  }
  state.currentConcept = concept;
  state.currentEngine = engine || 'local';
  $('conceptBanner').classList.remove('hidden');
  $('conceptMoodBadge').textContent = concept.mood || 'AI CONCEPT';
  $('conceptTitle').textContent = concept.title || 'AI 이벤트 기획전 시안';
  $('conceptRationale').textContent = concept.rationale || '';
  $('conceptEngineTag').textContent =
    engine === 'local' ? '· 로컬 데모 엔진 (설정에서 Gemini/OpenAI 키 입력 시 AI 자유 생성)' : `· ${engine.toUpperCase()} 생성`;

  const paletteEl = $('conceptPalette');
  paletteEl.innerHTML = '';
  (concept.palette || []).forEach((hex) => {
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'swatch';
    sw.style.background = hex;
    sw.title = `${hex} 복사`;
    sw.addEventListener('click', async () => {
      await navigator.clipboard.writeText(hex);
      showToast(`컬러 코드 ${hex} 복사 완료`);
    });
    paletteEl.appendChild(sw);
  });
}

function getActiveIframe() {
  return state.viewMode === 'mo' ? $('moPreviewIframe') : $('previewIframe');
}

function refreshFigmaScenePreview() {
  const iframe = getActiveIframe();
  if (!state.currentHtml || !iframe?.contentDocument?.body) return null;
  try {
    const suffix = state.viewMode === 'mo' ? ' (MO 720)' : ' (PC 1920)';
    const scene = extractSceneGraph(iframe, state.currentTitle + suffix);
    state.lastScene = scene;
    const stats = scene.stats || {};
    const alCount = stats.autoLayouts || 0;
    const frameCount = stats.frames || scene.nodes.filter((n) => n.kind === 'RECT').length;
    const textCount = stats.texts || scene.nodes.filter((n) => n.kind === 'TEXT').length;
    const imgCount = stats.images || scene.nodes.filter((n) => n.kind === 'IMAGE').length;
    const imgSuffix = imgCount > 0 ? ` · AI 이미지 ${imgCount}개` : '';
    $('figmaLayerStats').textContent = `${
      state.viewMode === 'mo' ? 'MO 720' : 'PC 1920'
    } 프레임 ${scene.width}×${scene.height}px · 오토레이아웃 ${alCount}개 · 그룹/프레임 ${frameCount}개 · 텍스트 ${textCount}개${imgSuffix}`;
    const previewSafe = JSON.stringify(
      { version: scene.version, name: scene.name, width: scene.width, height: scene.height, stats: scene.stats, tree: scene.tree },
      (k, v) => (k === 'src' && typeof v === 'string' && v.startsWith('data:image/') ? `${v.slice(0, 48)}... (${Math.round(v.length / 1024)}KB)` : v),
      2
    );
    $('figmaJsonPreview').textContent = previewSafe;
    return scene;
  } catch (err) {
    $('figmaLayerStats').textContent = err.message;
    return null;
  }
}

async function fetchFigmaLink() {
  const url = $('figmaUrlInput').value.trim();
  if (!url) {
    showToast('피그마 링크를 먼저 붙여넣어주세요.');
    return;
  }

  // 샘플 URL이면 샘플로 즉시 매칭
  const matchedSample = state.samples.find((s) => s.figmaUrl === url);
  if (matchedSample) {
    applySample(matchedSample, false);
    showToast(`샘플 기획서 "${matchedSample.title}"을 불러왔습니다.`);
    return;
  }

  const btn = $('btnFetchFigma');
  btn.disabled = true;
  btn.textContent = '분석 중...';

  try {
    let data;
    if (state.backendAvailable) {
      const res = await fetch('./api/figma/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          figmaToken: state.settings.figmaToken,
        }),
      });
      data = await res.json();
      if (!res.ok) throw new Error(data.error || '피그마 기획서를 불러오지 못했습니다.');
    } else {
      data = await fetchFigmaClientDirect(url, state.settings.figmaToken);
    }

    $('specTextarea').value = data.specText || '';
    state.currentTitle = data.frameName || data.fileName || 'Figma Event Page';
    state.previewImageUrl = data.previewImageUrl || null;

    $('figmaMetaBox').classList.remove('hidden');
    $('figmaFileName').textContent = `${data.fileName} / ${data.frameName}`;
    $('figmaSectionBadge').textContent = `${data.sectionCount}개 섹션`;

    if (data.previewImageUrl) {
      $('figmaThumbImg').src = data.previewImageUrl;
      $('figmaThumbImg').classList.remove('hidden');
    } else {
      $('figmaThumbImg').classList.add('hidden');
    }

    showToast(`피그마 기획서(${data.sectionCount}개 섹션) 불러오기 완료! [다음: 2. 디자인 설정으로]에서 레퍼런스·디렉팅 후 생성하세요.`, 4500);
  } catch (err) {
    showToast(`오류: ${err.message}`, 4500);
    if (err.message.includes('Token') || err.message.includes('토큰')) {
      openSettingsModal();
    }
  } finally {
    btn.disabled = false;
    btn.textContent = '불러오기';
  }
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
}

function extractColorPaletteFromImage(img) {
  const c = document.createElement('canvas');
  const size = 64;
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);

  const buckets = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 180) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    // 너무 희거나 완전 검정은 브랜드 포인트에서 제외
    if (lum > 0.94 || lum < 0.08 || sat < 0.2) continue;
    const qr = Math.round(r / 24) * 24;
    const qg = Math.round(g / 24) * 24;
    const qb = Math.round(b / 24) * 24;
    const key = `${qr},${qg},${qb}`;
    const prev = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0, score: 0 };
    prev.r += r;
    prev.g += g;
    prev.b += b;
    prev.count += 1;
    prev.score += 1 + sat * 2.2;
    buckets.set(key, prev);
  }

  const ranked = Array.from(buckets.values())
    .map((b) => ({
      r: Math.round(b.r / b.count),
      g: Math.round(b.g / b.count),
      b: Math.round(b.b / b.count),
      score: b.score,
    }))
    .sort((a, b) => b.score - a.score);

  const p = ranked[0] || { r: 54, g: 23, b: 206 };
  const a =
    ranked.find((x) => Math.hypot(x.r - p.r, x.g - p.g, x.b - p.b) > 95) ||
    ranked[1] || { r: Math.min(255, p.r + 45), g: Math.max(0, p.g - 20), b: Math.max(0, p.b - 20) };

  const primary = rgbToHex(p.r, p.g, p.b);
  const accent = rgbToHex(a.r, a.g, a.b);
  // 연한 틴트 (93% 화이트 + 7% 메인 컬러)
  const tint = rgbToHex(255 * 0.93 + p.r * 0.07, 255 * 0.93 + p.g * 0.07, 255 * 0.93 + p.b * 0.07);
  // 다크 카드 (메인 컬러 딥 톤)
  const dark = rgbToHex(18 + p.r * 0.14, 18 + p.g * 0.14, 24 + p.b * 0.16);
  return { primary, accent, tint, dark };
}

function syncColorPaletteUi() {
  if ($('colorPrimary')) $('colorPrimary').value = state.colorPalette.primary;
  if ($('colorAccent')) $('colorAccent').value = state.colorPalette.accent;
  if ($('colorTint')) $('colorTint').value = state.colorPalette.tint;
  if ($('colorDark')) $('colorDark').value = state.colorPalette.dark;
  if ($('chkLockColorPalette')) $('chkLockColorPalette').checked = state.lockColorPalette;
}

function applyColorPaletteToCurrentPreview() {
  const pal = state.colorPalette;
  state.lockColorPalette = true;
  syncColorPaletteUi();

  if (state.currentBlueprint) {
    state.currentBlueprint.theme = {
      ...(state.currentBlueprint.theme || {}),
      primary: pal.primary,
      accent: pal.accent,
      sectionTint: pal.tint,
      sectionSoft: pal.tint,
      darkSurface: pal.dark,
      badgeBg: pal.accent,
      badgeText: '#FFFFFF',
      heroBgGradient: `radial-gradient(circle at 22% 28%, ${pal.accent}33 0%, transparent 48%), linear-gradient(135deg, ${pal.tint} 0%, #FFFFFF 55%, ${pal.primary}22 100%)`,
      heroTextColor: '#111111',
    };
    if (state.currentBlueprint.concept) {
      state.currentBlueprint.concept.palette = [pal.primary, pal.accent, pal.tint, pal.dark, '#FFFFFF'];
      renderConceptBanner(state.currentBlueprint.concept, state.currentEngine);
    }
    const html = renderCurrentBlueprintHtml();
    renderHtmlInPreview(html);
    showToast(`🎨 레퍼런스 컬러(${pal.primary} / ${pal.accent})를 현재 화면에 즉시 적용했습니다!`);
    return;
  }

  if (state.rawBodyHtml) {
    const cleaned = state.rawBodyHtml.replace(/<!--STUDIO_COLOR_OVERRIDE_START-->[\s\S]*?<!--STUDIO_COLOR_OVERRIDE_END-->/g, '');
    const css = `<!--STUDIO_COLOR_OVERRIDE_START--><style>
      .ev-hero, .m-hero, .m-hero-banner-card { background: radial-gradient(circle at 22% 28%, ${pal.accent}33 0%, transparent 48%), linear-gradient(135deg, ${pal.tint} 0%, #FFFFFF 55%, ${pal.primary}22 100%) !important; color: #111111 !important; }
      .ev-hero-pill, .m-hero-pill { color: #111111 !important; border-color: rgba(17,17,17,0.16) !important; background: rgba(255,255,255,0.75) !important; }
      .ev-section-tint, .m-bg-tint, .m-bg-soft { background: ${pal.tint} !important; }
      .ev-bento-dark, .m-bento-dark, .m-hub-main, .m-shelf-promo, .m-plan-main { background: linear-gradient(145deg, ${pal.dark} 0%, ${pal.primary} 100%) !important; }
      .ev-accent-word, .m-accent, .m-sc-disc-val, .m-col-tv { color: ${pal.accent} !important; }
      .m-tab-pill.is-active, .ev-hero-badge, .m-hero-badge, .m-cta-solid { background: ${pal.primary} !important; border-color: ${pal.primary} !important; color: #FFFFFF !important; }
    </style><!--STUDIO_COLOR_OVERRIDE_END-->`;
    const nextHtml = cleaned.includes('</head>') ? cleaned.replace('</head>', `${css}\n</head>`) : `${css}\n${cleaned}`;
    renderHtmlInPreview(nextHtml);
    showToast(`🎨 레퍼런스 컬러(${pal.primary} / ${pal.accent})를 현재 화면에 즉시 적용했습니다!`);
  }
}

function extractColorFromUploadedFile(file, applyImmediately = true) {
  if (!file || !file.type?.startsWith('image/')) {
    showToast('이미지 파일(PNG, JPG, WebP)을 선택해주세요.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const extracted = extractColorPaletteFromImage(img);
      state.colorPalette = extracted;
      state.lockColorPalette = true;
      syncColorPaletteUi();
      if (applyImmediately && (state.currentBlueprint || state.rawBodyHtml)) {
        applyColorPaletteToCurrentPreview();
      } else {
        showToast(`🎨 컬러 자동 추출 완료! (메인 ${extracted.primary} / 포인트 ${extracted.accent})`);
      }
    };
    img.src = String(reader.result || '');
  };
  reader.readAsDataURL(file);
}

const MAX_REF_IMAGES = 5;
const REF_ROLE_LABELS = { visual: '비주얼', mood: '무드', ui: 'UI' };
const REF_ROLE_ORDER = ['visual', 'mood', 'ui'];

function syncPrimaryRefDataUrl() {
  const visualOrMood =
    state.referenceImages.find((r) => r.role === 'visual') ||
    state.referenceImages.find((r) => r.role === 'mood') ||
    state.referenceImages[0];
  state.referenceImageDataUrl = visualOrMood?.dataUrl || null;
}

function renderReferenceList() {
  syncPrimaryRefDataUrl();
  const count = state.referenceImages.length;
  const roleLabel = REF_ROLE_LABELS[state.activeRefRole] || '비주얼';
  if ($('refCountBadge')) $('refCountBadge').textContent = `${count} / ${MAX_REF_IMAGES}`;

  document.querySelectorAll('#refRoleSegment .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.refrole === state.activeRefRole);
  });

  const dz = $('refDropzone');
  if (dz) dz.classList.toggle('is-full', count >= MAX_REF_IMAGES);
  if ($('refDropLabel')) {
    $('refDropLabel').textContent =
      count >= MAX_REF_IMAGES
        ? `✅ 최대 ${MAX_REF_IMAGES}장 첨부 완료 (기존 항목 삭제 후 추가 가능)`
        : `🖼️ [${roleLabel}] 레퍼런스 추가 · 클릭 / 드래그 / Cmd+V`;
  }

  const wrap = $('refListWrap');
  const grid = $('refListGrid');
  if (!wrap || !grid) return;

  if (!count) {
    wrap.classList.add('hidden');
    grid.innerHTML = '';
    return;
  }

  wrap.classList.remove('hidden');
  const vCnt = state.referenceImages.filter((r) => r.role === 'visual').length;
  const mCnt = state.referenceImages.filter((r) => r.role === 'mood').length;
  const uCnt = state.referenceImages.filter((r) => r.role === 'ui').length;
  if ($('refSummaryText')) {
    $('refSummaryText').textContent = `비주얼 ${vCnt} · 무드 ${mCnt} · UI ${uCnt} (태그 클릭=변경)`;
  }

  grid.innerHTML = '';
  state.referenceImages.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'ref-card';
    card.innerHTML = `
      <img class="ref-card-img" src="${item.dataUrl}" alt="레퍼런스" />
      <button type="button" class="ref-card-del" title="삭제">&times;</button>
      <div class="ref-card-foot">
        <button type="button" class="ref-role-pill is-${item.role}" title="클릭해서 비주얼·무드·UI 역할 변경">${REF_ROLE_LABELS[item.role] || '비주얼'}</button>
      </div>
    `;
    card.querySelector('.ref-card-del').addEventListener('click', (e) => {
      e.stopPropagation();
      state.referenceImages = state.referenceImages.filter((r) => r.id !== item.id);
      renderReferenceList();
    });
    card.querySelector('.ref-role-pill').addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = REF_ROLE_ORDER.indexOf(item.role);
      item.role = REF_ROLE_ORDER[(idx + 1) % REF_ROLE_ORDER.length];
      renderReferenceList();
      showToast(`레퍼런스 역할을 [${REF_ROLE_LABELS[item.role]}]로 변경했습니다.`);
    });
    grid.appendChild(card);
  });
}

function addReferenceImageFiles(fileList, role = state.activeRefRole) {
  const files = Array.from(fileList || []).filter((f) => f && f.type?.startsWith('image/'));
  if (!files.length) {
    showToast('이미지 파일(PNG, JPG, WebP)만 첨부할 수 있습니다.');
    return;
  }
  const remain = MAX_REF_IMAGES - state.referenceImages.length;
  if (remain <= 0) {
    showToast(`레퍼런스는 최대 ${MAX_REF_IMAGES}장까지 첨부할 수 있습니다. 기존 이미지를 삭제 후 추가해주세요.`, 3800);
    return;
  }
  const targets = files.slice(0, remain);
  const dropped = files.length - targets.length;
  const targetRole = ['visual', 'mood', 'ui'].includes(role) ? role : 'visual';

  targets.forEach((file, idx) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        if (state.referenceImages.length >= MAX_REF_IMAGES) return;
        const maxDim = 840;
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);

        const wasEmpty = state.referenceImages.length === 0;
        state.referenceImages.push({
          id: `ref_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          role: targetRole,
          dataUrl: compressed,
        });
        renderReferenceList();

        // 무드 레퍼런스이거나 첫 첨부 이미지면 대표 컬러 팔레트 자동 추출!
        if (targetRole === 'mood' || wasEmpty) {
          const extracted = extractColorPaletteFromImage(img);
          state.colorPalette = extracted;
          state.lockColorPalette = true;
          syncColorPaletteUi();
        }
        if (idx === targets.length - 1) {
          const extra = dropped > 0 ? ` (최대 5장 제한으로 ${dropped}장 제외)` : '';
          showToast(
            `🎨 [${REF_ROLE_LABELS[targetRole]}] 레퍼런스 ${targets.length}장 첨부 완료! (${state.referenceImages.length}/${MAX_REF_IMAGES})${extra}`,
            3800
          );
        }
      };
      img.onerror = () => showToast('레퍼런스 이미지를 읽지 못했습니다.');
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function clearReferenceImage() {
  state.referenceImages = [];
  state.referenceImageDataUrl = null;
  renderReferenceList();
  const input = $('refFileInput');
  if (input) input.value = '';
}

async function generatePage() {
  const specText = $('specTextarea').value.trim();
  if (!specText) {
    showToast('기획서 내용이 비어 있습니다. 피그마 링크를 불러오거나 샘플을 선택해보세요.');
    return;
  }

  const btn = $('btnGenerate');
  const txt = $('generateBtnText');
  btn.disabled = true;
  const wantsImg = Boolean(state.generateAiImages && state.settings.provider === 'gemini');
  txt.textContent = wantsImg
    ? '⏳ 1/2단계: 기획서 분석 & 모듈 설계 중...'
    : '⏳ 기획서 분석 및 화면 생성 중...';

  try {
    let data;
    if (state.backendAvailable) {
      const res = await fetch('./api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: state.settings.provider,
          apiKey: state.settings.apiKey,
          model: state.settings.model,
          specText,
          mood: state.mood,
          customPrompt: $('customPromptInput').value.trim(),
          canvasWidth: 1920,
          contentWidth: 1180,
          layoutMode: state.layoutMode,
          priority: state.priority,
          previewImageUrl: state.previewImageUrl,
          referenceImageDataUrl: state.referenceImageDataUrl,
        referenceImages: state.referenceImages,
          generateAiImages: state.generateAiImages,
          kvPlacement: state.kvPlacement,
          kvTextAlign: state.kvTextAlign,
          kvTextTone: state.kvTextTone,
          kvImgPos: state.kvImgPos,
          kvImgFit: state.kvImgFit,
        }),
      });
      data = await res.json();
      if (!res.ok) throw new Error(data.error || '화면 생성에 실패했습니다.');
    } else {
      data = await callAiClientDirect({
        provider: state.settings.provider,
        apiKey: state.settings.apiKey,
        model: state.settings.model,
        specText,
        mood: state.mood,
        customPrompt: $('customPromptInput').value.trim(),
        canvasWidth: 1920,
        contentWidth: 1180,
        layoutMode: state.layoutMode,
        priority: state.priority,
        previewImageUrl: state.previewImageUrl,
        referenceImageDataUrl: state.referenceImageDataUrl,
        referenceImages: state.referenceImages,
        colorPalette: state.lockColorPalette ? state.colorPalette : null,
        generateAiImages: state.generateAiImages,
        kvPlacement: state.kvPlacement,
        kvTextAlign: state.kvTextAlign,
        kvTextTone: state.kvTextTone,
        kvImgPos: state.kvImgPos,
        kvImgFit: state.kvImgFit,
        onProgress: (msg) => {
          txt.textContent = `⏳ ${msg}`;
        },
      });
    }

    state.currentBlueprint = data.blueprint || null;
    state.currentImages = data.images || {};
    state.customNoticeGroups = null;
    state.customEventBn = null;
    renderConceptBanner(data.concept, data.engine);
    const finalHtml =
      !state.currentBlueprint && (state.kvTextAlign !== 'left' || state.kvTextTone !== 'auto')
        ? applyKvPlacementToRawHtml(data.html)
        : data.html;
    renderHtmlInPreview(finalHtml);
    switchTab('preview');
    if (data.imageStatus === 'generated') {
      showToast('✨ AI 3D 키비주얼 이미지 + 1:1 와이어프레임 화면 생성 완료!', 4800);
    } else if (data.imageStatus === 'fallback_svg') {
      showToast(
        `✨ 화면 생성 완료! (AI 이미지 폴백 사유: ${(data.imageError || 'API 할당/권한 확인 필요').slice(0, 120)})`,
        6500
      );
    } else {
      showToast('이벤트 페이지 생성 완료! 상단에서 Figma로 바로 복사할 수 있습니다.');
    }
  } catch (err) {
    showToast(`생성 오류: ${err.message}`, 4500);
  } finally {
    btn.disabled = false;
    txt.textContent = '✨ 기획서대로 화면 생성하기';
  }
}

async function refinePage() {
  const rawInstruction = $('refineInput').value.trim();
  if (!rawInstruction) {
    showToast('수정하고 싶은 내용을 입력해주세요.');
    return;
  }
  const subHint =
    state.activeInlineEl && !state.activeInlineEl.dataset?.section
      ? ` [세부 선택 요소: ${describeSubElement(state.activeInlineEl)}]`
      : '';
  const instruction = `${rawInstruction}${subHint}`;

  const btn = $('btnRefine');
  btn.disabled = true;
  btn.textContent = '반영 중...';

  try {
    if (state.selectedSection?.key === 'tds-notice') {
      const specText = $('specTextarea').value.trim();
      const baseGroups =
        Array.isArray(state.customNoticeGroups) && state.customNoticeGroups.length > 0
          ? state.customNoticeGroups
          : extractNoticeGroupsFromSpec(specText);
      const res = await refineNoticeGroupsDirect({
        provider: state.settings.provider,
        apiKey: state.settings.apiKey,
        model: state.settings.model,
        currentGroups: baseGroups,
        specText,
        instruction,
      });
      state.customNoticeGroups = res.groups;
      renderHtmlInPreview(state.rawBodyHtml || state.currentHtml);
      $('refineInput').value = '';
      showToast('✅ 유의사항 수정 요청이 PC·MO에 반영되었습니다! ("꼭 확인하세요!" 고정 유지)');
      return;
    }

    let data;
    if (state.backendAvailable) {
      const res = await fetch('./api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: state.settings.provider,
          apiKey: state.settings.apiKey,
          model: state.settings.model,
          currentHtml: state.rawBodyHtml || state.currentHtml,
          currentBlueprint: state.currentBlueprint,
          currentImages: state.currentImages,
          specText: $('specTextarea').value.trim(),
          instruction,
          targetSection: state.selectedSection,
          canvasWidth: 1920,
          contentWidth: 1180,
          layoutMode: state.layoutMode,
          priority: state.priority,
          referenceImageDataUrl: state.referenceImageDataUrl,
        referenceImages: state.referenceImages,
          generateAiImages: state.generateAiImages,
          kvPlacement: state.kvPlacement,
          kvTextAlign: state.kvTextAlign,
          kvTextTone: state.kvTextTone,
          kvImgPos: state.kvImgPos,
          kvImgFit: state.kvImgFit,
        }),
      });
      data = await res.json();
      if (!res.ok) throw new Error(data.error || '수정에 실패했습니다.');
    } else {
      data = await callAiClientDirect({
        provider: state.settings.provider,
        apiKey: state.settings.apiKey,
        model: state.settings.model,
        currentHtml: state.rawBodyHtml || state.currentHtml,
        currentBlueprint: state.currentBlueprint,
        currentImages: state.currentImages,
        specText: $('specTextarea').value.trim(),
        instruction,
        targetSection: state.selectedSection,
        canvasWidth: 1920,
        contentWidth: 1180,
        layoutMode: state.layoutMode,
        priority: state.priority,
        previewImageUrl: state.previewImageUrl,
        referenceImageDataUrl: state.referenceImageDataUrl,
        referenceImages: state.referenceImages,
        colorPalette: state.lockColorPalette ? state.colorPalette : null,
        generateAiImages: state.generateAiImages,
        kvPlacement: state.kvPlacement,
        kvTextAlign: state.kvTextAlign,
        kvTextTone: state.kvTextTone,
        kvImgPos: state.kvImgPos,
        kvImgFit: state.kvImgFit,
        onProgress: (msg) => {
          btn.textContent = msg.includes('2/2') ? '이미지 렌더 중...' : '반영 중...';
        },
      });
    }

    if (data.blueprint) state.currentBlueprint = data.blueprint;
    if (data.images) state.currentImages = data.images;
    renderConceptBanner(data.concept, data.engine);
    renderHtmlInPreview(data.html);
    $('refineInput').value = '';
    showToast('수정 요청이 화면에 반영되었습니다!');
  } catch (err) {
    showToast(`수정 오류: ${err.message}`, 4500);
  } finally {
    btn.disabled = false;
    btn.textContent = '수정 반영';
  }
}

async function regenerateKvImageOnly() {
  if (!state.currentHtml && !state.currentBlueprint) {
    showToast('먼저 기획전 화면을 생성해주세요.');
    return;
  }
  const userKvPrompt = $('kvPromptInput')?.value?.trim() || '';
  const basePrompt =
    state.currentBlueprint?.imagePrompts?.kv ||
    `High-end studio 3D commercial product visual for ${state.currentTitle}, vibrant lighting, clean background`;
  const moodDir = getMoodArtDirectionHint(state.mood);
  const moodHint = moodDir ? ` Art direction mood: ${moodDir.imageEn}` : '';
  const colorHint = state.lockColorPalette
    ? ` Dominant color palette: ${state.colorPalette.primary} and ${state.colorPalette.accent} on a clean ${state.colorPalette.tint} background.`
    : '';
  const compHint = buildSamsungKvCompositionHint(state.kvPlacement, state.kvTextAlign);
  const kvAspectRatio = state.kvPlacement === 'card-box' ? '4:3' : '16:9';
  const variationPrompt = userKvPrompt
    ? `High-end commercial studio key visual: ${userKvPrompt}. Context: ${state.currentTitle}.${moodHint}${colorHint}${compHint} (seed ${Date.now() % 997})`
    : `${basePrompt}.${moodHint}${colorHint}${compHint} Fresh alternative camera angle and refined studio lighting composition (seed ${Date.now() % 997})`;

  const btn = $('btnRegenKvImage');
  btn.disabled = true;
  const prevLabel = btn.textContent;
  btn.textContent = '생성 중...';

  try {
    let dataUrl = null;
    if (state.backendAvailable) {
      const res = await fetch('./api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: state.settings.apiKey,
          prompt: variationPrompt,
          referenceImageDataUrl: state.referenceImageDataUrl,
        referenceImages: state.referenceImages,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'KV 이미지 생성에 실패했습니다.');
      dataUrl = json.dataUrl;
    } else {
      const imgRes = await generateAiImageDirect({
        provider: state.settings.provider,
        apiKey: state.settings.apiKey,
        prompt: variationPrompt,
        referenceImageDataUrl: state.referenceImageDataUrl,
        referenceImages: state.referenceImages,
        aspectRatio: kvAspectRatio,
      });
      dataUrl = imgRes?.dataUrl || null;
      if (!dataUrl && imgRes?.error) {
        throw new Error(imgRes.error);
      }
    }

    if (!dataUrl) {
      throw new Error('이미지 생성 응답이 비어 있습니다. API 키 권한/할당량을 확인해주세요.');
    }

    if (userKvPrompt && state.currentBlueprint) {
      state.currentBlueprint.imagePrompts = {
        ...(state.currentBlueprint.imagePrompts || {}),
        kv: userKvPrompt,
      };
    }
    state.currentImages = { ...(state.currentImages || {}), kv: dataUrl };
    applyKvPlacementNow(false);
    showToast('🎨 새 KV 이미지가 적용되었습니다! 카피·레이아웃은 그대로 유지됩니다.');
  } catch (err) {
    showToast(`KV 이미지 생성 오류: ${err.message}`, 4500);
  } finally {
    btn.textContent = prevLabel;
    setExportEnabled(Boolean(state.currentHtml));
  }
}

function applySample(sample, autoGenerate = true) {
  $('figmaUrlInput').value = sample.figmaUrl;
  $('specTextarea').value = sample.specText;
  state.currentTitle = sample.title;
  state.previewImageUrl = null;

  $('figmaMetaBox').classList.remove('hidden');
  $('figmaFileName').textContent = `${sample.title} (${sample.badge})`;
  $('figmaSectionBadge').textContent = '샘플 기획서';
  $('figmaThumbImg').classList.add('hidden');

  if (autoGenerate) {
    generatePage();
  }
}

function switchTab(tabName) {
  document.querySelectorAll('.tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.tab === tabName);
  });
  $('tabPreview').classList.toggle('hidden', tabName !== 'preview');
  $('tabCode').classList.toggle('hidden', tabName !== 'code');
  $('tabFigma').classList.toggle('hidden', tabName !== 'figma');

  if (tabName === 'figma') {
    refreshFigmaScenePreview();
  }
  updateSelectedSectionUi();
}

async function copyTextToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {}
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  if (!ok) {
    throw new Error('클립보드 권한이 차단되었습니다. 브라우저 주소창 권한을 확인해주세요.');
  }
}

function validateSvgXml(svg) {
  try {
    const parsed = new DOMParser().parseFromString(svg, 'image/svg+xml');
    const err = parsed.querySelector('parsererror');
    if (err) {
      return err.textContent?.slice(0, 140) || 'SVG XML 구문 오류';
    }
  } catch {}
  return null;
}

async function copyForFigmaSvg() {
  try {
    if (state.viewMode === 'both') {
      const pcScene = extractSceneGraph($('previewIframe'), `${state.currentTitle} (PC 1920)`);
      const moScene = extractSceneGraph($('moPreviewIframe'), `${state.currentTitle} (MO 720)`);
      const combinedSvg = buildCombinedPcMoFigmaSvg(pcScene, moScene);
      const xmlErr = validateSvgXml(combinedSvg);
      if (xmlErr) throw new Error(`SVG 생성 검증 오류: ${xmlErr}`);
      await copyTextToClipboard(combinedSvg);
      showToast('✅ PC 1920 + MO 720 동시 SVG 복사 완료! 피그마에서 Cmd+V 한 번으로 두 프레임이 나란히 생성됩니다.', 4800);
      return;
    }
    const scene = refreshFigmaScenePreview();
    if (!scene) {
      showToast('먼저 이벤트 페이지를 생성해주세요.');
      return;
    }
    const svg = buildFigmaSvg(scene);
    const xmlErr = validateSvgXml(svg);
    if (xmlErr) throw new Error(`SVG 생성 검증 오류: ${xmlErr}`);
    await copyTextToClipboard(svg);
    showToast(
      `✅ ${state.viewMode === 'mo' ? 'MO 720' : 'PC 1920'} Figma 붙여넣기용 SVG 복사 완료! 이제 캔버스에서 Cmd+V 를 누르세요.`,
      4500
    );
  } catch (err) {
    showToast(`Figma 복사 오류: ${err.message}`, 5000);
  }
}

function downloadSvgFile() {
  let svg = '';
  let suffix = state.viewMode === 'mo' ? '_MO_720' : '_PC_1920';
  if (state.viewMode === 'both') {
    const pcScene = extractSceneGraph($('previewIframe'), `${state.currentTitle} (PC 1920)`);
    const moScene = extractSceneGraph($('moPreviewIframe'), `${state.currentTitle} (MO 720)`);
    svg = buildCombinedPcMoFigmaSvg(pcScene, moScene);
    suffix = '_PC1920_MO720';
  } else {
    const scene = refreshFigmaScenePreview();
    if (!scene) {
      showToast('먼저 이벤트 페이지를 생성해주세요.');
      return;
    }
    svg = buildFigmaSvg(scene);
  }
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(state.currentTitle || 'event-page').replace(/[^a-zA-Z0-9가-힣_-]/g, '_')}${suffix}.svg`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('✅ SVG 저장 완료! Figma 웹/앱 캔버스에 드래그 앤 드롭하면 프레임으로 열립니다.', 4500);
}

function exportProjectFile() {
  const snap = getCurrentProjectSnapshot();
  const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(snap.title || 'event-project').replace(/[^a-zA-Z0-9가-힣_-]/g, '_')}.eventstudio.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('프로젝트 파일(.eventstudio.json)을 저장했습니다. 웹/로컬 어디서든 불러와 이어서 작업하세요.');
}

function importProjectFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const snap = JSON.parse(String(reader.result || ''));
      if (!snap.html && !snap.specText) {
        throw new Error('올바른 프로젝트 파일이 아닙니다.');
      }
      applyProjectSnapshot(snap);
    } catch (err) {
      showToast(`불러오기 오류: ${err.message}`, 4000);
    }
  };
  reader.readAsText(file);
}

async function copyForFigmaPluginJson() {
  try {
    if (state.viewMode === 'both') {
      const pcScene = extractSceneGraph($('previewIframe'), `${state.currentTitle} (PC 1920)`);
      const moScene = extractSceneGraph($('moPreviewIframe'), `${state.currentTitle} (MO 720)`);
      const combined = buildCombinedPcMoPluginPayload(pcScene, moScene);
      await copyTextToClipboard(JSON.stringify(combined));
      const totalAl = (pcScene.stats?.autoLayouts || 0) + (moScene.stats?.autoLayouts || 0);
      showToast(
        `✅ PC+MO 오토레이아웃 플러그인 JSON 복사 완료! (오토레이아웃 ${totalAl}개) Figma 플러그인에 붙여넣으세요.`,
        4800
      );
      return;
    }
    const scene = refreshFigmaScenePreview();
    if (!scene) {
      showToast('먼저 이벤트 페이지를 생성해주세요.');
      return;
    }
    await copyTextToClipboard(JSON.stringify(scene));
    showToast(
      `✅ 오토레이아웃 플러그인 JSON 복사 완료! (오토레이아웃 ${scene.stats?.autoLayouts || 0}개) Figma 플러그인에 붙여넣으세요.`,
      4800
    );
  } catch (err) {
    showToast(`JSON 복사 오류: ${err.message}`, 5000);
  }
}

async function copyHtmlCode() {
  if (!state.currentHtml) return;
  await navigator.clipboard.writeText(state.currentHtml);
  showToast('HTML/CSS 코드가 클립보드에 복사되었습니다.');
}

function downloadHtmlFile() {
  if (!state.currentHtml) return;
  const blob = new Blob([state.currentHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${state.currentTitle.replace(/[^a-zA-Z0-9가-힣_-]/g, '_') || 'event-page'}.html`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('HTML 파일 다운로드 완료!');
}

async function downloadPngFile() {
  const scene = refreshFigmaScenePreview();
  if (!scene) return;
  try {
    showToast('고해상도(2x) PNG 렌더링 중...');
    const blob = await renderSceneToPngBlob(scene, 2);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.currentTitle.replace(/[^a-zA-Z0-9가-힣_-]/g, '_') || 'event-page'}.png`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('PNG 이미지 저장 완료!');
  } catch (err) {
    showToast(`PNG 저장 오류: ${err.message}`);
  }
}

function syncSettingsModalVisibility() {
  const isLocal = $('settingProvider').value === 'local';
  $('modelFieldGroup').classList.toggle('hidden', isLocal);
  $('apiKeyFieldGroup').classList.toggle('hidden', isLocal);
}

function openSettingsModal() {
  $('settingFigmaToken').value = state.settings.figmaToken || '';
  $('settingProvider').value = state.settings.provider || 'local';
  $('settingModel').value = state.settings.model || '';
  $('settingApiKey').value = state.settings.apiKey || '';
  syncSettingsModalVisibility();
  $('settingsModal').classList.remove('hidden');
}

function closeSettingsModal() {
  $('settingsModal').classList.add('hidden');
}

async function init() {
  setupAuthGate();
  updateEngineStatusUi();
  renderSavedProjectsList();

  // 초기 진입 시에는 항상 깔끔한 점선 대기 화면을 유지 (이전 작업이 있으면 하단 버튼 클릭 시에만 복원)
  const autosaved = loadAutosave();
  const isLegacySample = Boolean(
    autosaved &&
      ((autosaved.figmaUrl && /\/SAMPLE00\d\//i.test(autosaved.figmaUrl)) ||
        (autosaved.html && /다채로운 혜택으로 만나는[\s\S]{0,40}플래그십 페스타/.test(autosaved.html)))
  );
  const resumeBtn = $('btnResumeAutosave');
  if (resumeBtn && autosaved && autosaved.html && !isLegacySample) {
    resumeBtn.textContent = `↺ 이전 작업 이어하기 (${autosaved.title || '최근 시안'})`;
    resumeBtn.classList.remove('hidden');
    resumeBtn.addEventListener('click', () => {
      applyProjectSnapshot(autosaved, false);
    });
  }

  // 로컬 서버 API 가용 여부는 비동기 확인 (초기 화면 깜빡임 없이 즉시 이벤트 바인딩)
  fetch('./api/health')
    .then(async (healthRes) => {
      if (healthRes.ok && (healthRes.headers.get('content-type') || '').includes('application/json')) {
        const health = await healthRes.json();
        if (health?.ok) {
          state.backendAvailable = true;
          state.serverDefaults = health.defaults || {};
          if (
            state.settings.provider === 'local' &&
            !localStorage.getItem(STORAGE_KEY) &&
            state.serverDefaults.aiProvider &&
            state.serverDefaults.aiProvider !== 'local'
          ) {
            state.settings.provider = state.serverDefaults.aiProvider;
          }
          updateEngineStatusUi();
        }
      }
    })
    .catch(() => {
      state.backendAvailable = false;
    });

  // Event bindings
  $('btnSaveSnapshot').addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!state.currentHtml) {
      showToast('보관할 생성 화면이 없습니다.');
      return;
    }
    const snap = getCurrentProjectSnapshot();
    state.savedProjects.unshift(snap);
    persistSavedProjects();
    renderSavedProjectsList();
    showToast(`"${snap.title}" 시안을 내 작업 목록에 보관했습니다.`);
  });
  $('btnDownloadSvg').addEventListener('click', downloadSvgFile);
  $('btnExportProject').addEventListener('click', exportProjectFile);
  $('btnImportProject').addEventListener('click', () => $('projectFileInput').click());
  $('projectFileInput').addEventListener('change', (e) => {
    importProjectFile(e.target.files?.[0]);
    e.target.value = '';
  });
  $('specTextarea').addEventListener('input', saveAutosave);
  $('btnClearSpec')?.addEventListener('click', () => {
    // 1. 기획서 영역 초기화
    $('figmaUrlInput').value = '';
    $('specTextarea').value = '';
    $('figmaMetaBox')?.classList.add('hidden');
    if ($('figmaThumbImg')) {
      $('figmaThumbImg').src = '';
      $('figmaThumbImg').classList.add('hidden');
    }
    state.previewImageUrl = null;
    state.currentTitle = 'AI Event Promotion';

    // 2. 디자인 영역 초기화 (레퍼런스 · 컬러 고정 · 무드 · 추가 디렉팅 · KV 설정)
    state.activeRefRole = 'visual';
    clearReferenceImage();
    if ($('customPromptInput')) $('customPromptInput').value = '';
    state.mood = 'AI 자유 제안';
    document.querySelectorAll('#moodChips .chip').forEach((c) => {
      c.classList.toggle('active', c.dataset.mood === state.mood);
    });
    state.lockColorPalette = false;
    state.colorPalette = {
      primary: '#3617CE',
      accent: '#FF404E',
      tint: '#F5F5F5',
      dark: '#0F005B',
    };
    syncColorPaletteUi();
    state.kvPlacement = 'bg-seamless';
    state.kvTextAlign = 'left';
    state.kvTextTone = 'auto';
    state.kvImgPos = 'center';
    state.kvImgFit = 'cover';
    syncKvPlacementUi();

    // 3. 캔버스 & 부분 수정 상태 초기화 (API 설정·보관함은 유지)
    clearSelectedSection();
    if ($('kvPromptInput')) $('kvPromptInput').value = '';
    if ($('refineInput')) $('refineInput').value = '';
    state.rawBodyHtml = '';
    state.currentHtml = '';
    state.currentPcHtml = '';
    state.currentMoHtml = '';
    state.currentBlueprint = null;
    state.currentImages = {};
    state.currentConcept = null;
    state.customNoticeGroups = null;
    state.customEventBn = null;
    state.lastScene = null;

    if ($('previewIframe')) {
      $('previewIframe').srcdoc = '';
      delete $('previewIframe').dataset.contentHeight;
    }
    if ($('moPreviewIframe')) {
      $('moPreviewIframe').srcdoc = '';
      delete $('moPreviewIframe').dataset.contentHeight;
    }
    if ($('codeEditor')) $('codeEditor').value = '';
    $('conceptBanner')?.classList.add('hidden');
    $('canvasFrameWrapper')?.classList.add('hidden');
    $('emptyState')?.classList.remove('hidden');
    if ($('canvasSizeInfo')) $('canvasSizeInfo').textContent = '대기 중';
    setExportEnabled(false);

    showToast('기획서 · 디자인 설정 · 캔버스를 처음 상태로 초기화했습니다.');
  });
  $('btnFetchFigma').addEventListener('click', fetchFigmaLink);
  $('figmaUrlInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') fetchFigmaLink();
  });

  $('btnGenerate').addEventListener('click', generatePage);
  $('btnRefine').addEventListener('click', refinePage);
  $('btnRegenKvImage')?.addEventListener('click', regenerateKvImageOnly);
  $('chkAiImages')?.addEventListener('change', (e) => {
    state.generateAiImages = Boolean(e.target.checked);
  });

  // 스타일 레퍼런스 이미지 최대 5장 (비주얼 / 무드 / UI 구분 · 클릭 / 다중 드래그 / Cmd+V 붙여넣기)
  $('refRoleSegment')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn || !btn.dataset.refrole) return;
    state.activeRefRole = btn.dataset.refrole;
    renderReferenceList();
  });

  const refDropzone = $('refDropzone');
  const refFileInput = $('refFileInput');
  if (refDropzone && refFileInput) {
    refDropzone.addEventListener('click', (e) => {
      if (e.target.closest('#btnRemoveRef')) return;
      if (state.referenceImages.length >= MAX_REF_IMAGES) {
        showToast(`레퍼런스는 최대 ${MAX_REF_IMAGES}장까지 첨부할 수 있습니다.`);
        return;
      }
      refFileInput.click();
    });
    refFileInput.addEventListener('change', (e) => {
      if (e.target.files?.length) addReferenceImageFiles(e.target.files);
      e.target.value = '';
    });
    refDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      refDropzone.classList.add('is-dragover');
    });
    refDropzone.addEventListener('dragleave', () => {
      refDropzone.classList.remove('is-dragover');
    });
    refDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      refDropzone.classList.remove('is-dragover');
      if (e.dataTransfer?.files?.length) addReferenceImageFiles(e.dataTransfer.files);
    });
  }
  $('btnRemoveRef')?.addEventListener('click', (e) => {
    e.stopPropagation();
    clearReferenceImage();
    showToast('레퍼런스 이미지를 모두 제거했습니다.');
  });
  window.addEventListener('paste', (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const files = [];
    for (const item of items) {
      if (item.type && item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) files.push(f);
      }
    }
    if (files.length) {
      e.preventDefault();
      addReferenceImageFiles(files);
    }
  });
  renderReferenceList();
  $('refineInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !$('btnRefine').disabled) refinePage();
  });

  $('btnEmptyGoDesign')?.addEventListener('click', () => {
    switchSidebarTab($('specTextarea')?.value?.trim() ? 'design' : 'spec');
  });

  $('btnCopyFigmaSvg').addEventListener('click', copyForFigmaSvg);
  $('btnCopyFigmaJson').addEventListener('click', copyForFigmaPluginJson);
  $('btnCopyHtml').addEventListener('click', copyHtmlCode);
  $('btnDownloadHtml').addEventListener('click', downloadHtmlFile);
  $('btnDownloadPng').addEventListener('click', downloadPngFile);
  $('btnRefreshScene').addEventListener('click', () => {
    refreshFigmaScenePreview();
    showToast('레이어 구조를 다시 스캔했습니다.');
  });

  $('btnApplyCode').addEventListener('click', () => {
    renderHtmlInPreview($('codeEditor').value, { skipCompose: true });
    switchTab('preview');
    showToast('수정한 HTML/CSS가 캔버스에 반영되었습니다.');
  });

  // TDS 공식 컴포넌트 부착 토글 (실시간 즉시 재조립)
  const recomposeShell = () => {
    state.includeGnb = $('chkIncludeGnb').checked;
    state.includeEventBn = $('chkIncludeEventBn') ? $('chkIncludeEventBn').checked : true;
    state.includeNotice = $('chkIncludeNotice').checked;
    state.includeFooter = $('chkIncludeFooter').checked;
    state.includeSticky = $('chkIncludeSticky') ? $('chkIncludeSticky').checked : true;
    $('stickyStyleSegment')?.classList.toggle('hidden', !state.includeSticky);
    if (state.rawBodyHtml || state.currentHtml) {
      renderHtmlInPreview(state.rawBodyHtml || state.currentHtml);
    }
  };
  $('chkIncludeGnb').addEventListener('change', recomposeShell);
  $('chkIncludeEventBn')?.addEventListener('change', recomposeShell);
  $('chkIncludeNotice').addEventListener('change', recomposeShell);
  $('chkIncludeFooter').addEventListener('change', recomposeShell);
  $('chkIncludeSticky')?.addEventListener('change', recomposeShell);
  $('stickyStyleSegment')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    document.querySelectorAll('#stickyStyleSegment .seg-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.stickyStyle = btn.dataset.sticky || 'split';
    if (state.rawBodyHtml || state.currentHtml) {
      renderHtmlInPreview(state.rawBodyHtml || state.currentHtml);
    }
    saveAutosave();
  });

  // 제작 우선순위 전환 (PC 1920 우선 <-> MO 720 우선)
  $('prioritySegment').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    document.querySelectorAll('#prioritySegment .seg-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.priority = btn.dataset.priority || 'pc';
    // 현재 단일 뷰라면 선택한 우선순위 디바이스로 바로 포커스 전환 (AI 재호출 없음!)
    if (state.viewMode !== 'both') {
      setViewMode(state.priority);
    }
    saveAutosave();
  });

  // PC 배경 규격 전환 (1920 풀배경 <-> 1180 박스형: AI 재호출 없이 즉시 반영!)
  $('widthSegment').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    document.querySelectorAll('#widthSegment .seg-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.layoutMode = btn.dataset.mode || 'pc-full';
    // MO 단일 보기 중이었다면 PC 뷰로 자동 전환해 1920 <-> 1180 변화를 바로 확인
    if (state.viewMode === 'mo') {
      setViewMode('pc');
    }
    if (state.currentBlueprint) {
      const nextHtml = renderCurrentBlueprintHtml();
      renderHtmlInPreview(nextHtml);
    } else if (state.rawBodyHtml || state.currentHtml) {
      renderHtmlInPreview(state.rawBodyHtml || state.currentHtml);
    }
    updateSizeBadge();
    showToast(
      state.layoutMode === 'pc-boxed'
        ? '📦 PC 1180 박스형 적용 완료 (KV 포함 전체 1180px 고정)'
        : '🖥️ PC 1920 풀배경 적용 완료 (배경 1920px · 콘텐츠 1180px)'
    );
  });

  function setViewMode(nextMode) {
    state.viewMode = nextMode;
    state.canvasWidth = nextMode === 'mo' ? 720 : 1920;
    state.contentWidth = nextMode === 'mo' ? 720 : 1180;
    document.querySelectorAll('#viewportSwitch .vp-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.view === nextMode);
    });
    state.currentHtml = nextMode === 'mo' ? state.currentMoHtml || state.currentHtml : state.currentPcHtml || state.currentHtml;
    if (state.currentHtml) $('codeEditor').value = state.currentHtml;
    updateSizeBadge();
    applyZoom();
    refreshFigmaScenePreview();
    saveAutosave();
  }

  // 상단 뷰포트 전환 (PC 1920 / MO 720 / 동시 비교 — AI 재호출 없이 즉시 변환!)
  $('viewportSwitch').addEventListener('click', (e) => {
    const btn = e.target.closest('.vp-btn');
    if (!btn) return;
    setViewMode(btn.dataset.view);
  });

  $('btnToggleGuide').addEventListener('click', () => {
    state.showGuide = !state.showGuide;
    updateGuideOverlay();
  });

  $('btnSelectMode')?.addEventListener('click', () => {
    state.selectMode = !state.selectMode;
    $('btnSelectMode').classList.toggle('active-toggle', state.selectMode);
    if (!state.selectMode) clearSelectedSection();
    showToast(
      state.selectMode
        ? '🎯 영역 선택 모드 ON — 캔버스에서 수정할 섹션을 클릭하세요.'
        : '영역 선택 모드 OFF — 탭·아코디언을 자유롭게 클릭할 수 있습니다.'
    );
  });
  $('btnClearSelectedSec')?.addEventListener('click', clearSelectedSection);
  $('btnInlineEditSec')?.addEventListener('click', toggleInlineTextEdit);
  $('btnMoveSecUp')?.addEventListener('click', () => moveSelectedSection(-1));
  $('btnMoveSecDown')?.addEventListener('click', () => moveSelectedSection(1));
  $('btnDeleteSec')?.addEventListener('click', deleteSelectedSection);

  // KV 이미지 방식 (삼성형 전체 배경 / 배경 자연합성 / 개별 오브제) & 텍스트 위치 (좌/우/상단/중앙) 즉시 반영
  const handleKvPlacementClick = (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn || !btn.dataset.kvplace) return;
    state.kvPlacement = btn.dataset.kvplace;
    applyKvPlacementNow(true);
  };
  $('kvPlacementSegment')?.addEventListener('click', handleKvPlacementClick);
  $('kvPlacementDesignSegment')?.addEventListener('click', handleKvPlacementClick);

  const handleKvTextAlignClick = (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn || !btn.dataset.kvalign) return;
    state.kvTextAlign = btn.dataset.kvalign;
    applyKvPlacementNow(true);
  };
  $('kvTextAlignSegment')?.addEventListener('click', handleKvTextAlignClick);
  $('kvTextAlignDesignSegment')?.addEventListener('click', handleKvTextAlignClick);

  $('kvTextToneSegment')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn || !btn.dataset.kvtone) return;
    state.kvTextTone = btn.dataset.kvtone;
    applyKvPlacementNow(true);
  });

  $('kvImgPosSegment')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn || !btn.dataset.kvpos) return;
    state.kvImgPos = btn.dataset.kvpos;
    applyKvPlacementNow(true);
  });

  $('kvImgFitSegment')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn || !btn.dataset.kvfit) return;
    state.kvImgFit = btn.dataset.kvfit;
    applyKvPlacementNow(true);
  });

  $('btnUploadKvImg')?.addEventListener('click', () => $('kvUploadImgInput')?.click());
  $('kvPromptInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !$('btnRegenKvImage')?.disabled) {
      regenerateKvImageOnly();
    }
  });
  $('kvUploadImgInput')?.addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (f) uploadKvImageFile(f);
    e.target.value = '';
  });
  syncKvPlacementUi();

  // 세부 요소 구조 편집 (상위 선택 · 복제 · 순서 이동 · 삭제) & 스타일 편집
  const markDomDirty = () => {
    state.domDirty = true;
    const inlineBtn = $('btnInlineEditSec');
    if (inlineBtn) {
      inlineBtn.textContent = '✅ 저장';
      inlineBtn.classList.add('active-toggle');
    }
  };

  $('btnElSelectParent')?.addEventListener('click', () => {
    const el = state.activeInlineEl;
    if (!el) return;
    const sec = el.closest?.('[data-section]');
    let parent = el.parentElement;
    // 단순 wrapper(.ev-inner 등)는 건너뛰고 의미 있는 상위 요소 선택
    while (parent && sec && parent !== sec && parent.classList?.contains('ev-inner')) {
      parent = parent.parentElement;
    }
    if (parent && sec && parent !== sec && sec.contains(parent)) {
      setActiveInlineElement(parent);
    } else {
      showToast('섹션 최상위 영역입니다.');
    }
  });

  $('btnElDuplicate')?.addEventListener('click', () => {
    const el = state.activeInlineEl;
    if (!el || el.dataset?.section || !el.parentElement) return;
    const clone = el.cloneNode(true);
    clone.removeAttribute('data-studio-sub-el');
    clone.removeAttribute('data-studio-sub-hover');
    clone.classList?.remove('is-active');
    el.after(clone);
    commitInlineTextEdits(false);
    showToast(`➕ [${describeSubElement(el)}] 요소를 복제해 추가했습니다! (PC·MO 동시 반영)`);
  });

  const swapActiveSibling = (delta) => {
    const el = state.activeInlineEl;
    if (!el || el.dataset?.section || !el.parentElement) return;
    const parent = el.parentElement;
    const siblings = Array.from(parent.children);
    const idx = siblings.indexOf(el);
    const nextIdx = idx + delta;
    if (idx === -1 || nextIdx < 0 || nextIdx >= siblings.length) return;
    if (delta < 0) {
      parent.insertBefore(el, siblings[nextIdx]);
    } else {
      parent.insertBefore(el, siblings[nextIdx].nextSibling);
    }
    commitInlineTextEdits(false);
    showToast(`요소 순서를 ${delta < 0 ? '앞으로' : '뒤로'} 이동했습니다!`);
  };
  $('btnElSwapPrev')?.addEventListener('click', () => swapActiveSibling(-1));
  $('btnElSwapNext')?.addEventListener('click', () => swapActiveSibling(1));

  $('btnElDelete')?.addEventListener('click', () => {
    const el = state.activeInlineEl;
    if (!el || el.dataset?.section) return;
    if (el.closest?.('[data-notice-fixed="1"], .tds-notice-head')) {
      showToast('🔒 "꼭 확인하세요!" 영역은 삭제할 수 없습니다.');
      return;
    }
    const label = describeSubElement(el);
    el.remove();
    state.activeInlineEl = null;
    commitInlineTextEdits(false);
    showToast(`🗑️ [${label}] 요소만 삭제했습니다! (PC·MO 동시 반영)`);
  });

  $('elTextColor')?.addEventListener('input', (e) => {
    if (!state.activeInlineEl) return;
    state.activeInlineEl.style.color = e.target.value;
    markDomDirty();
  });
  $('elBgColor')?.addEventListener('input', (e) => {
    if (!state.activeInlineEl) return;
    state.activeInlineEl.style.background = e.target.value;
    markDomDirty();
  });
  $('btnElFontUp')?.addEventListener('click', () => {
    if (!state.activeInlineEl) return;
    const win = getSelectedTargetIframe()?.contentWindow;
    const cur = win ? parseFloat(win.getComputedStyle(state.activeInlineEl).fontSize) || 18 : 18;
    state.activeInlineEl.style.fontSize = `${Math.min(96, Math.round(cur + 2))}px`;
    markDomDirty();
    setActiveInlineElement(state.activeInlineEl);
  });
  $('btnElFontDown')?.addEventListener('click', () => {
    if (!state.activeInlineEl) return;
    const win = getSelectedTargetIframe()?.contentWindow;
    const cur = win ? parseFloat(win.getComputedStyle(state.activeInlineEl).fontSize) || 18 : 18;
    state.activeInlineEl.style.fontSize = `${Math.max(10, Math.round(cur - 2))}px`;
    markDomDirty();
    setActiveInlineElement(state.activeInlineEl);
  });
  $('btnElBold')?.addEventListener('click', () => {
    if (!state.activeInlineEl) return;
    const win = getSelectedTargetIframe()?.contentWindow;
    const cur = win ? parseInt(win.getComputedStyle(state.activeInlineEl).fontWeight, 10) || 400 : 400;
    state.activeInlineEl.style.fontWeight = cur >= 700 ? '400' : '800';
    markDomDirty();
  });
  const adjustActiveRadius = (delta) => {
    if (!state.activeInlineEl) return;
    const win = getSelectedTargetIframe()?.contentWindow;
    const cur = win ? parseFloat(win.getComputedStyle(state.activeInlineEl).borderRadius) || 0 : 0;
    const next = Math.max(0, Math.min(999, Math.round(cur + delta)));
    state.activeInlineEl.style.borderRadius = `${next}px`;
    markDomDirty();
  };
  $('btnElRadiusDown')?.addEventListener('click', () => adjustActiveRadius(-4));
  $('btnElRadiusUp')?.addEventListener('click', () => adjustActiveRadius(4));
  $('btnElReplaceImg')?.addEventListener('click', () => $('elReplaceImgInput')?.click());
  $('elReplaceImgInput')?.addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (f) replaceImageInSelectedSection(f);
    e.target.value = '';
  });
  $('btnElNudgeLeft')?.addEventListener('click', () => { nudgeActiveInlineEl(-8, 0); markDomDirty(); });
  $('btnElNudgeRight')?.addEventListener('click', () => { nudgeActiveInlineEl(8, 0); markDomDirty(); });
  $('btnElNudgeUp')?.addEventListener('click', () => { nudgeActiveInlineEl(0, -8); markDomDirty(); });
  $('btnElNudgeDown')?.addEventListener('click', () => { nudgeActiveInlineEl(0, 8); markDomDirty(); });
  $('btnElResetPos')?.addEventListener('click', () => { nudgeActiveInlineEl(0, 0, true); markDomDirty(); });

  // 컬러 레퍼런스 팔레트 바인딩
  const bindColorInput = (id, key) => {
    $(id)?.addEventListener('input', (e) => {
      state.colorPalette[key] = e.target.value;
      state.lockColorPalette = true;
      if ($('chkLockColorPalette')) $('chkLockColorPalette').checked = true;
    });
  };
  bindColorInput('colorPrimary', 'primary');
  bindColorInput('colorAccent', 'accent');
  bindColorInput('colorTint', 'tint');
  bindColorInput('colorDark', 'dark');
  $('chkLockColorPalette')?.addEventListener('change', (e) => {
    state.lockColorPalette = Boolean(e.target.checked);
  });
  $('btnPickColorImg')?.addEventListener('click', () => $('colorRefFileInput')?.click());
  $('colorRefFileInput')?.addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (f) extractColorFromUploadedFile(f, true);
    e.target.value = '';
  });
  $('btnApplyColorsNow')?.addEventListener('click', applyColorPaletteToCurrentPreview);

  window.addEventListener('resize', () => {
    if (state.zoom === 'fit' && state.currentHtml) {
      applyZoom();
    } else {
      positionFloatingSectionToolbar();
    }
  });
  $('tabPreview')?.addEventListener('scroll', positionFloatingSectionToolbar, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.selectedSection && !state.inlineEditActive) {
      clearSelectedSection();
    }
  });

  // Mood chips
  $('moodChips').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    document.querySelectorAll('#moodChips .chip').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    state.mood = btn.dataset.mood;
  });

  // 라이트 / 다크 테마 초기화 & 전환
  let savedTheme = 'light';
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || 'light';
  } catch {}
  applyTheme(savedTheme);
  $('btnToggleTheme')?.addEventListener('click', () => {
    const cur = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });

  // 좌측 3단계 사이드바 탭 전환
  $('sidebarTabs')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.sb-tab');
    if (!btn) return;
    switchSidebarTab(btn.dataset.sbtab);
  });
  $('btnGoDesignStep')?.addEventListener('click', () => {
    if (!$('specTextarea')?.value?.trim()) {
      showToast('먼저 피그마 링크를 불러오거나 기획서·컨셉 내용을 입력해주세요.');
      return;
    }
    switchSidebarTab('design');
  });
  switchSidebarTab('spec');

  // 상단 내보내기·파일 드롭다운
  const exportBtn = $('btnToggleExportMenu');
  const exportMenu = $('exportDropdown');
  if (exportBtn && exportMenu) {
    exportBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      exportMenu.classList.toggle('hidden');
    });
    exportMenu.addEventListener('click', () => {
      exportMenu.classList.add('hidden');
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest?.('#exportMenuWrap')) {
        exportMenu.classList.add('hidden');
      }
    });
  }

  // Tabs
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });

  // Zoom controls
  $('zoomGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.zoom-btn');
    if (!btn) return;
    document.querySelectorAll('.zoom-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.zoom = btn.dataset.zoom === 'fit' ? 'fit' : Number(btn.dataset.zoom);
    applyZoom();
  });

  // Settings Modal
  $('btnOpenSettings').addEventListener('click', openSettingsModal);
  $('btnCloseSettings').addEventListener('click', closeSettingsModal);
  $('btnCancelSettings').addEventListener('click', closeSettingsModal);
  $('settingProvider').addEventListener('change', syncSettingsModalVisibility);
  $('btnTestFigmaToken')?.addEventListener('click', async () => {
    const out = $('figmaTokenTestResult');
    const btn = $('btnTestFigmaToken');
    const token = $('settingFigmaToken').value.trim();
    if (!out || !btn) return;
    btn.disabled = true;
    btn.textContent = '확인 중...';
    out.classList.remove('hidden');
    out.style.color = '#9ca3af';
    out.textContent = 'Figma 서버에 토큰 계정을 확인하는 중...';
    try {
      const info = await testFigmaTokenDirect(token);
      out.style.color = '#86efac';
      out.textContent = info.warning
        ? `✅ ${info.warning}`
        : `✅ 정상 연결됨: ${info.handle || '사용자'} (${info.email || '이메일 비공개'}) — 이 계정으로 열리는 파일만 불러올 수 있습니다.`;
    } catch (err) {
      out.style.color = '#fca5a5';
      out.textContent = `❌ ${err.message}`;
    } finally {
      btn.disabled = false;
      btn.textContent = '토큰 확인';
    }
  });
  $('btnSaveSettings').addEventListener('click', () => {
    let provider = $('settingProvider').value;
    let model = $('settingModel').value.trim();
    const apiKey = $('settingApiKey').value.trim();
    if (apiKey.startsWith('AIza') && provider !== 'gemini') {
      provider = 'gemini';
      $('settingProvider').value = 'gemini';
    } else if (apiKey.startsWith('sk-') && !apiKey.startsWith('sk-ant-') && provider !== 'openai') {
      provider = 'openai';
      $('settingProvider').value = 'openai';
    } else if (apiKey.startsWith('sk-ant-') && provider !== 'anthropic') {
      provider = 'anthropic';
      $('settingProvider').value = 'anthropic';
    }
    // 다른 엔진의 모델명이 잘못 남아 있으면 자동 초기화
    if (provider === 'openai' && /^gemini-|^claude-/i.test(model)) model = '';
    if (provider === 'gemini' && /^gpt-|^o[134]|^claude-/i.test(model)) model = '';
    if (provider === 'anthropic' && /^gemini-|^gpt-/i.test(model)) model = '';
    $('settingModel').value = model;
    saveSettings({
      figmaToken: $('settingFigmaToken').value.replace(/\s+/g, ''),
      provider,
      model,
      apiKey,
    });
    closeSettingsModal();
    showToast(`설정이 저장되었습니다. (${provider.toUpperCase()})`);
  });
}

init();
