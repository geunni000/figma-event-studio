/**
 * 브라우저 단독 실행 엔진 (GitHub Pages 정적 배포용)
 * - lib/local-generator.mjs & lib/ai-designer.mjs와 동일한 T 다이렉트샵 실무 퀄리티 프롬프트 및 비주얼 엔진
 * - Figma REST API (텍스트 계층 + 코멘트 + 프레임 썸네일 이미지) 직접 연동
 * - Gemini 2.5 Pro / Flash 멀티모달(이미지+텍스트) 및 maxOutputTokens: 16384 지원
 */

import { SAMPLE_SPECS, generateLocalEventPage } from './local-generator-browser.js';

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
  const match = url.pathname.match(/\/(design|file|board|slides|proto)\/([a-zA-Z0-9]+)/);
  if (!match) throw new Error('피그마 파일 키를 찾을 수 없습니다.');
  const rawNodeId = url.searchParams.get('node-id');
  return {
    fileKey: match[2],
    nodeId: rawNodeId ? decodeURIComponent(rawNodeId).replace(/-/g, ':') : null,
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
  if (!figmaToken?.trim()) {
    throw new Error('Figma Personal Access Token이 필요합니다. 우측 상단 [설정]에서 토큰을 입력해주세요.');
  }
  const { fileKey, nodeId } = parseFigmaUrlClient(rawUrl);
  const headers = { 'X-Figma-Token': figmaToken.trim() };
  const apiUrl = nodeId
    ? `https://api.figma.com/v1/files/${fileKey}/nodes?ids=${encodeURIComponent(nodeId)}`
    : `https://api.figma.com/v1/files/${fileKey}?depth=6`;

  const res = await fetch(apiUrl, { headers });
  if (!res.ok) {
    throw new Error(`Figma API 오류 (${res.status}). 토큰과 링크 권한을 확인해주세요.`);
  }
  const data = await res.json();
  const target = nodeId
    ? (data.nodes?.[nodeId] || Object.values(data.nodes || {})[0])?.document
    : data.document?.children?.[0];
  if (!target) throw new Error('피그마 프레임을 찾을 수 없습니다.');

  const targetNodeId = target.id || nodeId;

  // 코멘트와 프레임 썸네일도 함께 추출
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

function buildClientArtDirectorPrompt(layoutMode = 'pc-full', priority = 'pc') {
  const isPcBoxed = layoutMode === 'pc-boxed';
  const priorityNote =
    priority === 'mo'
      ? '이번 작업은 [모바일 720 우선]입니다. 모바일 720px에서의 임팩트·수직 리듬·터치 CTA를 최우선으로 설계하되, PC 1920(콘텐츠 1180)에서도 동일한 요소가 웅장하게 확장되도록 단일 반응형 HTML/CSS로 작성하세요.'
      : '이번 작업은 [PC 1920(콘텐츠 1180) 우선]입니다. PC에서의 압도적 비주얼·섹션 리듬·벤토 구성을 최우선으로 설계하되, 모바일 720px(@media (max-width: 768px))에서도 동일한 요소·컬러·카피가 깨지지 않고 720px 규격으로 자동 변환되도록 단일 반응형 HTML/CSS로 작성하세요.';

  const pcRule = isPcBoxed
    ? `PC(기본): .ev-page { max-width: 1920px; margin: 0 auto; }(초과 영역 body 배경색), 모든 섹션을 .ev-boxed-wrap { width: 1180px; margin: 0 auto; } 안에 고정하고 내부 .ev-inner { padding: 0 60px; }(실콘텐츠 1060px)`
    : `PC(기본): .ev-page { max-width: 1920px; margin: 0 auto; }(초과 영역 body 배경색), 배경을 통짜로 쓰지 말고 섹션마다 배경색·그라데이션을 뚜렷하게 구분해 1920px 풀폭으로 채우고 모든 콘텐츠는 .ev-inner { width: 1180px; max-width: 100%; margin: 0 auto; padding: 0 60px; }(실콘텐츠 1060px, 상하 88px 통일) 안에 고정`;

  return `당신은 SK텔레콤 T 다이렉트샵(shop.tworld.co.kr/exhibition/submain) 및 국내 최상위 디지털 에이전시의 수석 프로모션 아트디렉터 겸 시니어 퍼블리셔입니다.
절대 밋밋하고 뻔한 기본 템플릿이나 회색 "IMAGE SLOT" 박스를 만들지 마세요. 실제 T 다이렉트샵 라이브 기획전에 바로 올려도 손색없는 압도적 상업 디자인 퀄리티의 HTML/CSS를 작성해야 합니다.

[필수 출력 형식 - 순수 JSON 객체만 반환]
{
  "concept": {
    "title": "제안하는 디자인 컨셉명 (한글 20자 이내)",
    "mood": "비주얼 무드 키워드 (예: T-Glow 스튜디오 벤토)",
    "rationale": "왜 이 컬러·레이아웃·그래픽 오브젝트를 설계했는지 아트디렉터 관점 2문장",
    "palette": ["#HEX1", "#HEX2", "#HEX3", "#HEX4", "#HEX5"]
  },
  "html": "<!DOCTYPE html>...</html>"
}

[실무 T 다이렉트샵급 고퀄리티 비주얼 설계 원칙 (핵심!)]
1. **압도적 Key Visual(KV) 히어로 (min-height: 560px)**:
   - 단조로운 단색 박스 금지! 다층 라디얼 글로우(radial-gradient 빛 번짐) + 스튜디오 배경 + **입체감 있는 인라인 SVG 키비주얼 그래픽**(빛나는 4각 별, 플로팅 선물상자, 홀로그램 쿠폰, 스마트폰 실루엣 등 기획서 주제에 맞는 벡터 일러스트)을 배치하세요.
   - 2단 타이포 대비: 깔끔한 서브카피(24px) + 초대형 메인 타이틀(58~72px Black, 핵심 단어 포인트 컬러/그라데이션) + 일정 캡슐 + 메인 CTA 버튼.
   - 기간/마감이 있으면 KV 하단에 **D-Day 타임라인 진행 바**(남은시간 D-7 23:59)를 배치하세요.
2. **플로팅 라인 배너(LineBn)**:
   - 핵심 혜택 1줄을 둥근 알약형 화이트/글로우 배너(border-radius: 999px, 부드러운 그림자) 안에 넣고 좌우 미니 그래픽 태그를 배치해 경쾌한 리듬을 만드세요.
3. **비대칭/대비형 벤토 그리드(Bento Grid)**:
   - 단순 동일 카드 나열 금지! T 다이렉트샵 브랜드관처럼 **딥 다크 네이비 카드 + 화이트 클린 카드 + 비비드 블루/퍼플 그라데이션 카드**를 섞어 시각적 리듬을 만들고, 플로팅 필 태그나 입체 티켓 쿠폰을 디자인하세요.
4. **프리미엄 상품·단말기 카드 & 형광펜 가격 명세표**:
   - 회색 빈 박스("IMAGE SLOT") 절대 금지! 모든 상품/경품 카드에 품목에 어울리는 **정교한 인라인 SVG 제품 일러스트(스마트폰·화장품·헤드폰·기프트박스 + 바닥 타원 그림자 + 원형 뱃지)**를 그려 넣으세요.
   - 가격·할인 정보는 대형 라운드 화이트 카드(border-radius: 28px, 부드러운 그림자) 안에 **형광펜 밑줄 강조(linear-gradient(transparent 55%, rgba(...) 55%))**, 대형 컬러 최종 혜택가, 딥 블랙(#111111) 필 CTA 버튼을 적용하세요.
5. **섹션별 배경 전환 & 2톤 타이틀**:
   - 섹션마다 배경 톤을 뚜렷하게 전환(딥 그라데이션 KV → 화이트 → 소프트 핑크/라벤더 틴트 → 라이트 블루/다크)하고, 각 섹션 상단에 미니 SVG 엠블럼 + 2톤 볼드 타이틀(검정 + 포인트 컬러 강조) + 조건 콜아웃 박스(✦ 안내 ✦)를 구성하세요.

[TDS V2.0 기본 가이드 & 반응형 규격]
- 서체: font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", -apple-system, sans-serif; letter-spacing: -0.02em; 명도 대비 4.6 이상; word-break: keep-all;
- 참고 컬러(자유 변형 가능): TB #3617CE, TR #FF404E, P60 #7F6BE1, Link #007EFF, Soft #EFF6FF
- ※ 상단 GNB·기획전명, 하단 "꼭 확인하세요!" 유의사항, Footer는 TDS 공식 컴포넌트로 자동 결합되므로 KV·라인배너·혜택·상품·스텝 본문 완성도에 100% 집중하세요!
- ${priorityNote}
- ${pcRule}
- 모바일(@media (max-width: 768px) 필수!): .ev-page { max-width: 720px; }, .ev-boxed-wrap { width: 100%; }, .ev-inner { width: 100%; padding: 0 40px; }, 벤토/쿠폰/스텝 1열, 상품 1~2열, 큰 모바일 폰트(히어로 48px, 타이틀 38px, 본문 20px).
- 외부 이미지 URL/CDN 링크 절대 금지(순수 CSS + 정교한 인라인 SVG만 사용). 주요 섹션에 data-section 속성 부여.`;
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

async function fetchThumbBase64Browser(imageUrl) {
  if (!imageUrl) return null;
  try {
    const res = await fetch(imageUrl);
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
  currentHtml,
  instruction,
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

  const systemPrompt = buildClientArtDirectorPrompt(layoutMode, priority);
  const userPrompt = currentHtml
    ? `[디자이너 수정 요청]: ${instruction}\n기존 HTML/CSS의 퀄리티를 T 다이렉트샵 실무 수준으로 끌어올리면서 수정 요청을 반영하세요.\n\n[기존 HTML]:\n${currentHtml}`
    : `[선호 무드]: ${mood}\n[디자이너 추가 요청]: ${customPrompt || '없음'}\n\n[피그마 기획서]\n${specText}`;

  const imageData = currentHtml ? null : await fetchThumbBase64Browser(previewImageUrl);

  let text = '';
  if (provider === 'gemini') {
    const m = model || 'gemini-2.5-pro';
    const parts = [{ text: userPrompt }];
    if (imageData) {
      parts.push({ inline_data: { mime_type: imageData.mimeType, data: imageData.base64 } });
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
            temperature: 0.9,
            maxOutputTokens: 16384,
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
    if (imageData) {
      userContent.push({ type: 'image_url', image_url: { url: `data:${imageData.mimeType};base64,${imageData.base64}` } });
    }
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: model || 'gpt-4.1',
        temperature: 0.9,
        max_tokens: 16384,
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userContent }],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI API 오류 (${res.status})`);
    const d = await res.json();
    text = d.choices?.[0]?.message?.content || '';
  } else if (provider === 'anthropic') {
    const content = [];
    if (imageData) {
      content.push({ type: 'image', source: { type: 'base64', media_type: imageData.mimeType, data: imageData.base64 } });
    }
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

  const parsed = extractJson(text);
  return { ...parsed, engine: provider };
}
