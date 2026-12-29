/**
 * 브라우저 단독 실행 엔진 (GitHub Pages 정적 배포용)
 * - 1단계: 기획서 + 피그마 썸네일 + 레퍼런스 무드보드 이미지 → T 다이렉트샵 실무 섹션 모듈 설계도(Blueprint JSON)
 * - 2단계: Gemini Image API(gemini-2.5-flash-image / Imagen 폴백)로 텍스트 없는 고화질 3D KV·피처 이미지 생성
 * - 3단계: module-renderer.js로 픽셀 완벽 조립 (PC 1920/1180 + MO 720 자동 변환)
 */

import { SAMPLE_SPECS, generateLocalEventPage } from './local-generator-browser.js?v=13';
import { renderBlueprintToHtml } from './module-renderer.js?v=13';

export const CLIENT_SAMPLE_SPECS = SAMPLE_SPECS;

export function generateLocalClientPage(opts) {
  return {
    ...generateLocalEventPage(opts),
    engine: 'local',
  };
}

function parseFigmaUrlClient(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    throw new Error('올바른 피그마 URL 형식이 아닙니다.');
  }
  // 브랜치 링크(/design/:fileKey/branch/:branchKey/...) 우선 지원
  const branchMatch = url.pathname.match(/\/(?:design|file)\/[a-zA-Z0-9]+\/branch\/([a-zA-Z0-9]+)/);
  const match = url.pathname.match(/\/(design|file|board|slides|proto|site|make)\/([a-zA-Z0-9]+)/);
  const fileKey = branchMatch ? branchMatch[1] : match ? match[2] : null;
  if (!fileKey) throw new Error('피그마 파일 키를 찾을 수 없습니다.');
  const rawNodeId = url.searchParams.get('node-id');
  return {
    fileKey,
    nodeId: rawNodeId ? decodeURIComponent(rawNodeId).replace(/-/g, ':') : null,
  };
}

export async function testFigmaTokenDirect(figmaToken) {
  const token = (figmaToken || '').replace(/\s+/g, '');
  if (!token) throw new Error('토큰을 먼저 입력해주세요.');
  const res = await fetch('https://api.figma.com/v1/me', { headers: { 'X-Figma-Token': token } });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = data?.err || data?.message || `HTTP ${res.status}`;
    if (/scope|current_user/i.test(detail)) {
      return { ok: true, warning: `토큰 형식은 유효하지만 Current user 권한이 꺼져 있습니다 (${detail}). File content: Read-only가 켜져 있으면 파일 불러오기는 가능합니다.` };
    }
    throw new Error(`토큰 인증 실패 (${res.status}): ${detail}`);
  }
  return {
    ok: true,
    handle: data?.handle || '',
    email: data?.email || '',
  };
}

function collectNodeTexts(node, bucket = []) {
  if (!node || node.visible === false) return bucket;
  if ((node.type === 'TEXT' || node.type === 'STICKY' || node.type === 'SHAPE_WITH_TEXT') && node.characters?.trim()) {
    const fs = node.style?.fontSize || 14;
    const role = node.type === 'STICKY' ? '[기획자 메모]' : fs >= 24 ? '[제목]' : fs >= 18 ? '[소제목]' : fs <= 12 ? '[안내/캡션]' : '-';
    bucket.push(`${role} ${node.characters.trim()}`);
  }
  if (Array.isArray(node.children)) {
    const sorted = [...node.children].sort((a, b) => {
      const ay = a.absoluteBoundingBox?.y || 0;
      const by = b.absoluteBoundingBox?.y || 0;
      return Math.abs(ay - by) > 24 ? ay - by : (a.absoluteBoundingBox?.x || 0) - (b.absoluteBoundingBox?.x || 0);
    });
    for (const c of sorted) collectNodeTexts(c, bucket);
  }
  return bucket;
}

export async function fetchFigmaClientDirect(rawUrl, figmaToken) {
  const cleanToken = (figmaToken || '').replace(/\s+/g, '');
  if (!cleanToken) {
    throw new Error('Figma Personal Access Token이 필요합니다. 우측 상단 [설정]에서 토큰을 입력해주세요.');
  }
  const { fileKey, nodeId } = parseFigmaUrlClient(rawUrl);
  const headers = { 'X-Figma-Token': cleanToken };
  const apiUrl = nodeId
    ? `https://api.figma.com/v1/files/${fileKey}/nodes?ids=${encodeURIComponent(nodeId)}`
    : `https://api.figma.com/v1/files/${fileKey}?depth=6`;

  const res = await fetch(apiUrl, { headers });
  if (!res.ok) {
    const errJson = await res.json().catch(() => null);
    const detail = errJson?.err || errJson?.message || '';
    if (res.status === 403) {
      if (/invalid token/i.test(detail)) {
        throw new Error(`Figma 토큰이 잘못되었거나 만료되었습니다. 새 토큰(figd_...)을 발급해 주세요. [${detail}]`);
      }
      if (/scope|file_content/i.test(detail)) {
        throw new Error(`토큰에 [File content: Read-only] 권한이 빠져 있습니다. 새 토큰 발급 시 Read-only로 체크해 주세요. [${detail}]`);
      }
      throw new Error(
        `Figma 접근 거부 (403${detail ? `: ${detail}` : ''}). 토큰 계정에 해당 파일 열람 권한이 있는지, [File content: Read-only] 권한이 체크됐는지 확인해주세요.`
      );
    }
    throw new Error(`Figma API 오류 (${res.status}${detail ? `: ${detail}` : ''})`);
  }
  const data = await res.json();
  const target = nodeId
    ? (data.nodes?.[nodeId] || Object.values(data.nodes || {})[0])?.document
    : data.document?.children?.[0];
  if (!target) throw new Error('피그마 프레임을 찾을 수 없습니다.');

  const targetNodeId = target.id || nodeId;

  const [commentsRes, imgRes] = await Promise.allSettled([
    fetch(`https://api.figma.com/v1/files/${fileKey}/comments`, { headers }).then((r) => (r.ok ? r.json() : null)),
    targetNodeId
      ? fetch(
          `https://api.figma.com/v1/images/${fileKey}?ids=${encodeURIComponent(targetNodeId)}&format=png&scale=1`,
          { headers }
        ).then((r) => (r.ok ? r.json() : null))
      : Promise.resolve(null),
  ]);

  const lines = [`# 피그마 기획서: ${data.name || 'Untitled'}`, `선택된 프레임: ${target.name || ''}`, ''];
  const children = target.children || [];
  let secCount = 0;
  if (children.length >= 2) {
    children.forEach((child) => {
      const texts = collectNodeTexts(child, []);
      if (texts.length) {
        secCount++;
        lines.push(`## [섹션 ${secCount}] ${child.name || '섹션'}`);
        lines.push(...texts, '');
      }
    });
  } else {
    secCount = 1;
    lines.push(`## [섹션 1] ${target.name || '기획서 본문'}`, ...collectNodeTexts(target, []));
  }

  if (commentsRes.status === 'fulfilled' && commentsRes.value?.comments?.length) {
    const activeComments = commentsRes.value.comments.filter((c) => !c.resolved_at && c.message?.trim()).slice(0, 15);
    if (activeComments.length) {
      lines.push('## [피그마 코멘트 / 추가 요청사항]');
      activeComments.forEach((c) => lines.push(`- ${c.user?.handle || '기획자'}: ${c.message.trim()}`));
    }
  }

  let previewImageUrl = null;
  if (imgRes.status === 'fulfilled' && imgRes.value?.images) {
    previewImageUrl = Object.values(imgRes.value.images).find(Boolean) || null;
  }

  return {
    fileName: data.name || 'Untitled Figma',
    frameName: target.name || 'Frame',
    sectionCount: secCount,
    previewImageUrl,
    specText: lines.join('\n').trim(),
  };
}

function buildClientBlueprintPrompt(layoutMode = 'pc-full', priority = 'pc') {
  return `당신은 SK텔레콤 T 다이렉트샵(shop.tworld.co.kr/exhibition/submain) 및 국내 최상위 디지털 에이전시의 수석 크리에이티브 디렉터입니다.
기획서 내용과 선택적 레퍼런스 이미지를 분석해, 실무 섹션 모듈 렌더러가 픽셀 완벽하게 조립할 **디자인 설계도 JSON**을 생성하세요.

[반드시 순수 JSON 객체만 반환]
{
  "concept": {
    "title": "제안 디자인 컨셉명 (한글 20자 이내)",
    "mood": "비주얼 무드 키워드",
    "rationale": "레퍼런스·기획서 기반 아트디렉션 설명 2문장",
    "palette": ["#PRIMARY", "#ACCENT", "#BG", "#TINT", "#DARK"]
  },
  "theme": {
    "bg": "#FFFFFF 또는 다크(#0D0F18)",
    "sectionTint": "상품/강조 섹션 연한 배경 틴트 (예: #FFF4F6, #F5F2FF)",
    "sectionSoft": "보조 섹션 배경 (예: #F3F6FF, #F8F5F0)",
    "darkSurface": "벤토 다크 카드 배경 (예: #0D1024)",
    "cardSurface": "카드 배경 (#FFFFFF 또는 다크시 #1A1E2E)",
    "primary": "메인 브랜드 컬러 HEX (예: #3617CE)",
    "accent": "포인트 컬러 HEX (예: #FF404E)",
    "text": "본문 HEX (대비 4.6 이상)",
    "muted": "보조 텍스트 HEX",
    "border": "연한 보더 HEX",
    "heroStyle": "split-studio | centered-immersive | editorial-poster 중 컨셉에 가장 멋진 1개",
    "heroBgGradient": "다층 radial-gradient + linear-gradient CSS",
    "heroTextColor": "#FFFFFF",
    "badgeBg": "배지 배경 HEX",
    "badgeText": "배지 글자 HEX",
    "highlightColor": "형광펜 밑줄 rgba(...) 문자열"
  },
  "imagePrompts": {
    "kv": "영문 고화질 3D 스튜디오 키비주얼 프롬프트 (3~4문장). Cinema4D/Octane commercial 3D studio render, Korean flagship promotion aesthetic, volumetric rim lighting, glossy glass & metallic objects matching the event theme. STRICTLY NO TEXT, NO LETTERS, NO NUMBERS, NO LOGOS, NO WATERMARKS.",
    "feature": "영문 고화질 3D 오브젝트/사은품 비주얼 프롬프트 (event-banner용). STRICTLY NO TEXT, NO LETTERS, NO WATERMARKS."
  },
  "hero": {
    "eyebrow": "상단 배지 문구",
    "titleLine1": "헤드라인 1줄 (14자 내외)",
    "titleHighlight": "초대형 메인 타이틀",
    "subtitle": "서브카피 1~2줄",
    "period": "행사 기간",
    "badges": ["혜택 배지1", "혜택 배지2"],
    "ctaText": "메인 CTA 문구",
    "showCountdown": true,
    "ddayText": "D-7 · 23:59"
  },
  "lineBanner": {
    "badge": "EVENT PICK",
    "headline": "핵심 혜택 한 줄 강조 문구",
    "highlight": "headline 내 강조 단어/숫자",
    "subtext": "보조 안내 한 줄",
    "tickets": ["태그1", "태그2"]
  },
  "sections": [
    {
      "type": "bento-benefits | product-receipts | coupon-tickets | event-banner | steps-guide",
      "eyebrow": "영문/한글 서브라벨",
      "title": "섹션 타이틀",
      "highlightWord": "타이틀 강조 단어",
      "conditionTitle": "구매조건 (product-receipts일 때 선택)",
      "conditionText": "조건 문구",
      "cards": [{"tone": "dark | light | vivid | blue", "tag": "혜택 01", "value": "최대 50만 원", "subtitle": "소제목", "description": "설명", "tags": ["태그1", "태그2"], "ctaText": "자세히 보기"}],
      "products": [{"badge": "BEST", "name": "상품명", "spec": "옵션", "originalPrice": "정상가", "discountHighlight": "형광펜 할인명", "discountAmount": "- 100,000원", "details": [{"label": "항목", "value": "값"}], "finalPriceLabel": "예상 혜택가", "finalPrice": "월 119,070원", "ctaText": "구매하기"}],
      "coupons": [{"badge": "앱 전용", "value": "20,000원", "title": "쿠폰명", "condition": "조건", "ctaText": "다운받기"}],
      "steps": [{"step": "STEP 01", "title": "단계 제목", "description": "단계 설명"}],
      "description": "event-banner 설명",
      "note": "event-banner 각주",
      "ctaText": "CTA 버튼 문구"
    }
  ]
}

[설계 규칙]
1. 기획서 내용에 맞는 3~5개 모듈만 깔끔하게 조합하고 각 섹션 타입에 맞는 필드만 채우세요. 사은품/특별혜택이 있으면 event-banner를 적극 활용하세요.
2. 레퍼런스 이미지가 첨부되면 그 색감·배경 명암·포인트 컬러·조명·3D/포토 질감을 theme와 imagePrompts에 최우선 반영하세요.
3. GNB·기획전명·유의사항·Footer는 TDS 공식 컴포넌트로 자동 결합되므로 sections에 유의사항을 중복 생성하지 마세요.
4. 우선순위: ${priority === 'mo' ? 'MO 720 우선' : 'PC 1920 우선'} / PC 배경: ${layoutMode === 'pc-boxed' ? '1180 박스형' : '1920 풀배경'}.`;
}

function extractJson(raw) {
  const trimmed = raw.trim();
  try { return JSON.parse(trimmed); } catch {}
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) { try { return JSON.parse(fence[1].trim()); } catch {} }
  const s = trimmed.indexOf('{');
  const e = trimmed.lastIndexOf('}');
  if (s !== -1 && e > s) return JSON.parse(trimmed.slice(s, e + 1));
  throw new Error('AI 응답 JSON 파싱에 실패했습니다.');
}

async function toBase64Parts(imageUrlOrDataUrl) {
  if (!imageUrlOrDataUrl) return null;
  if (imageUrlOrDataUrl.startsWith('data:')) {
    const comma = imageUrlOrDataUrl.indexOf(',');
    const header = imageUrlOrDataUrl.slice(5, comma);
    return { mimeType: header.split(';')[0] || 'image/jpeg', base64: imageUrlOrDataUrl.slice(comma + 1) };
  }
  try {
    const res = await fetch(imageUrlOrDataUrl);
    if (!res.ok) return null;
    const blob = await res.blob();
    if (blob.size > 3.5 * 1024 * 1024) return null;
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = String(reader.result || '');
        const comma = dataUrl.indexOf(',');
        if (comma === -1) return resolve(null);
        resolve({ mimeType: blob.type || 'image/png', base64: dataUrl.slice(comma + 1) });
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function generateGeminiImageDirect({ apiKey, prompt, referenceImageDataUrl = null }) {
  if (!apiKey || !prompt) return null;
  const referenceImageData = await toBase64Parts(referenceImageDataUrl);
  const strictPrompt = `${prompt}\n\nIMPORTANT RULES: Pure commercial 3D studio visual / photography artwork ONLY. Strictly NO text, NO letters, NO numbers, NO typography, NO Korean or English characters, NO logos, NO watermarks anywhere in the image. Clean studio lighting, sharp focus.`;

  const nativeModels = ['gemini-2.5-flash-image', 'gemini-2.0-flash-exp-image-generation'];
  for (const m of nativeModels) {
    try {
      const parts = [{ text: strictPrompt }];
      if (referenceImageData) {
        parts.push({
          text: 'Match the color mood, lighting, and visual style of this reference image (do NOT copy any text from it):',
        });
        parts.push({ inline_data: { mime_type: referenceImageData.mimeType, data: referenceImageData.base64 } });
      }
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts }],
            generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
          }),
        }
      );
      if (!res.ok) continue;
      const d = await res.json();
      const respParts = d.candidates?.[0]?.content?.parts || [];
      const imgPart = respParts.find((p) => p.inlineData?.data || p.inline_data?.data);
      const inline = imgPart?.inlineData || imgPart?.inline_data;
      if (inline?.data) {
        return `data:${inline.mimeType || inline.mime_type || 'image/png'};base64,${inline.data}`;
      }
    } catch {}
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instances: [{ prompt: strictPrompt }],
          parameters: { sampleCount: 1, aspectRatio: '16:9' },
        }),
      }
    );
    if (res.ok) {
      const d = await res.json();
      const b64 = d.predictions?.[0]?.bytesBase64Encoded;
      if (b64) return `data:image/png;base64,${b64}`;
    }
  } catch {}

  return null;
}

export async function callAiClientDirect({
  provider,
  apiKey,
  model,
  specText,
  mood,
  customPrompt,
  canvasWidth = 1920,
  contentWidth = 1180,
  layoutMode = 'pc-full',
  priority = 'pc',
  previewImageUrl = null,
  referenceImageDataUrl = null,
  generateAiImages = true,
  currentBlueprint = null,
  currentImages = {},
  currentHtml,
  instruction,
  onProgress = null,
}) {
  if (provider === 'local' || !apiKey) {
    return generateLocalClientPage({
      specText,
      mood,
      canvasWidth,
      contentWidth,
      layoutMode,
      priority,
      customPrompt: instruction || customPrompt,
    });
  }

  const systemPrompt = buildClientBlueprintPrompt(layoutMode, priority);
  const userPrompt = instruction
    ? currentBlueprint
      ? `[디자이너 수정 요청]: ${instruction}\n기존 설계도 JSON을 요청에 맞춰 업데이트하세요.\n\n[기존 설계도 JSON]\n${JSON.stringify(currentBlueprint)}`
      : `[디자이너 수정 요청]: ${instruction}\n기획서를 바탕으로 수정 요청을 반영한 설계도 JSON을 생성하세요.\n\n[기획서]\n${specText}`
    : `[선호 무드]: ${mood}\n[디자이너 추가 디렉팅]: ${customPrompt || '없음'}\n${
        referenceImageDataUrl ? '[레퍼런스 이미지 첨부됨]: 첨부 이미지의 색감·분위기·조명을 최우선 반영하세요.\n' : ''
      }\n[피그마 기획서]\n${specText}`;

  onProgress?.('1/2단계: 기획서·레퍼런스 분석 및 모듈 설계도 생성 중...');

  const [figmaImage, referenceImage] = await Promise.all([
    instruction ? Promise.resolve(null) : toBase64Parts(previewImageUrl),
    toBase64Parts(referenceImageDataUrl),
  ]);

  let text = '';
  if (provider === 'gemini') {
    const m = model || 'gemini-2.5-pro';
    const parts = [{ text: userPrompt }];
    if (figmaImage) {
      parts.push({ text: '[첨부 1: 피그마 기획서 프레임]' });
      parts.push({ inline_data: { mime_type: figmaImage.mimeType, data: figmaImage.base64 } });
    }
    if (referenceImage) {
      parts.push({ text: '[첨부 2: 스타일 레퍼런스(무드보드) 이미지 — 색감과 무드를 적극 반영]' });
      parts.push({ inline_data: { mime_type: referenceImage.mimeType, data: referenceImage.base64 } });
    }
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: 0.85,
            maxOutputTokens: 12000,
            responseMimeType: 'application/json',
          },
        }),
      }
    );
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Gemini API 오류 (${res.status}): ${errBody.slice(0, 180)}`);
    }
    const d = await res.json();
    text = d.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  } else if (provider === 'openai') {
    const userContent = [{ type: 'text', text: userPrompt }];
    if (figmaImage) userContent.push({ type: 'image_url', image_url: { url: `data:${figmaImage.mimeType};base64,${figmaImage.base64}` } });
    if (referenceImage) userContent.push({ type: 'image_url', image_url: { url: `data:${referenceImage.mimeType};base64,${referenceImage.base64}` } });
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: model || 'gpt-4.1',
        temperature: 0.85,
        max_tokens: 12000,
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userContent }],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI API 오류 (${res.status})`);
    const d = await res.json();
    text = d.choices?.[0]?.message?.content || '';
  } else if (provider === 'anthropic') {
    const content = [];
    if (figmaImage) content.push({ type: 'image', source: { type: 'base64', media_type: figmaImage.mimeType, data: figmaImage.base64 } });
    if (referenceImage) content.push({ type: 'image', source: { type: 'base64', media_type: referenceImage.mimeType, data: referenceImage.base64 } });
    content.push({ type: 'text', text: userPrompt });
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: model || 'claude-sonnet-4-20250514',
        max_tokens: 10000,
        system: systemPrompt,
        messages: [{ role: 'user', content }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic API 오류 (${res.status})`);
    const d = await res.json();
    text = d.content?.map((c) => c.text || '').join('') || '';
  }

  const blueprint = extractJson(text);

  // 2단계: Gemini AI 고화질 3D KV / Feature 이미지 생성
  const images = instruction ? { ...(currentImages || {}) } : {};
  let imageStatus = 'skipped';
  const wantsNewImg = !instruction || /(이미지|키비주얼|kv|배경|그림|오브젝트|3d|사진|다시\s*그려)/i.test(instruction);
  if (generateAiImages && provider === 'gemini' && wantsNewImg && blueprint?.imagePrompts) {
    onProgress?.('2/2단계: Gemini AI 3D 키비주얼 이미지 렌더링 중...');
    const hasEventBanner = (blueprint.sections || []).some((s) => s.type === 'event-banner');
    const [kvImg, featImg] = await Promise.all([
      blueprint.imagePrompts.kv
        ? generateGeminiImageDirect({ apiKey, prompt: blueprint.imagePrompts.kv, referenceImageDataUrl })
        : Promise.resolve(null),
      hasEventBanner && blueprint.imagePrompts.feature
        ? generateGeminiImageDirect({ apiKey, prompt: blueprint.imagePrompts.feature, referenceImageDataUrl })
        : Promise.resolve(null),
    ]);
    if (kvImg) images.kv = kvImg;
    if (featImg) images.feature = featImg;
    imageStatus = kvImg ? 'generated' : 'fallback_svg';
  }

  const html = renderBlueprintToHtml(blueprint, { layoutMode, images });

  return {
    concept: blueprint.concept || {
      title: 'AI 모듈 시안',
      mood: mood || 'Custom',
      rationale: '기획서와 실무 섹션 모듈 엔진으로 생성했습니다.',
      palette: ['#3617CE', '#FF404E', '#EFF6FF', '#111111'],
    },
    blueprint,
    images,
    imageStatus,
    html,
    engine: provider,
  };
}
