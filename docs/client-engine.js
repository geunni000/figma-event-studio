/**
 * 브라우저 단독 실행 엔진 v14 (GitHub Pages 정적 배포용)
 * - Figma 와이어프레임 기획서 자동 섹션 언래핑 & 공간 레이아웃 분석 (04-1 콘셉트 + 05 PC 와이어프레임 1:1 추출)
 * - 1단계: 기획서 + 콘셉트 썸네일 + 레퍼런스 무드보드 → 12종 실무 모듈 Blueprint JSON (1:1 와이어프레임 충실 매핑)
 * - 2단계: Gemini Image API 또는 OpenAI Image API(gpt-image-1 / dall-e-3)로 텍스트 없는 고화질 3D KV·피처 이미지 생성
 * - 3단계: module-renderer.js로 픽셀 완벽 조립 (PC 1920/1180 + MO 720 자동 변환)
 */

import { SAMPLE_SPECS, generateLocalEventPage } from './local-generator-browser.js?v=36';
import { renderBlueprintToHtml } from './module-renderer.js?v=36';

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
      return {
        ok: true,
        warning: `토큰 형식은 유효하지만 Current user 권한이 꺼져 있습니다 (${detail}). File content: Read-only가 켜져 있으면 파일 불러오기는 가능합니다.`,
      };
    }
    throw new Error(`토큰 인증 실패 (${res.status}): ${detail}`);
  }
  return {
    ok: true,
    handle: data?.handle || '',
    email: data?.email || '',
  };
}

function getBox(node) {
  return node?.absoluteBoundingBox || node?.absoluteRenderBounds || { x: 0, y: 0, width: 0, height: 0 };
}

function isMetaOrIgnoredFrame(name = '') {
  return /^(category|description|copyright|디자인\s*참고사항|subject|title)$/i.test(name.trim());
}

function isConceptFrame(name = '') {
  return /(콘셉|컨셉|레퍼런스|무드보드|design\s*concept|moodboard|reference)/i.test(name);
}

function collectCleanTexts(node, bucket = [], stats = { imgSlots: 0 }) {
  if (!node || node.visible === false) return bucket;
  if ((node.type === 'TEXT' || node.type === 'STICKY' || node.type === 'SHAPE_WITH_TEXT') && node.characters?.trim()) {
    const raw = node.characters.replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!raw) return bucket;
    if (/^(tbd\s*img|이벤트\s*img|혜택\s*icon|icon|.+logo|copyright\s*©.*)$/i.test(raw)) {
      if (/img/i.test(raw)) stats.imgSlots++;
      return bucket;
    }
    const fs = node.style?.fontSize || 14;
    const role = node.type === 'STICKY' ? '[기획자 메모]' : fs >= 26 ? '[제목]' : fs >= 19 ? '[소제목]' : '-';
    bucket.push(`${role} ${raw}`);
  }
  if (Array.isArray(node.children)) {
    const sorted = [...node.children].sort((a, b) => {
      const ay = a.absoluteBoundingBox?.y || 0;
      const by = b.absoluteBoundingBox?.y || 0;
      return Math.abs(ay - by) > 20 ? ay - by : (a.absoluteBoundingBox?.x || 0) - (b.absoluteBoundingBox?.x || 0);
    });
    for (const c of sorted) collectCleanTexts(c, bucket, stats);
  }
  return bucket;
}

function extractProjectNameFromCategory(root) {
  let found = null;
  function scan(node) {
    if (!node || node.visible === false || found) return;
    if (/^category$/i.test((node.name || '').trim()) && Array.isArray(node.children)) {
      for (const item of node.children) {
        const texts = collectCleanTexts(item, []);
        if (/P\.NAME/i.test(texts.join(' ')) && texts.length >= 2) {
          const candidate = texts[texts.length - 1].replace(/^(\[[^\]]+\]|-)\s*/, '').trim();
          if (candidate && !/^P\.NAME$/i.test(candidate)) {
            found = candidate;
            return;
          }
        }
      }
    }
    if (Array.isArray(node.children)) {
      for (const c of node.children) scan(c);
    }
  }
  scan(root);
  return found;
}

function inferWireframeLayoutHint(secNode, texts, secIdx) {
  const joined = texts.join(' ');
  const box = getBox(secNode);
  const directVisible = (secNode.children || []).filter((c) => c.visible !== false);

  if (/(자주\s*묻는\s*질문|FAQ|\bQ\.\s*.*\bA\.)/i.test(joined)) {
    return 'faq-accordion (자주 묻는 질문 Q/A 클릭 아코디언)';
  }
  if (secIdx === 0 && box.height <= 640) {
    return 'hero:banner-card (상단 라운드 배너형 KV — 좌측 카피 + 우측 3D 키비주얼)';
  }
  if (/하이라이트|핵심\s*요약/i.test(joined)) {
    return 'highlight-box (접기/펼치기 요약 하이라이트 불릿 카드)';
  }
  if (/(타임딜|소진\s*임박|특별\s*라인업|지금\s*구매\s*타이밍|얼마\s*안남았어요)/i.test(joined)) {
    return 'promo-shelf (좌측 다크 프로모션 카드 + 우측 4열 컴팩트 단말 쉘프 · 1~2행)';
  }
  if (/(요금제\s*큐레이션|다이렉트\s*플랜|다이렉트5G)/i.test(joined) && !/실속\s*콜렉션|월\s*납부\s*금액/.test(joined)) {
    return 'plan-curation (카테고리 탭 + 좌측 다크 요금제 카드 + 우측 4개 아이콘 혜택 리스트)';
  }
  if (/(실속\s*콜렉션|콜렉션|월\s*납부\s*금액)/i.test(joined) && /(추천|알뜰|시니어|키즈|0\s*청년)/.test(joined)) {
    return 'tabbed-collection (카테고리 탭 + 가로 분할 상품 카드: 좌 단말·CTA / 우 가격 명세 3단 + 월 납부 금액)';
  }

  const bigCards = directVisible.filter((c) => {
    const cb = getBox(c);
    return cb.width >= 280 && cb.height >= 240;
  });
  if (bigCards.length === 3) {
    const heights = bigCards.map((c) => getBox(c).height).sort((a, b) => b - a);
    if (heights[0] >= heights[1] * 1.55) {
      return 'asymmetric-hub (비대칭 1+2 베네핏 허브: 좌측 대형 이벤트 카드 + 우측 상하 2단 미니 카드)';
    }
  }
  if (/(베네핏\s*허브|룰렛|지원금\s*미리\s*보기)/i.test(joined)) {
    return 'asymmetric-hub (비대칭 1+2 베네핏 허브: 좌측 대형 이벤트 카드 + 우측 상하 2단 미니 카드)';
  }
  if (/(특가\s*쇼케이스|위클리\s*스페셜|스페셜\s*Pick)/i.test(joined)) {
    return 'showcase-split (좌측 타이틀·서브타이틀 + 우측 2열 특가 단말 카드 + 좌우 캐러셀 화살표)';
  }
  const rightCards = directVisible.filter((c) => {
    const cb = getBox(c);
    return cb.x - box.x >= 300 && cb.width >= 260 && cb.height >= 280;
  });
  if (rightCards.length === 2) {
    return 'showcase-split (좌측 타이틀·서브타이틀 + 우측 2열 상품 카드 + 캐러셀 화살표)';
  }
  if (/(쿠폰|할인권)/i.test(joined)) return 'coupon-tickets (쿠폰 티켓 그리드)';
  if (/(STEP|참여\s*방법|절차)/i.test(joined)) return 'steps-guide (단계별 참여 가이드)';
  return 'bento-benefits (혜택 카드 그리드)';
}

function extractStructuredSpecClient(rootNode, fileName = 'Untitled Figma') {
  const conceptFrames = [];
  const rawSections = [];
  let kvNote = '';

  function discover(node, depth = 0) {
    if (!node || node.visible === false || depth > 8) return;
    const name = (node.name || '').trim();
    if (isMetaOrIgnoredFrame(name)) return;
    if (depth >= 1 && isConceptFrame(name)) {
      conceptFrames.push(node);
      return;
    }
    if (depth >= 1 && /^section$/i.test(name)) {
      rawSections.push(node);
      return;
    }
    if (Array.isArray(node.children)) {
      for (const c of node.children) discover(c, depth + 1);
    }
  }
  discover(rootNode, 0);

  let sectionsToUse = rawSections;
  if (sectionsToUse.length === 0) {
    sectionsToUse = (rootNode.children || []).filter(
      (c) => c.visible !== false && !isMetaOrIgnoredFrame(c.name || '') && !isConceptFrame(c.name || '')
    );
  }
  sectionsToUse.sort((a, b) => (getBox(a).y || 0) - (getBox(b).y || 0));

  const projectName = extractProjectNameFromCategory(rootNode);
  const resolvedTitle =
    projectName ||
    (fileName && !/^untitled$/i.test(fileName) ? fileName : null) ||
    (rootNode.name && !/^page\s*\d+$/i.test(rootNode.name) ? rootNode.name : '이벤트 기획전');

  const lines = [`# 피그마 기획서: ${resolvedTitle}`, ''];

  if (conceptFrames.length > 0) {
    const cTexts = [];
    for (const cf of conceptFrames) collectCleanTexts(cf, cTexts);
    const filteredConcept = cTexts
      .filter((t) => !/\[분위기와 표현 방식|\[가져올 요소\]/.test(t))
      .slice(0, 18);
    if (filteredConcept.length > 0) {
      lines.push('## [디자인 콘셉트 & 무드 방향]');
      lines.push(...filteredConcept, '');
    }
  }

  let secCount = 0;
  for (const sec of sectionsToUse) {
    const stats = { imgSlots: 0 };
    const texts = collectCleanTexts(sec, [], stats);
    if (texts.length === 0) continue;

    if (texts.length === 1 && /KV\s*\d*안|배너\s*형태/i.test(texts[0])) {
      kvNote = texts[0].replace(/^(\[[^\]]+\]|-)\s*/, '').trim();
      continue;
    }

    const layoutHint = inferWireframeLayoutHint(sec, texts, secCount);
    secCount++;
    const headingCandidate = texts[0].replace(/^(\[[^\]]+\]|-)\s*/, '').slice(0, 32);
    lines.push(`## [섹션 ${secCount}] ${headingCandidate}`);
    lines.push(`[레이아웃 구조] ${layoutHint}${secCount === 1 && kvNote ? ` (${kvNote})` : ''}`);
    if (stats.imgSlots > 0) lines.push(`[이미지 슬롯] ${stats.imgSlots}개`);
    lines.push(...texts, '');
  }

  return {
    resolvedTitle,
    sectionCount: secCount,
    conceptFrameId: conceptFrames[0]?.id || null,
    lines,
  };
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

  const structured = extractStructuredSpecClient(target, data.name || 'Untitled');
  const thumbNodeId = structured.conceptFrameId || target.id || nodeId;

  const [commentsRes, imgRes] = await Promise.allSettled([
    fetch(`https://api.figma.com/v1/files/${fileKey}/comments`, { headers }).then((r) => (r.ok ? r.json() : null)),
    thumbNodeId
      ? fetch(
          `https://api.figma.com/v1/images/${fileKey}?ids=${encodeURIComponent(thumbNodeId)}&format=png&scale=1`,
          { headers }
        ).then((r) => (r.ok ? r.json() : null))
      : Promise.resolve(null),
  ]);

  const lines = [...structured.lines];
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
    frameName: structured.resolvedTitle,
    sectionCount: structured.sectionCount,
    previewImageUrl,
    specText: lines.join('\n').trim(),
  };
}

function buildClientBlueprintPrompt(layoutMode = 'pc-full', priority = 'pc') {
  return `당신은 SK텔레콤 T 다이렉트샵(shop.tworld.co.kr/exhibition) 및 국내 최상위 디지털 에이전시(e-motion)의 수석 아트디렉터입니다.
피그마 기획서(와이어프레임 섹션 순서·레이아웃 구조·디자인 콘셉트)와 레퍼런스 이미지, 디자이너 추가 디렉팅을 분석해 **기획서 와이어프레임 레이아웃을 1:1로 충실히 재현하는 디자인 설계도 JSON**을 생성하세요.

[반드시 순수 JSON 객체만 반환 — 마크다운/주석/설명 절대 금지]
{
  "concept": {
    "title": "컨셉명 (한글 20자 이내)",
    "mood": "비주얼 무드 키워드",
    "rationale": "기획서 콘셉트와 와이어프레임 레이아웃을 어떻게 시각화했는지 2문장 설명",
    "palette": ["#PRIMARY", "#ACCENT", "#BG", "#TINT", "#DARK"]
  },
  "theme": {
    "bg": "#FFFFFF",
    "sectionTint": "#F5F5F5",
    "sectionSoft": "#F2F2F2",
    "darkSurface": "#0F005B",
    "cardSurface": "#FFFFFF",
    "primary": "#3617CE",
    "accent": "#FF404E",
    "text": "#222222",
    "muted": "#5E5E5E",
    "border": "#EEEEEE",
    "heroStyle": "banner-card",
    "heroBgGradient": "linear-gradient(135deg, #FFF5F5 0%, #F4F0FF 55%, #EEF6FF 100%)",
    "heroTextColor": "#111111",
    "badgeBg": "#FF404E",
    "badgeText": "#FFFFFF",
    "highlightColor": "rgba(255, 64, 78, 0.16)"
  },
  "imagePrompts": {
    "kv": "Detailed English 3D studio render prompt (3-4 sentences). MUST directly visualize the designer's custom directing (e.g. a glossy 3D shopping basket overflowing with floating percent badges, coupons, gift boxes, coins, and crystal lightning bolts) and match the reference moodboard colors/lighting. Cinema4D Octane render, soft studio light, clean composition. STRICTLY NO TEXT, NO LETTERS, NO NUMBERS, NO LOGOS.",
    "feature": "Detailed English 3D studio object prompt for asymmetric-hub or event-banner visual. STRICTLY NO TEXT, NO LETTERS, NO NUMBERS."
  },
  "hero": {
    "eyebrow": "상단 배지 (기획서에 없으면 빈 문자열)",
    "titleLine1": "헤드라인 1줄",
    "titleHighlight": "메인 타이틀",
    "subtitle": "서브 카피",
    "period": "기간 (기획서에 없으면 빈 문자열)",
    "badges": [],
    "ctaText": "CTA 버튼 문구 (기획서 KV에 없으면 빈 문자열)",
    "showCountdown": false
  },
  "lineBanner": null,
  "sections": []
}

[sections 배열에 사용할 12종 실무 모듈 스키마 — 기획서의 [레이아웃 구조]와 1:1 매핑!]
1. highlight-box (하이라이트 불릿 요약 카드):
   {"type":"highlight-box","title":"T 아울렛 스퀘어 하이라이트","bullets":["불릿1","불릿2","불릿3","불릿4","불릿5"]}
2. showcase-split (좌측 타이틀 + 우측 2열 특가 쇼케이스 + 캐러셀 화살표):
   {"type":"showcase-split","eyebrow":"위클리 스페셜 Pick","title":"이번 주의 특가 쇼케이스","highlightWord":"특가 쇼케이스","subtitle":"위클리 스페셜 Pick","products":[{"topPrice":"구매가 19만 9천 원","name":"갤럭시 S25 FE","spec":"128GB | 256GB | 512GB","discountHighlight":"최대 할인","discountAmount":"50만 원","ctaText":"바로 주문하기"},{"topPrice":"구매가 34만 9천 원","name":"아이폰 16","spec":"128GB | 256GB","discountHighlight":"최대 할인","discountAmount":"45만 원","ctaText":"바로 주문하기"}]}
3. tabbed-collection (카테고리 탭 + 가로 분할 상품 카드: 좌 단말·CTA / 우 가격 3단 + 월 납부 금액):
   {"type":"tabbed-collection","title":"한눈에 보는 실속 콜렉션","highlightWord":"실속 콜렉션","tabs":["추천","시니어","키즈"],"products":[{"name":"Galaxy A36","ctaText":"바로 주문하기","details":[{"label":"구매가","sub":"* T 다이렉트샵 최대 혜택 기준","value":"100,000원"},{"label":"다이렉트5G 62 요금제","sub":"데이터 무제한","value":"62,000원"},{"label":"아울렛관 전용 혜택","value":"최대 -300,000원"}],"finalPriceLabel":"월 납부 금액","finalPrice":"0원"},{"name":"Galaxy A56","ctaText":"바로 주문하기","details":[{"label":"구매가","sub":"* T 다이렉트샵 최대 혜택 기준","value":"150,000원"},{"label":"다이렉트5G 62 요금제","sub":"데이터 무제한","value":"62,000원"},{"label":"아울렛관 전용 혜택","value":"최대 -300,000원"}],"finalPriceLabel":"월 납부 금액","finalPrice":"월 6,250원"}]}
4. asymmetric-hub (비대칭 1+2 베네핏 허브: 좌 대형 이벤트 카드 + 우 상하 2단 미니 카드):
   {"type":"asymmetric-hub","title":"여기서 더 알뜰하게, 베네핏 허브","highlightWord":"베네핏 허브","mainCard":{"title":"휴대폰 구매하고 최대 30만 원 이용권 받아 보세요","period":"2027년 1월 1일(월)~1월 31일(일)","ctaText":"이벤트 참여하기","note":"* 자세한 이벤트 내용 및 참여 조건은 [이벤트 참여하기] 버튼을 통해 확인해 주세요."},"sideCards":[{"eyebrow":"누구나 참여 가능!","title":"T 다이렉트샵은 룰렛만 돌려도 최대 30만 원 할인","ctaText":"이벤트 참여하기"},{"eyebrow":"휴대폰 살 때 얼마나 지원받을 수 있을까?","title":"휴대폰 지원금 미리보기","ctaText":"자세히 보기"}]}
5. promo-shelf (좌측 다크 프로모션 카드 + 우측 4열 컴팩트 단말 쉘프 · 1~2행):
   {"type":"promo-shelf","title":"지금 주목해야 할 특별 라인업","highlightWord":"특별 라인업","rows":[{"subheading":"지금 구매 타이밍 ⏰","promo":{"title":"타임딜 시작!","subtitle":"타임딜 모델 구매 시 최대 30% 할인!","period":"2027. 1. 01.(월)~1. 15.(월)"},"items":[{"name":"갤럭시 Z 플립6","price":"599,000원","ctaText":"자세히 보기"},{"name":"아이폰 16","price":"749,000원","ctaText":"자세히 보기"},{"name":"갤럭시 S25","price":"689,000원","ctaText":"자세히 보기"},{"name":"갤럭시 A56","price":"299,000원","ctaText":"자세히 보기"}]},{"subheading":"얼마 안남았어요 🚨","promo":{"title":"재고 소진 임박!","subtitle":"해당 모델의 수량이 거의 소진되어가요!"},"items":[{"name":"갤럭시 S24 FE","price":"349,000원","ctaText":"자세히 보기"},{"name":"아이폰 15","price":"520,000원","ctaText":"자세히 보기"},{"name":"갤럭시 퀀텀5","price":"249,000원","ctaText":"자세히 보기"},{"name":"갤럭시 와이드7","price":"159,000원","ctaText":"자세히 보기"}]}]}
6. plan-curation (카테고리 탭 + 좌 다크 요금제 카드 + 우 4개 아이콘 혜택 리스트):
   {"type":"plan-curation","title":"나에게 맞는 요금제 큐레이션","highlightWord":"요금제 큐레이션","tabs":["추천","0 청년","시니어","키즈"],"plan":{"badge":"다이렉트 플랜","name":"다이렉트5G 62","data":"데이터 무제한 + 추가 테더링 60GB","price":"월 62,000원","ctaText":"자세히 보기"},"perks":["T 멤버십 VIP","FLO, Wavve, T 우주패스 5,000원 할인(택2)","월 33,000원 프로모션 혜택","워치 / 태블릿 이용요금 무료 (1회선)"]}
7. faq-accordion (자주 묻는 질문 Q/A 클릭 아코디언):
   {"type":"faq-accordion","title":"자주 묻는 질문","faqs":[{"q":"주간 특가 모델은 언제 변경되나요?","a":"주간 특가는 매주 운영되며, 대상 모델과 판매 기간은 주간 특가 영역에서 확인할 수 있어요."},{"q":"품절된 상품은 다시 구매할 수 있나요?","a":"재고 소진 모델은 재입고 시점에 따라 재오픈될 수 있어요."},{"q":"다른 혜택과 중복으로 받을 수 있나요?","a":"일부 제휴 프로모션에 따라 중복 여부가 달라질 수 있어요."}]}
8. bento-benefits | 9. product-receipts | 10. coupon-tickets | 11. event-banner | 12. steps-guide

[TDS DESIGN.md v2.0 핵심 디자인 전용 지침 — PC 상세 38종 실무 분석 기준]
- **내용 잠금**: 기획서의 제목·본문·기호·띄어쓰기·금액·기간·제품명·조건·유의사항·버튼명·개수·순서를 보존하세요. 임의로 요약·교정하거나 없는 배지·CTA·섹션을 지어내지 마세요.
- **제작 메모 분리**: 기획서의 페이지 번호, 빨간 주석, 화살표, 링크 주소, 동작 설명은 제작 지시로만 처리하고 화면 노출 문구에 넣지 마세요.
- **유형별 시작 팔레트 (배경 / 제목 / 포인트)** — 레퍼런스가 없을 때 기획서 성격에 가장 가까운 유형을 선택하세요:
  · 신제품·사전예약: #F6F6F8 / #151518 / #3617CE (상단 모델명 + 하단 기기 실루엣)
  · 금액·요금제: #2446D8 / #FFFFFF / #DEFF62 (강조색은 핵심 금액에 집중)
  · 사은품·결합: #F5FBD9 / #20291C / #12633D (대표 사은품 강조 + 선택 조건 인접 배치)
  · 시즌·타깃: #8F2019 / #FFF8ED / #FFD577 (날짜·장소·상황 무드 연출)
  · 참여·추첨: #3522AD / #FFFFFF / #FFE169 (행동 유도 장치 중심)
  · AI·서비스: #EFF3FF / #161D39 / #3649BF (심벌 + 기능 소품)
  · 카드·다상품 비교: #F4F5F8 / #181A20 / #3617CE (카드 크기·기준선·할인 열 통일)
- **KV 한 장면 완성 & 본문 연속성**: 캠페인당 재질 1계열 통일, 바닥에 닿는 자연스러운 그림자(모든 오브젝트에 동일 드롭섀도 복제 금지), 한글·금액·버튼은 생성 이미지에 절대 넣지 말고 편집 레이어에 배치하세요. KV 특징 2가지를 본문까지 이어가되 표·유의사항에서는 배경 질감을 걷어내세요.
- **공식 TDS 디자인시스템 V2.0 컬러 토큰** (기획전 캠페인 컬러는 각 기획전 콘셉트·레퍼런스에 따라 자유롭게 변주하되, 기본 UI·텍스트·구분선·중립 CTA는 공식 라이브러리 토큰을 사용):
  · Primary: TB #3617CE (브랜드 메인/CTA), TR #FF404E (브랜드 레드/포인트)
  · Secondary: P60 #7F6BE1, P50 #A196DA
  · Third: B100 #007EFF (Link), B80 #002886, B60 #0F005B, B40 #434159, R80 #F5202F (Error), R70 #F86253
  · Gray Scale: G100 #000000 (강조 타이틀), G90 #222222 (본문 기본), G80 #4A4A4A (서브), G60 #5E5E5E (보조·유의사항), G50 #888888, G40 #9E9E9E, G20 #CCCCCC (라인), G10 #EEEEEE (연한 라인), G00 #FFFFFF (배경), BG #F5F5F5 / #F2F2F2 (회색면)
  · 본문 대비 4.5:1 이상 유지.

[절대 준수 규칙]
1. 기획서의 **모든 섹션을 순서대로 빠짐없이 1:1**로 출력하세요! (예: 8개 섹션 기획서 = hero 1개 + sections 7개. 단 1개도 누락·병합 금지!)
2. 기획서에 없는 D-Day 바·띠배너·구매 절차 가이드는 절대 지어내지 마세요 (lineBanner: null, showCountdown: false).
3. 각 섹션의 [레이아웃 구조]에 명시된 모듈 타입을 그대로 쓰세요. KV가 배너 형태면 heroStyle은 반드시 "banner-card"로 하세요.
4. [디자이너 추가 디렉팅]에 KV 이미지 연출 요청(예: 장바구니에서 혜택이 쏟아지는 연출)이 있으면 반드시 영문으로 상세하게 imagePrompts.kv에 반영하세요!
5. 레퍼런스 이미지가 첨부되면 그 색감·배경 명암·포인트 컬러·3D 질감을 theme와 imagePrompts.kv에 최우선 반영하세요. (단, 원본 기획서 문구/구조와 충돌하면 기획서를 우선합니다.)
6. 우선순위: ${priority === 'mo' ? 'MO 720 우선' : 'PC 1920 우선'} / PC 배경: ${layoutMode === 'pc-boxed' ? '1180 박스형' : '1920 풀배경'}.`;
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

function normalizeRefList(referenceImages = [], referenceImageDataUrl = null) {
  const list = Array.isArray(referenceImages)
    ? referenceImages
        .filter((r) => r && r.dataUrl)
        .slice(0, 5)
        .map((r) => ({
          role: ['visual', 'mood', 'ui'].includes(r.role) ? r.role : 'visual',
          dataUrl: r.dataUrl,
        }))
    : [];
  if (!list.length && referenceImageDataUrl) {
    list.push({ role: 'mood', dataUrl: referenceImageDataUrl });
  }
  return list;
}

const REF_ROLE_GUIDE_KO = {
  visual: '[비주얼 레퍼런스] KV 3D 오브제 형태·재질·구도·연출을 이 이미지 기준으로 설계하고 imagePrompts.kv에 구체적으로 반영하세요 (문구 복사 금지).',
  mood: '[무드 레퍼런스] 전체 색감·조명·배경 명암·톤앤매너를 이 이미지에서 추출해 theme 팔레트와 분위기에 최우선 반영하세요.',
  ui: '[UI 레퍼런스] 카드·버튼·배지·타이포 위계·여백 밀도 스타일을 이 이미지처럼 정교하게 설계하세요 (단, 원본 기획서 섹션 구조와 문구는 100% 유지).',
};

export async function generateGeminiImageDirect({
  apiKey,
  prompt,
  referenceImageDataUrl = null,
  referenceImages = [],
  aspectRatio = '16:9',
}) {
  if (!apiKey || !prompt) return { dataUrl: null, error: 'API 키 또는 이미지 프롬프트가 비어 있습니다.' };
  const normalizedRefs = normalizeRefList(referenceImages, referenceImageDataUrl);
  // KV 이미지 생성 시 비주얼/무드 레퍼런스를 우선 사용 (순수 UI 와이어프레임이 3D 아트에 섞이지 않도록 분리)
  const kvRefs = normalizedRefs.filter((r) => r.role === 'visual' || r.role === 'mood').slice(0, 3);
  const selectedRefs = kvRefs.length ? kvRefs : normalizedRefs.slice(0, 2);
  const refParts = (
    await Promise.all(
      selectedRefs.map(async (r) => {
        const b64 = await toBase64Parts(r.dataUrl);
        return b64 ? { role: r.role, ...b64 } : null;
      })
    )
  ).filter(Boolean);
  const ratioNote = aspectRatio === '16:9' ? 'Wide 16:9 horizontal widescreen hero banner composition.' : '';
  const strictPrompt = `${prompt}\n\n${ratioNote}\nIMPORTANT RULES: Pure commercial 3D studio visual / photography artwork ONLY. Strictly NO text, NO letters, NO numbers, NO typography, NO Korean or English characters, NO logos, NO watermarks, NO rectangular inner frames or card borders anywhere in the image. Clean studio lighting, sharp focus.`;
  let lastError = '';

  const nativeModels = ['gemini-2.5-flash-image', 'gemini-2.0-flash-exp-image-generation'];
  for (const m of nativeModels) {
    try {
      const parts = [{ text: strictPrompt }];
      for (const ref of refParts) {
        const roleInstruction =
          ref.role === 'visual'
            ? 'VISUAL REFERENCE — Match the 3D object style, material finish, lighting realism, and artistic composition of this image (do NOT copy any text or UI):'
            : 'MOOD & COLOR REFERENCE — Match the color palette, atmospheric tone, and studio lighting mood of this image (do NOT copy any text or UI):';
        parts.push({ text: roleInstruction });
        parts.push({ inline_data: { mime_type: ref.mimeType, data: ref.base64 } });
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
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        lastError = `${m}: ${err?.error?.message || res.status}`;
        continue;
      }
      const d = await res.json();
      const outParts = d.candidates?.[0]?.content?.parts || [];
      for (const p of outParts) {
        const inline = p.inlineData || p.inline_data;
        if (inline?.data) {
          return { dataUrl: `data:${inline.mimeType || inline.mime_type || 'image/png'};base64,${inline.data}`, model: m };
        }
      }
    } catch (e) {
      lastError = e.message;
    }
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instances: [{ prompt: strictPrompt }],
          parameters: { sampleCount: 1, aspectRatio: aspectRatio || '16:9' },
        }),
      }
    );
    if (res.ok) {
      const d = await res.json();
      const b64 = d.predictions?.[0]?.bytesBase64Encoded;
      if (b64) return { dataUrl: `data:image/png;base64,${b64}`, model: 'imagen-3.0' };
    } else {
      const err = await res.json().catch(() => null);
      lastError = `imagen-3.0: ${err?.error?.message || res.status}`;
    }
  } catch (e) {
    lastError = e.message;
  }

  return { dataUrl: null, error: lastError || 'Gemini 이미지 생성에 실패했습니다.' };
}

async function discoverOpenAiImageModels(apiKey) {
  try {
    const res = await fetch('https://api.openai.com/v1/models', {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const ids = (data.data || [])
      .map((m) => String(m?.id || ''))
      .filter((id) => /image/i.test(id) && !/(edit|mask|dall-e|audio|realtime|transcribe)/i.test(id));
    // 최신 세대(gpt-image-2.5 / gpt-image-2 등) 우선 정렬
    ids.sort((a, b) => {
      const score = (s) =>
        (/gpt-image-3/i.test(s) ? 500 : /gpt-image-2\.5-flare/i.test(s) ? 450 : /gpt-image-2\.5/i.test(s) ? 420 : /gpt-image-2/i.test(s) ? 350 : /chatgpt-image/i.test(s) ? 300 : /gpt-image/i.test(s) ? 200 : 100) +
        (s.includes('latest') ? 10 : 0) -
        (s.includes('202') ? 5 : 0);
      return score(b) - score(a);
    });
    return ids.slice(0, 4);
  } catch {
    return [];
  }
}

export async function generateOpenAiImageDirect({ apiKey, prompt, aspectRatio = '16:9' }) {
  if (!apiKey || !prompt) return { dataUrl: null, error: 'OpenAI API 키가 비어 있습니다.' };
  const isWide = aspectRatio === '16:9';
  const strictPrompt = `${prompt} ${isWide ? 'Wide 16:9 horizontal widescreen hero banner canvas, seamless full-bleed background with NO inner boxes or borders.' : ''} Pure commercial 3D studio render artwork only, clean composition, vibrant soft lighting. Strictly NO text, NO letters, NO numbers, NO words, NO logos, NO watermarks.`;
  const errors = [];

  // 1) 사용자 OpenAI 계정에서 실제 활성화된 최신 이미지 모델 자동 탐색 + 최신 2026 모델 우선 폴백
  const discovered = await discoverOpenAiImageModels(apiKey);
  const candidateModels = [
    ...new Set([
      ...discovered,
      'gpt-image-2.5-flare',
      'gpt-image-2.5-sunburst',
      'gpt-image-2',
    ]),
  ];

  const preferredSizes = isWide ? ['1536x1024', '1024x1024'] : ['1024x1024'];
  for (const model of candidateModels) {
    for (const size of preferredSizes) {
      try {
        const res = await fetch('https://api.openai.com/v1/images/generations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({ model, prompt: strictPrompt, n: 1, size }),
        });
        if (res.ok) {
          const d = await res.json();
          const item = d.data?.[0];
          if (item?.b64_json) {
            return { dataUrl: `data:image/png;base64,${item.b64_json}`, model };
          }
          if (item?.url) {
            const parts = await toBase64Parts(item.url);
            if (parts?.base64) {
              return { dataUrl: `data:${parts.mimeType};base64,${parts.base64}`, model };
            }
            return { dataUrl: item.url, model };
          }
        } else {
          const err = await res.json().catch(() => null);
          const msg = err?.error?.message || String(res.status);
          errors.push(`${model}(${size}): ${msg}`);
          // 모델 자체가 없는 에러면 다음 사이즈 시도 없이 다음 모델로 이동
          if (/does not exist|not found|not supported/i.test(msg) && !/size/i.test(msg)) break;
        }
      } catch (e) {
        errors.push(`${model}(${size}): ${e.message}`);
        break;
      }
    }
  }

  // 2) 폴백: OpenAI Responses API의 image_generation 툴 호출
  for (const respModel of ['gpt-4.1-mini', 'gpt-4.1']) {
    try {
      const res = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: respModel,
          input: `Generate one clean 3D commercial product visual image with no text: ${strictPrompt}`,
          tools: [{ type: 'image_generation' }],
        }),
      });
      if (res.ok) {
        const d = await res.json();
        const imgOut = (d.output || []).find((o) => o?.type === 'image_generation_call' && o?.result);
        if (imgOut?.result) {
          return { dataUrl: `data:image/png;base64,${imgOut.result}`, model: `${respModel}:image_generation` };
        }
      } else {
        const err = await res.json().catch(() => null);
        errors.push(`responses(${respModel}): ${err?.error?.message || res.status}`);
      }
    } catch (e) {
      errors.push(`responses(${respModel}): ${e.message}`);
    }
  }

  return { dataUrl: null, error: errors.join(' / ') || 'OpenAI 이미지 생성에 실패했습니다.' };
}

export async function generateAiImageDirect({
  provider = 'gemini',
  apiKey,
  prompt,
  referenceImageDataUrl = null,
  referenceImages = [],
  aspectRatio = '16:9',
}) {
  if (provider === 'openai') {
    return generateOpenAiImageDirect({ apiKey, prompt, aspectRatio });
  }
  return generateGeminiImageDirect({ apiKey, prompt, referenceImageDataUrl, referenceImages, aspectRatio });
}

export function buildSamsungKvCompositionHint(kvPlacement = 'bg-seamless', kvTextAlign = 'left') {
  if (kvPlacement === 'card-box') {
    return ' Isolated 3D commercial hero product object centered cleanly on a cohesive studio backdrop.';
  }
  if (kvTextAlign === 'right') {
    return ' Wide 16:9 Samsung-style seamless full-bleed commercial hero banner background. The RIGHT 44% of the frame is completely clean, empty, smooth negative space in the background tone reserved for headline typography. The LEFT 56% features the 3D hero objects arranged organically directly on the exact same seamless background surface with soft natural studio shadows. Unified single canvas, NO inner box, NO card frame, NO borders.';
  }
  if (kvTextAlign === 'top') {
    return ' Wide 16:9 Samsung-style seamless full-bleed commercial hero banner background. The UPPER 42% of the frame is completely clean, empty, smooth negative space in the background tone reserved for top-centered headline typography. The LOWER 58% showcases the 3D hero objects arranged organically directly on the exact same seamless background surface with soft studio shadows. Unified single canvas, NO inner box, NO borders.';
  }
  if (kvTextAlign === 'center') {
    return ' Wide 16:9 Samsung-style seamless full-bleed commercial hero banner background. The CENTER has calm uncluttered breathing room for centered overlay typography, while 3D hero objects are arranged gracefully around the left, right, and lower periphery on the exact same seamless background surface. NO inner box, NO borders.';
  }
  return ' Wide 16:9 Samsung-style seamless full-bleed commercial hero banner background. The LEFT 44% of the frame is completely clean, empty, smooth negative space in the background tone reserved for headline typography. The RIGHT 56% features the 3D hero objects arranged organically directly on the exact same seamless background surface with soft natural studio shadows. Unified single canvas, NO inner box, NO card frame, NO borders.';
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
  referenceImages = [],
  colorPalette = null,
  generateAiImages = true,
  kvPlacement = 'bg-seamless',
  kvTextAlign = 'left',
  kvTextTone = 'auto',
  kvImgPos = 'center',
  kvImgFit = 'cover',
  instruction = null,
  targetSection = null,
  currentBlueprint = null,
  currentImages = {},
  onProgress = null,
}) {
  if (provider === 'local' || !apiKey) {
    return generateLocalClientPage({
      specText,
      mood,
      customPrompt: instruction || customPrompt,
      canvasWidth,
      contentWidth,
      layoutMode,
      priority,
    });
  }

  const systemPrompt = buildClientBlueprintPrompt(layoutMode, priority);
  const colorPromptNotice = colorPalette
    ? `[필수 컬러 레퍼런스 팔레트 — 반드시 이 HEX 사용!]\n- primary(메인): ${colorPalette.primary}\n- accent(포인트): ${colorPalette.accent}\n- sectionTint(배경틴트): ${colorPalette.tint}\n- darkSurface(다크카드): ${colorPalette.dark}\n- heroBgGradient와 imagePrompts.kv에도 위 컬러 톤을 중심 색상으로 반드시 반영하세요.\n`
    : '';
  const targetSectionNotice = targetSection
    ? `\n\n[선택된 수정 대상 영역 — 매우 중요!]\n- 선택된 영역 ID: ${targetSection.key}\n- 영역 이름: ${targetSection.label}\n- 섹션 인덱스: ${
        targetSection.index === 'hero'
          ? 'hero (상단 키비주얼 영역)'
          : targetSection.index === 'line-banner'
          ? 'lineBanner (상단 띠배너)'
          : `sections[${targetSection.index}]`
      }\n- **반드시 위 선택된 영역만 수정하고, 나머지 다른 모든 섹션과 카피·순서는 기존 설계도 JSON 그대로 100% 유지하세요!**\n- 선택된 영역이 hero이고 이미지/연출 수정 요청이면 imagePrompts.kv도 함께 업데이트하세요.`
    : '';

  const normalizedRefs = normalizeRefList(referenceImages, referenceImageDataUrl);
  const refSummaryLines = [];
  const visualCount = normalizedRefs.filter((r) => r.role === 'visual').length;
  const moodCount = normalizedRefs.filter((r) => r.role === 'mood').length;
  const uiCount = normalizedRefs.filter((r) => r.role === 'ui').length;
  if (visualCount) refSummaryLines.push(`- 비주얼 레퍼런스 ${visualCount}장: KV 3D 오브제·구도·재질 반영`);
  if (moodCount) refSummaryLines.push(`- 무드 레퍼런스 ${moodCount}장: 색감·조명·톤앤매너 반영`);
  if (uiCount) refSummaryLines.push(`- UI 레퍼런스 ${uiCount}장: 카드·버튼·배지·타이포 표현 스타일 반영`);
  const refNotice = refSummaryLines.length
    ? `[첨부 레퍼런스 ${normalizedRefs.length}장 — 역할별로 정확히 구분해 반영하세요]\n${refSummaryLines.join('\n')}\n`
    : '';

  const userPrompt = instruction
    ? `[수정 요청]\n${instruction}${targetSectionNotice}\n${colorPromptNotice}${refNotice}\n[기존 설계도 JSON]\n${
        currentBlueprint ? JSON.stringify(currentBlueprint) : '(없음)'
      }\n\n[원본 기획서]\n${specText}\n\n위 수정 요청만 정교하게 반영해 최신 설계도 JSON을 반환하세요.`
    : `${mood && mood !== 'AI 자유 제안' ? `[선호 무드]: ${mood}\n` : ''}${
        customPrompt ? `[디자이너 추가 디렉팅]: ${customPrompt}\n` : ''
      }${colorPromptNotice}${refNotice}[피그마 기획서]\n${specText}`;

  onProgress?.(
    targetSection
      ? `선택한 [${targetSection.label}] 영역만 정밀 수정 중...`
      : '1/2단계: 기획서 와이어프레임 분석 & 1:1 모듈 설계 중...'
  );

  const [figmaImage, resolvedRefs] = await Promise.all([
    instruction ? Promise.resolve(null) : toBase64Parts(previewImageUrl),
    Promise.all(
      normalizedRefs.map(async (r) => {
        const b64 = await toBase64Parts(r.dataUrl);
        return b64 ? { role: r.role, ...b64 } : null;
      })
    ).then((arr) => arr.filter(Boolean)),
  ]);

  let text = '';
  if (provider === 'gemini') {
    const m = model && !/^gpt-|^claude-/i.test(model) ? model : 'gemini-2.5-pro';
    const parts = [{ text: userPrompt }];
    if (figmaImage) {
      parts.push({ text: '[첨부: 피그마 기획서/디자인 콘셉트 프레임]' });
      parts.push({ inline_data: { mime_type: figmaImage.mimeType, data: figmaImage.base64 } });
    }
    resolvedRefs.forEach((ref, idx) => {
      parts.push({ text: `[레퍼런스 #${idx + 1}] ${REF_ROLE_GUIDE_KO[ref.role] || REF_ROLE_GUIDE_KO.visual}` });
      parts.push({ inline_data: { mime_type: ref.mimeType, data: ref.base64 } });
    });
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: 0.65,
            maxOutputTokens: 16000,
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
    const m = model && !/^gemini-|^claude-/i.test(model) ? model : 'gpt-4.1';
    const userContent = [{ type: 'text', text: userPrompt }];
    if (figmaImage) userContent.push({ type: 'image_url', image_url: { url: `data:${figmaImage.mimeType};base64,${figmaImage.base64}` } });
    resolvedRefs.forEach((ref, idx) => {
      userContent.push({ type: 'text', text: `[레퍼런스 #${idx + 1}] ${REF_ROLE_GUIDE_KO[ref.role] || REF_ROLE_GUIDE_KO.visual}` });
      userContent.push({ type: 'image_url', image_url: { url: `data:${ref.mimeType};base64,${ref.base64}` } });
    });
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: m,
        temperature: 0.65,
        max_tokens: 14000,
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userContent }],
      }),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`OpenAI API 오류 (${res.status}): ${errBody.slice(0, 180)}`);
    }
    const d = await res.json();
    text = d.choices?.[0]?.message?.content || '';
  } else if (provider === 'anthropic') {
    const content = [];
    if (figmaImage) content.push({ type: 'image', source: { type: 'base64', media_type: figmaImage.mimeType, data: figmaImage.base64 } });
    resolvedRefs.forEach((ref, idx) => {
      content.push({ type: 'text', text: `[레퍼런스 #${idx + 1}] ${REF_ROLE_GUIDE_KO[ref.role] || REF_ROLE_GUIDE_KO.visual}` });
      content.push({ type: 'image', source: { type: 'base64', media_type: ref.mimeType, data: ref.base64 } });
    });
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
        max_tokens: 12000,
        system: systemPrompt,
        messages: [{ role: 'user', content }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic API 오류 (${res.status})`);
    const d = await res.json();
    text = d.content?.map((c) => c.text || '').join('') || '';
  }

  const blueprint = extractJson(text);

  // 컬러 레퍼런스 팔레트가 고정되어 있으면 theme에 강제 적용 (AI가 임의 컬러로 이탈하지 않게 보장!)
  if (colorPalette && blueprint) {
    blueprint.theme = {
      ...(blueprint.theme || {}),
      primary: colorPalette.primary,
      accent: colorPalette.accent,
      sectionTint: colorPalette.tint,
      sectionSoft: colorPalette.tint,
      darkSurface: colorPalette.dark,
      badgeBg: colorPalette.accent,
      badgeText: '#FFFFFF',
      heroBgGradient: `radial-gradient(circle at 22% 28%, ${colorPalette.accent}33 0%, transparent 48%), linear-gradient(135deg, ${colorPalette.tint} 0%, #FFFFFF 55%, ${colorPalette.primary}1F 100%)`,
      heroTextColor: '#111111',
    };
    if (blueprint.concept) {
      blueprint.concept.palette = [
        colorPalette.primary,
        colorPalette.accent,
        colorPalette.tint,
        colorPalette.dark,
        '#FFFFFF',
      ];
    }
  }

  // 2단계: Gemini 또는 OpenAI로 고화질 3D KV / Feature 이미지 생성
  const images = instruction ? { ...(currentImages || {}) } : {};
  let imageStatus = 'skipped';
  let imageError = '';
  const kvPromptChanged =
    Boolean(blueprint?.imagePrompts?.kv) &&
    blueprint.imagePrompts.kv !== currentBlueprint?.imagePrompts?.kv;
  const hasVisualKeyword =
    /(이미지|키비주얼|kv|배경|그림|오브제|오브젝트|3d|사진|장바구니|동전|선물|쿠폰|소품|아이템|연출|튀어|쏟아|비주얼|효과|느낌|화려|다시\s*그려|새로\s*뽑)/i.test(
      instruction || ''
    );
  const wantsNewImg = !instruction || hasVisualKeyword || (targetSection?.index === 'hero' && kvPromptChanged);
  if (generateAiImages && (provider === 'gemini' || provider === 'openai') && wantsNewImg) {
    onProgress?.(`2/2단계: ${provider === 'openai' ? 'OpenAI' : 'Gemini'} AI 3D 키비주얼 이미지 렌더링 중...`);
    const hasFeatureModule = (blueprint.sections || []).some(
      (s) => s.type === 'event-banner' || s.type === 'asymmetric-hub'
    );
    const kvBasePrompt =
      blueprint?.imagePrompts?.kv ||
      `High-end 3D commercial studio render key visual for Korean flagship smartphone promotion, glossy 3D objects, clean pastel lighting`;
    const colorHint = colorPalette
      ? ` Dominant color palette: ${colorPalette.primary} and ${colorPalette.accent} on a clean ${colorPalette.tint} background.`
      : '';
    const placementHint = buildSamsungKvCompositionHint(kvPlacement, kvTextAlign);
    const refineVisualHint = instruction && targetSection?.index === 'hero' ? `. Visual request: ${instruction}` : '';
    const kvPrompt = `${kvBasePrompt}${customPrompt ? `. Visual direction: ${customPrompt}` : ''}${refineVisualHint}${colorHint}${placementHint}`;
    const kvAspectRatio = kvPlacement === 'card-box' ? '4:3' : '16:9';

    const [kvRes, featRes] = await Promise.all([
      generateAiImageDirect({
        provider,
        apiKey,
        prompt: kvPrompt,
        referenceImageDataUrl,
        referenceImages: normalizedRefs,
        aspectRatio: kvAspectRatio,
      }),
      hasFeatureModule && blueprint?.imagePrompts?.feature
        ? generateAiImageDirect({
            provider,
            apiKey,
            prompt: blueprint.imagePrompts.feature,
            referenceImageDataUrl,
            referenceImages: normalizedRefs,
            aspectRatio: '4:3',
          })
        : Promise.resolve({ dataUrl: null }),
    ]);
    if (kvRes?.dataUrl) images.kv = kvRes.dataUrl;
    if (featRes?.dataUrl) images.feature = featRes.dataUrl;
    imageStatus = kvRes?.dataUrl ? 'generated' : 'fallback_svg';
    imageError = kvRes?.error || '';
  }

  const html = renderBlueprintToHtml(blueprint, {
    layoutMode,
    images,
    kvPlacement,
    kvTextAlign,
    kvTextTone,
    kvImgPos,
    kvImgFit,
  });

  return {
    concept: blueprint.concept || {
      title: 'AI 와이어프레임 시안',
      mood: mood || 'Custom',
      rationale: '피그마 기획서의 와이어프레임 섹션 구조를 1:1로 반영했습니다.',
      palette: ['#3617CE', '#FF404E', '#EFF6FF', '#111111'],
    },
    blueprint,
    images,
    imageStatus,
    imageError,
    html,
    engine: provider,
  };
}

export async function refineNoticeGroupsDirect({
  provider = 'local',
  apiKey = '',
  model = '',
  currentGroups = [],
  specText = '',
  instruction = '',
}) {
  const safeGroups = Array.isArray(currentGroups) ? currentGroups : [];
  if (provider === 'local' || !apiKey) {
    const trimmed = String(instruction || '').trim();
    if (!trimmed) return { groups: safeGroups };
    const next = JSON.parse(JSON.stringify(safeGroups));
    if (next.length === 0) {
      next.push({ title: '프로모션 유의 사항', items: [trimmed] });
    } else if (/추가|넣어/i.test(trimmed)) {
      const cleaned = trimmed.replace(/(항목|문구|내용)?\s*(추가해줘|추가해|추가|넣어줘|넣어)$/i, '').trim() || trimmed;
      next[0].items.push(cleaned);
    } else {
      next[0].items.push(trimmed);
    }
    return { groups: next };
  }

  const systemPrompt = `당신은 SK텔레콤 T 다이렉트샵 기획전 유의사항(꼭 확인하세요!) 편집 전문가입니다.
규칙:
1. 상단 타이틀 "꼭 확인하세요!"는 고정이며 반환 데이터에 포함하지 않습니다.
2. 오직 아코디언 탭 목록(groups)만 수정 요청에 맞게 업데이트하세요.
3. 반드시 순수 JSON만 반환하세요: {"groups":[{"title":"아코디언 탭 제목","items":["항목 문구 1","항목 문구 2"]}]}`;

  const userPrompt = `[현재 유의사항 탭 목록]
${JSON.stringify({ groups: safeGroups }, null, 2)}

[수정 요청]
${instruction}

[참고 기획서]
${String(specText || '').slice(0, 6000)}

위 수정 요청을 반영한 최신 JSON만 반환하세요.`;

  let text = '';
  if (provider === 'gemini') {
    const m = model && !/^gpt-|^claude-/i.test(model) ? model : 'gemini-2.5-flash';
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 4000, responseMimeType: 'application/json' },
        }),
      }
    );
    if (!res.ok) throw new Error(`Gemini API 오류 (${res.status})`);
    const d = await res.json();
    text = d.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  } else if (provider === 'openai') {
    const m = model && !/^gemini-|^claude-/i.test(model) ? model : 'gpt-4.1';
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: m,
        temperature: 0.4,
        max_tokens: 4000,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI API 오류 (${res.status})`);
    const d = await res.json();
    text = d.choices?.[0]?.message?.content || '';
  } else if (provider === 'anthropic') {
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
        max_tokens: 4000,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic API 오류 (${res.status})`);
    const d = await res.json();
    text = d.content?.map((c) => c.text || '').join('') || '';
  }

  const parsed = extractJson(text);
  const groups = Array.isArray(parsed?.groups) ? parsed.groups : [];
  if (!groups.length) throw new Error('AI가 수정된 유의사항 항목을 반환하지 못했습니다.');
  return { groups };
}
