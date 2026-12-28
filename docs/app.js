import { extractSceneGraph, buildFigmaSvg, renderSceneToPngBlob } from './figma-bridge.js?v=6';
import {
  CLIENT_SAMPLE_SPECS,
  generateLocalClientPage,
  fetchFigmaClientDirect,
  callAiClientDirect,
} from './client-engine.js?v=6';
import { composeWithTdsComponents } from './tds-components.js?v=6';

const STORAGE_KEY = 'figma_event_studio_settings_v1';
const AUTOSAVE_KEY = 'figma_event_studio_autosave_v5';
const PROJECTS_KEY = 'figma_event_studio_projects_v1';

const state = {
  backendAvailable: false,
  samples: [],
  savedProjects: loadSavedProjects(),
  layoutMode: 'pc-full',
  canvasWidth: 1920,
  contentWidth: 1180,
  includeGnb: true,
  includeNotice: true,
  includeFooter: true,
  zoom: 'fit',
  showGuide: true,
  mood: 'AI 자유 제안',
  rawBodyHtml: '',
  currentHtml: '',
  currentConcept: null,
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
    layoutMode: state.layoutMode,
    canvasWidth: state.canvasWidth,
    contentWidth: state.contentWidth,
    includeGnb: state.includeGnb,
    includeNotice: state.includeNotice,
    includeFooter: state.includeFooter,
    mood: state.mood,
    customPrompt: $('customPromptInput')?.value || '',
    concept: state.currentConcept,
    engine: state.currentEngine,
    html: state.currentHtml,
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
  state.canvasWidth = Number(snap.canvasWidth) || 1920;
  state.layoutMode = snap.layoutMode || (state.canvasWidth >= 1000 ? 'pc-full' : 'mobile-720');
  state.contentWidth = state.canvasWidth >= 1000 ? 1180 : 720;
  state.includeGnb = snap.includeGnb !== undefined ? snap.includeGnb : true;
  state.includeNotice = snap.includeNotice !== undefined ? snap.includeNotice : true;
  state.includeFooter = snap.includeFooter !== undefined ? snap.includeFooter : true;
  state.mood = snap.mood || 'AI 자유 제안';
  state.currentEngine = snap.engine || 'local';

  $('figmaUrlInput').value = snap.figmaUrl || '';
  $('specTextarea').value = snap.specText || '';
  $('customPromptInput').value = snap.customPrompt || '';
  if ($('chkIncludeGnb')) $('chkIncludeGnb').checked = state.includeGnb;
  if ($('chkIncludeNotice')) $('chkIncludeNotice').checked = state.includeNotice;
  if ($('chkIncludeFooter')) $('chkIncludeFooter').checked = state.includeFooter;

  document.querySelectorAll('#widthSegment .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === state.layoutMode);
  });
  document.querySelectorAll('#moodChips .chip').forEach((c) => {
    c.classList.toggle('active', c.dataset.mood === state.mood);
  });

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
}

function getEffectiveZoom() {
  if (state.zoom === 'fit') {
    const stageEl = $('tabPreview');
    const availableW = Math.max(320, (stageEl?.clientWidth || window.innerWidth - 420) - 56);
    return Math.min(1, Math.max(0.25, availableW / state.canvasWidth));
  }
  return Number(state.zoom) || 0.6;
}

function updateGuideOverlay() {
  const overlay = $('contentGuideOverlay');
  const btn = $('btnToggleGuide');
  const isPc = state.canvasWidth >= 1000;
  if (btn) {
    btn.classList.toggle('hidden', !isPc);
    btn.classList.toggle('active-toggle', isPc && state.showGuide);
  }
  if (overlay) {
    overlay.classList.toggle('hidden', !(isPc && state.showGuide));
  }
}

function applyZoom() {
  const zoomBox = $('canvasZoomBox');
  const scaler = $('canvasScaler');
  const iframe = $('previewIframe');
  const w = state.canvasWidth;
  const z = getEffectiveZoom();
  const h = iframe.dataset.contentHeight ? Number(iframe.dataset.contentHeight) : 1200;

  iframe.style.width = `${w}px`;
  iframe.style.height = `${h}px`;

  scaler.style.width = `${w}px`;
  scaler.style.height = `${h}px`;
  scaler.style.transform = `scale(${z})`;

  if (zoomBox) {
    zoomBox.style.width = `${Math.round(w * z)}px`;
    zoomBox.style.height = `${Math.round(h * z)}px`;
  }

  updateGuideOverlay();
}

function renderHtmlInPreview(html, { skipCompose = false } = {}) {
  const finalHtml = skipCompose
    ? html
    : composeWithTdsComponents(html, {
        canvasWidth: state.canvasWidth,
        specText: $('specTextarea')?.value || '',
        eventTitle: state.currentTitle,
        includeGnb: state.includeGnb,
        includeNotice: state.includeNotice,
        includeFooter: state.includeFooter,
      });

  if (!skipCompose) {
    state.rawBodyHtml = html;
  }
  state.currentHtml = finalHtml;
  $('codeEditor').value = finalHtml;

  $('emptyState').classList.add('hidden');
  $('canvasFrameWrapper').classList.remove('hidden');

  const iframe = $('previewIframe');
  iframe.style.width = `${state.canvasWidth}px`;
  iframe.style.height = '1200px';

  iframe.onload = () => {
    requestAnimationFrame(() => {
      try {
        const doc = iframe.contentDocument;
        const height = Math.max(doc.body.scrollHeight, doc.documentElement.scrollHeight, 800);
        iframe.style.height = `${height}px`;
        iframe.dataset.contentHeight = String(height);
        const specLabel =
          state.canvasWidth >= 1000
            ? state.layoutMode === 'pc-boxed'
              ? `PC 1180 박스형 (1920 × ${height}px · 콘텐츠 1180px)`
              : `PC 1920 풀배경 (${state.canvasWidth} × ${height}px · 콘텐츠 1180px)`
            : `모바일 ${state.canvasWidth} × ${height}px`;
        $('canvasSizeInfo').textContent = specLabel;
        applyZoom();
        refreshFigmaScenePreview();
      } catch (e) {
        console.warn('Preview resize warning:', e);
      }
    });
  };

  iframe.srcdoc = finalHtml;
  setExportEnabled(true);
  saveAutosave();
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

function refreshFigmaScenePreview() {
  const iframe = $('previewIframe');
  if (!state.currentHtml || !iframe.contentDocument?.body) return null;
  try {
    const scene = extractSceneGraph(iframe, state.currentTitle);
    state.lastScene = scene;
    const rectCount = scene.nodes.filter((n) => n.kind === 'RECT').length;
    const textCount = scene.nodes.filter((n) => n.kind === 'TEXT').length;
    $('figmaLayerStats').textContent = `프레임 ${scene.width}×${scene.height}px · 박스 ${rectCount}개 · 텍스트 ${textCount}개`;
    $('figmaJsonPreview').textContent = JSON.stringify(scene, null, 2);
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

    showToast(`피그마 기획서(${data.sectionCount}개 섹션) 추출 완료! 이제 화면을 생성하세요.`);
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

async function generatePage() {
  const specText = $('specTextarea').value.trim();
  if (!specText) {
    showToast('기획서 내용이 비어 있습니다. 피그마 링크를 불러오거나 샘플을 선택해보세요.');
    return;
  }

  const btn = $('btnGenerate');
  const txt = $('generateBtnText');
  btn.disabled = true;
  txt.textContent = '⏳ 기획서 분석 및 화면 생성 중...';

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
          canvasWidth: state.canvasWidth,
          contentWidth: state.contentWidth,
          layoutMode: state.layoutMode,
          previewImageUrl: state.previewImageUrl,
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
        canvasWidth: state.canvasWidth,
        contentWidth: state.contentWidth,
        layoutMode: state.layoutMode,
      });
    }

    renderConceptBanner(data.concept, data.engine);
    renderHtmlInPreview(data.html);
    switchTab('preview');
    showToast('이벤트 페이지 생성 완료! 상단에서 Figma로 바로 복사할 수 있습니다.');
  } catch (err) {
    showToast(`생성 오류: ${err.message}`, 4500);
  } finally {
    btn.disabled = false;
    txt.textContent = '✨ 기획서대로 화면 생성하기';
  }
}

async function refinePage() {
  const instruction = $('refineInput').value.trim();
  if (!instruction) {
    showToast('수정하고 싶은 내용을 입력해주세요.');
    return;
  }

  const btn = $('btnRefine');
  btn.disabled = true;
  btn.textContent = '반영 중...';

  try {
    let data;
    if (state.backendAvailable) {
      const res = await fetch('./api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: state.settings.provider,
          apiKey: state.settings.apiKey,
          model: state.settings.model,
          currentHtml: state.currentHtml,
          specText: $('specTextarea').value.trim(),
          instruction,
          canvasWidth: state.canvasWidth,
          contentWidth: state.contentWidth,
          layoutMode: state.layoutMode,
        }),
      });
      data = await res.json();
      if (!res.ok) throw new Error(data.error || '수정에 실패했습니다.');
    } else {
      data = await callAiClientDirect({
        provider: state.settings.provider,
        apiKey: state.settings.apiKey,
        model: state.settings.model,
        currentHtml: state.currentHtml,
        specText: $('specTextarea').value.trim(),
        instruction,
        canvasWidth: state.canvasWidth,
        contentWidth: state.contentWidth,
        layoutMode: state.layoutMode,
      });
    }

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
}

async function copyForFigmaSvg() {
  const scene = refreshFigmaScenePreview();
  if (!scene) {
    showToast('먼저 이벤트 페이지를 생성해주세요.');
    return;
  }
  const svg = buildFigmaSvg(scene);
  await navigator.clipboard.writeText(svg);
  showToast('✅ Figma 붙여넣기용 SVG 복사 완료! 이제 Figma 웹/앱 캔버스에서 Cmd+V 를 누르세요.', 4500);
}

function downloadSvgFile() {
  const scene = refreshFigmaScenePreview();
  if (!scene) {
    showToast('먼저 이벤트 페이지를 생성해주세요.');
    return;
  }
  const svg = buildFigmaSvg(scene);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${state.currentTitle.replace(/[^a-zA-Z0-9가-힣_-]/g, '_') || 'event-page'}.svg`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('✅ SVG 저장 완료! Figma 웹/앱 캔버스에 그대로 드래그 앤 드롭하면 프레임으로 열립니다.', 4500);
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
  const scene = refreshFigmaScenePreview();
  if (!scene) {
    showToast('먼저 이벤트 페이지를 생성해주세요.');
    return;
  }
  await navigator.clipboard.writeText(JSON.stringify(scene));
  showToast('✅ Figma 플러그인 JSON 복사 완료! Figma 플러그인에 붙여넣어 네이티브 프레임을 생성하세요.', 4500);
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
  // 로컬 서버 API 가용 여부 확인 (GitHub Pages 정적 환경에서는 자동으로 브라우저 엔진 사용)
  try {
    const healthRes = await fetch('./api/health');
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
        const samplesRes = await fetch('./api/samples');
        const samplesData = await samplesRes.json();
        state.samples = samplesData.samples || CLIENT_SAMPLE_SPECS;
      }
    }
  } catch {
    state.backendAvailable = false;
  }

  if (!state.samples.length) {
    state.samples = CLIENT_SAMPLE_SPECS;
  }

  const chipContainer = $('sampleChips');
  chipContainer.innerHTML = '';
  state.samples.forEach((sample) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.textContent = `${sample.title} (${sample.badge})`;
    btn.addEventListener('click', () => applySample(sample, true));
    chipContainer.appendChild(btn);
  });

  updateEngineStatusUi();
  renderSavedProjectsList();

  // 이전 자동저장 작업이 있으면 복원 (단, 구 규격 375/750/1200인 경우 새 기본 PC 1920으로 전환)
  const autosaved = loadAutosave();
  if (autosaved && autosaved.html && (autosaved.canvasWidth === 1920 || autosaved.canvasWidth === 720)) {
    applyProjectSnapshot(autosaved, true);
  } else if (state.samples[0]) {
    applySample(state.samples[0], false);
    const initial = generateLocalClientPage({
      specText: state.samples[0].specText,
      mood: state.samples[0].mood,
      canvasWidth: state.canvasWidth,
      contentWidth: state.contentWidth,
      layoutMode: state.layoutMode,
    });
    renderConceptBanner(initial.concept, 'local');
    renderHtmlInPreview(initial.html);
  }

  // Event bindings
  $('btnSaveSnapshot').addEventListener('click', () => {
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
  $('btnFetchFigma').addEventListener('click', fetchFigmaLink);
  $('figmaUrlInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') fetchFigmaLink();
  });

  $('btnGenerate').addEventListener('click', generatePage);
  $('btnRefine').addEventListener('click', refinePage);
  $('refineInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !$('btnRefine').disabled) refinePage();
  });

  $('btnQuickDemo').addEventListener('click', () => {
    if (state.samples[0]) applySample(state.samples[0], true);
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
    state.includeNotice = $('chkIncludeNotice').checked;
    state.includeFooter = $('chkIncludeFooter').checked;
    if (state.rawBodyHtml || state.currentHtml) {
      renderHtmlInPreview(state.rawBodyHtml || state.currentHtml);
    }
  };
  $('chkIncludeGnb').addEventListener('change', recomposeShell);
  $('chkIncludeNotice').addEventListener('change', recomposeShell);
  $('chkIncludeFooter').addEventListener('change', recomposeShell);

  // Width segmented control (PC 1920 풀배경 / PC 1180 박스형 / 모바일 720)
  $('widthSegment').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    document.querySelectorAll('#widthSegment .seg-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.layoutMode = btn.dataset.mode || 'pc-full';
    state.canvasWidth = Number(btn.dataset.width);
    state.contentWidth = Number(btn.dataset.contentWidth) || (state.canvasWidth >= 1000 ? 1180 : 720);
    if ($('specTextarea').value.trim()) {
      generatePage();
    } else if (state.currentHtml) {
      renderHtmlInPreview(state.currentHtml);
    }
  });

  $('btnToggleGuide').addEventListener('click', () => {
    state.showGuide = !state.showGuide;
    updateGuideOverlay();
  });

  window.addEventListener('resize', () => {
    if (state.zoom === 'fit' && state.currentHtml) {
      applyZoom();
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
  $('btnSaveSettings').addEventListener('click', () => {
    saveSettings({
      figmaToken: $('settingFigmaToken').value.trim(),
      provider: $('settingProvider').value,
      model: $('settingModel').value.trim(),
      apiKey: $('settingApiKey').value.trim(),
    });
    closeSettingsModal();
    showToast('설정이 저장되었습니다.');
  });
}

init();
