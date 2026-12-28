/**
 * 브라우저 단독 실행 엔진 (GitHub Pages 등 정적 호스팅 환경용)
 * - 서버(/api/*)가 없는 정적 배포 환경에서도 샘플 기획서, 로컬 생성기,
 *   Figma REST API, Gemini / OpenAI / Anthropic API를 브라우저에서 직접 호출합니다.
 */

export const CLIENT_SAMPLE_SPECS = [
  {
    id: 'winter-beauty',
    title: '윈터 글로우 뷰티 페스타',
    badge: '와이어프레임형',
    figmaUrl: 'https://www.figma.com/design/SAMPLE001/Winter-Glow-Beauty-Spec?node-id=101-24',
    mood: '트렌디 에디토리얼',
    specText: `# 피그마 기획서: 2026 윈터 글로우 뷰티 페스타
선택된 프레임: 기획전_메인_기획서_v3

## [섹션 1] 상단 히어로 배너
[제목] WINTER GLOW BEAUTY FESTA
[소제목] 건조한 겨울, 피부에 빛을 채우는 7일간의 스페셜 큐레이션
- 행사 기간: 2026.12.22(화) ~ 12.28(월) 단 7일간
- 핵심 배지: 최대 68% OFF / 전 구매 5% 추가적립
- CTA 버튼: 지금 바로 쿠폰 받기

## [섹션 2] 스페셜 쿠폰팩 (최대 35,000원 혜택)
[제목] 전 고객 선착순 쿠폰팩
- 쿠폰1: 15% 장바구니 쿠폰 (5만원 이상 구매 시 최대 15,000원)
- 쿠폰2: 20,000원 앱 전용 스페셜 쿠폰 (10만원 이상 구매 시)
- 쿠폰3: 무료배송 쿠폰 (1원 이상 구매 시 1일 1회)
[기획자 메모] 쿠폰 카드 3개를 티켓 느낌으로 눈에 확 띄게 배치해주세요.

## [섹션 3] MD 추천 베스트 특가 상품 (4종)
[제목] MD PICK 겨울 보습 베스트셀러
- 상품1: 세라마이드 딥 배리어 크림 100ml | 정가 42,000원 -> 특가 18,900원 (55% OFF) | 1+1 한정기획
- 상품2: 히알루론 글로우 앰플 세럼 50ml | 정가 38,000원 -> 특가 19,800원 (48% OFF) | 올리브 1위
- 상품3: 시어버터 립 슬리핑 마스크 듀오 | 정가 26,000원 -> 특가 11,900원 (54% OFF) | 겨울 필수템
- 상품4: 프로폴리스 광채 쿠션 본품+리필 | 정가 45,000원 -> 특가 24,500원 (45% OFF) | 증정 파우치

## [섹션 4] 구매 금액별 사은품 증정
[제목] 살수록 커지는 연말 기프트
- 5만원 이상 구매 시: 미니 토너 패드 10매 + 홀리데이 파우치
- 10만원 이상 구매 시: 베스트 트래블 키트 5종 (선착순 1,000명)

## [섹션 5] 유의사항
[안내/캡션] 본 이벤트는 당사 사정에 의해 사전 고지 없이 변경 또는 조기 종료될 수 있습니다.
[안내/캡션] 쿠폰은 ID당 1회 발급 가능하며 일부 특가 상품은 적용이 제외됩니다.
[안내/캡션] 사은품은 한정 수량으로 소진 시 자동 종료됩니다.`,
  },
  {
    id: 'lucky-draw',
    title: '브랜드 콜라보 럭키드로우',
    badge: '문서+메모형',
    figmaUrl: 'https://www.figma.com/design/SAMPLE002/Brand-Collab-LuckyDraw?node-id=42-8',
    mood: '팝 & 키치',
    specText: `# 피그마 기획서: STREET POP x STUDIO D 럭키드로우
선택된 프레임: 이벤트_기획안_최종

## [섹션 1] 키비주얼 & 이벤트 개요
[제목] 매일 오전 11시! 100원 럭키드로우
[소제목] 한정판 콜라보 굿즈부터 시크릿 경품까지 매일 응모하세요
- 기간: 12월 23일 ~ 12월 31일 (9일간 매일 오픈)
- 배지: 100% 당첨 / 매일 1회 무료 응모
- CTA: 오늘의 드로우 응모하기

## [섹션 2] 참여 방법 3 STEP
[제목] 3초 만에 끝나는 응모 방법
- STEP 01: 앱 로그인 후 이벤트 페이지 접속
- STEP 02: 원하는 한정판 아이템 선택 후 응모 버튼 클릭
- STEP 03: 매일 오후 5시 푸시 알림으로 당첨 결과 확인

## [섹션 3] 릴레이 드로우 라인업
[제목] 이번 주 한정판 경품 라인업
- DAY 1 (12/23): 콜라보 리미티드 스니커즈 | 정상가 249,000원 -> 100원 (10명)
- DAY 2 (12/24): 노이즈캔슬링 무선 헤드폰 | 정상가 429,000원 -> 100원 (5명)
- DAY 3 (12/25): 크리스마스 시크릿 럭키박스 | 30만원 상당 -> 100원 (30명)
- DAY 4 (12/26): 미니멀 캐리어 20인치 | 정상가 189,000원 -> 100원 (15명)

## [섹션 4] 친구 초대 보너스
[제목] 친구 초대하면 응모권 +1장 더!
- 카카오톡으로 링크 공유하고 친구가 가입하면 무제한 추가 응모권 지급
- CTA: 친구에게 공유하고 응모권 받기

## [섹션 5] 꼭 확인하세요
[안내/캡션] 제세공과금(22%)은 5만원 초과 경품 당첨 시 본인 부담입니다.
[안내/캡션] 부정한 방법으로 참여 시 당첨이 취소될 수 있습니다.`,
  },
  {
    id: 'vip-midnight',
    title: '블랙 VIP 프라이빗 아울렛',
    badge: '자유형 기획서',
    figmaUrl: 'https://www.figma.com/design/SAMPLE003/Black-VIP-Outlet?node-id=8-120',
    mood: '럭셔리 다크',
    specText: `# 피그마 기획서: BLACK VIP PRIVATE ARCHIVE
선택된 프레임: VIP_시크릿세일_기획

## [섹션 1] 프라이빗 인비테이션
[제목] BLACK VIP PRIVATE ARCHIVE
[소제목] 오직 선정된 VIP 회원에게만 공개되는 단 48시간의 시크릿 아카이브
- 오픈 일정: 12.26(토) 00:00 ~ 12.27(일) 23:59
- 혜택 요약: 전 품목 최대 75% + VIP 추가 10% 시크릿 코드
- CTA: 시크릿 코드 복사하기 (CODE: VIP2026)

## [섹션 2] VIP 전용 시크릿 혜택
[제목] 오직 이 페이지에서만 열리는 3가지 특권
- 혜택 01: VIP 전용 10% 중복 할인 코드 (최대 10만원 할인)
- 혜택 02: 전 상품 무료 프리미엄 기프트 패키징 & 당일 출고
- 혜택 03: 결제 금액 7% VIP 포인트 즉시 페이백

## [섹션 3] 시그니처 아카이브 피스
[제목] CURATED ARCHIVE SELECTION
- 상품1: 캐시미어 100% 더블 롱 코트 | 890,000원 -> 356,000원 (60% OFF) | 한정 20점
- 상품2: 이탈리안 카프스킨 토트백 | 640,000원 -> 288,000원 (55% OFF) | VIP 단독
- 상품3: 메리노 울 터틀넥 니트 | 240,000원 -> 96,000원 (60% OFF) | 베스트
- 상품4: 실크 블렌드 스카프 기프트셋 | 180,000원 -> 72,000원 (60% OFF) | 기프트 패키지

## [섹션 4] 유의사항
[안내/캡션] 본 행사는 초대 링크를 받은 VIP 등급 회원에게만 적용됩니다.
[안내/캡션] 아카이브 상품 특성상 재고 소진 시 재입고되지 않습니다.`,
  },
];

const THEMES = {
  'TDS 기본 가이드': {
    name: 'TDS 기본 가이드',
    bg: '#FFFFFF',
    altBg: '#F4F6FA',
    surface: '#FFFFFF',
    heroBg: 'linear-gradient(145deg, #0F005B 0%, #3617CE 58%, #5B3DF5 100%)',
    heroText: '#FFFFFF',
    accent: '#3617CE',
    accentSoft: '#EFF6FF',
    text: '#111111',
    muted: '#5E5E5E',
    border: '#E1E5EE',
    badgeBg: '#FF404E',
    badgeText: '#FFFFFF',
    palette: ['#3617CE', '#FF404E', '#7F6BE1', '#EFF6FF', '#0F005B'],
    rationale: 'T 다이렉트샵(TDS V2.0) 공식 컬러(TB #3617CE · TR #FF404E)와 Pretendard(-2% 자간), 1180/60px(실콘텐츠 1060px) 및 꼭 확인하세요! 유의사항 가이드를 기본으로 구성했습니다.',
  },
  '트렌디 에디토리얼': {
    name: '트렌디 에디토리얼',
    bg: '#F8F6F2',
    altBg: '#F0ECE4',
    surface: '#FFFFFF',
    heroBg: 'linear-gradient(155deg, #1E1B18 0%, #3A2E28 52%, #6B4F43 100%)',
    heroText: '#FAF7F2',
    accent: '#C85A32',
    accentSoft: '#FBECE6',
    text: '#1C1917',
    muted: '#6B6560',
    border: '#E7E2DA',
    badgeBg: '#E7D4C0',
    badgeText: '#2A1F1A',
    palette: ['#1E1B18', '#C85A32', '#E7D4C0', '#F8F6F2', '#FFFFFF'],
    rationale: '에디토리얼 톤의 웜 아이보리 바탕과 에스프레소 히어로, 테라코타 포인트로 세련된 시즌 기획전 무드를 연출했습니다.',
  },
  '팝 & 키치': {
    name: '팝 & 키치',
    bg: '#FFFDF5',
    surface: '#FFFFFF',
    heroBg: 'linear-gradient(145deg, #5B2EFF 0%, #9D2EFF 52%, #FF2E93 100%)',
    heroText: '#FFFFFF',
    accent: '#FF2E93',
    accentSoft: '#FFE8F3',
    text: '#151226',
    muted: '#5D5875',
    border: '#151226',
    badgeBg: '#D8FF3E',
    badgeText: '#151226',
    palette: ['#5B2EFF', '#FF2E93', '#D8FF3E', '#FFFDF5', '#151226'],
    rationale: '고채도 퍼플-마젠타 그라데이션과 라임 배지, 또렷한 네오 브루탈리스트 보더로 참여형 이벤트의 에너지를 극대화했습니다.',
  },
  '럭셔리 다크': {
    name: '럭셔리 다크',
    bg: '#0E0F12',
    surface: '#17191F',
    heroBg: 'linear-gradient(160deg, #090A0D 0%, #1B1D26 55%, #2B2418 100%)',
    heroText: '#F5EFE6',
    accent: '#D4AF6A',
    accentSoft: '#262118',
    text: '#F3F1ED',
    muted: '#9D9990',
    border: '#2A2D36',
    badgeBg: '#D4AF6A',
    badgeText: '#11100E',
    palette: ['#0E0F12', '#17191F', '#D4AF6A', '#F5EFE6', '#2A2D36'],
    rationale: '딥 옵시디언 다크 캔버스 위에 샴페인 골드 포인트와 여유로운 자간을 적용해 프라이빗 VIP 무드를 완성했습니다.',
  },
  '클린 미니멀': {
    name: '클린 미니멀',
    bg: '#F4F7FA',
    surface: '#FFFFFF',
    heroBg: 'linear-gradient(145deg, #0F172A 0%, #1E3A5F 60%, #2563EB 100%)',
    heroText: '#FFFFFF',
    accent: '#2563EB',
    accentSoft: '#DBEAFE',
    text: '#0F172A',
    muted: '#64748B',
    border: '#E2E8F0',
    badgeBg: '#38BDF8',
    badgeText: '#082F49',
    palette: ['#0F172A', '#2563EB', '#38BDF8', '#F4F7FA', '#FFFFFF'],
    rationale: '명확한 정보 계층과 코발트 블루 포인트로 혜택과 상품 가격 정보를 가장 빠르게 스캔할 수 있게 설계했습니다.',
  },
  '페스티벌/세일': {
    name: '페스티벌/세일',
    bg: '#FFF6F4',
    surface: '#FFFFFF',
    heroBg: 'linear-gradient(150deg, #D91E36 0%, #FF4D2E 60%, #FF8C1A 100%)',
    heroText: '#FFFFFF',
    accent: '#E11D2E',
    accentSoft: '#FFE4E6',
    text: '#1F1315',
    muted: '#6E5A5D',
    border: '#F5D0D4',
    badgeBg: '#FFE600',
    badgeText: '#1F1315',
    palette: ['#D91E36', '#FF4D2E', '#FFE600', '#FFF6F4', '#FFFFFF'],
    rationale: '강렬한 레드-오렌지 그라데이션과 옐로우 뱃지로 할인율과 마감 긴박감을 강조하는 커머스 특가 스타일입니다.',
  },
};

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pickTheme(specText, requestedMood) {
  if (requestedMood && THEMES[requestedMood]) return THEMES[requestedMood];
  const lower = specText.toLowerCase();
  if (lower.includes('vip') || lower.includes('블랙') || lower.includes('프라이빗') || lower.includes('럭셔리') || lower.includes('시크릿')) {
    return THEMES['럭셔리 다크'];
  }
  if (lower.includes('드로우') || lower.includes('100원') || lower.includes('팝') || lower.includes('콜라보') || lower.includes('키치')) {
    return THEMES['팝 & 키치'];
  }
  if (lower.includes('특가') || lower.includes('타임딜') || lower.includes('세일') || lower.includes('페스타')) {
    return lower.includes('뷰티') || lower.includes('글로우') ? THEMES['트렌디 에디토리얼'] : THEMES['페스티벌/세일'];
  }
  return THEMES['클린 미니멀'];
}

function parseSpecSections(specText) {
  const lines = specText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const sections = [];
  let current = { title: '히어로', items: [] };
  for (const line of lines) {
    if (line.startsWith('# ') || line.startsWith('선택된 프레임:')) continue;
    if (line.startsWith('## ')) {
      if (current.items.length > 0) sections.push(current);
      current = { title: line.replace(/^##\s*/, '').replace(/^\[[^\]]+\]\s*/, ''), items: [] };
      continue;
    }
    current.items.push(line.replace(/^-\s*/, ''));
  }
  if (current.items.length > 0) sections.push(current);
  return sections.length ? sections : [{ title: '이벤트 안내', items: lines }];
}

function stripTag(line) {
  return line.replace(/^\[(제목|소제목|기획자 메모|안내\/캡션)\]\s*/, '').trim();
}

export function generateLocalClientPage({ specText, mood, canvasWidth = 1920, contentWidth = 1180, layoutMode = 'pc-full', priority = 'pc', customPrompt = '' }) {
  const theme = pickTheme(`${specText} ${customPrompt}`, mood);
  const sections = parseSpecSections(specText);
  const isPop = theme.name === '팝 & 키치';
  const isDark = theme.name === '럭셔리 다크';
  const isPcBoxed = layoutMode === 'pc-boxed';
  const innerW = 1180;

  const heroSec = sections[0] || { title: 'EVENT', items: [] };
  const heroHeading = stripTag(heroSec.items.find((l) => l.startsWith('[제목]')) || heroSec.items[0] || 'SPECIAL EVENT');
  const heroSub = stripTag(heroSec.items.find((l) => l.startsWith('[소제목]')) || heroSec.items[1] || '지금만 만날 수 있는 특별한 혜택을 확인하세요.');
  const heroMeta = heroSec.items
    .filter((l) => !l.startsWith('[제목]') && !l.startsWith('[소제목]') && !l.toLowerCase().includes('cta') && !l.startsWith('[기획자 메모]'))
    .map(stripTag);
  const ctaLine = heroSec.items.find((l) => l.toLowerCase().includes('cta'));
  const heroCta = ctaLine ? ctaLine.replace(/^.*?(?:cta|버튼)\s*[:：]\s*/i, '').trim() : '혜택 바로 받기';

  const bodySectionsHtml = sections
    .slice(1)
    .map((sec, idx) => {
      const secHeading = stripTag(sec.items.find((l) => l.startsWith('[제목]')) || sec.title);
      const cleanItems = sec.items.filter((l) => !l.startsWith('[제목]') && !l.startsWith('[기획자 메모]')).map(stripTag);
      const lowerTitle = (sec.title + ' ' + secHeading).toLowerCase();

      if (lowerTitle.includes('유의') || lowerTitle.includes('확인') || lowerTitle.includes('안내')) {
        return `<section class="ev-section ev-notice" data-section="notice-${idx}"><div class="ev-inner"><div class="ev-notice-box"><h3 class="ev-notice-title">${escapeHtml(secHeading)}</h3><ul class="ev-notice-list">${cleanItems.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}</ul></div></div></section>`;
      }
      if (lowerTitle.includes('쿠폰') || lowerTitle.includes('혜택') || lowerTitle.includes('특권')) {
        return `<section class="ev-section" data-section="coupon-${idx}"><div class="ev-inner"><div class="ev-sec-head"><span class="ev-eyebrow">BENEFIT 0${idx + 1}</span><h2 class="ev-sec-title">${escapeHtml(secHeading)}</h2></div><div class="ev-coupon-grid">${cleanItems
          .map((item, cIdx) => {
            const parts = item.split(/[:：]/);
            const label = parts.length > 1 ? parts[0].trim() : `BENEFIT 0${cIdx + 1}`;
            const desc = parts.length > 1 ? parts.slice(1).join(':').trim() : item;
            const m = desc.match(/(\d+[%％]|\d{1,3}(?:,\d{3})+원|무료배송|100%)/);
            return `<div class="ev-coupon-card"><div class="ev-coupon-left"><span class="ev-coupon-tag">${escapeHtml(label)}</span><div class="ev-coupon-value">${escapeHtml(m ? m[1] : `SPECIAL ${cIdx + 1}`)}</div><p class="ev-coupon-desc">${escapeHtml(desc)}</p></div><div class="ev-coupon-right"><span class="ev-coupon-btn">다운받기</span></div></div>`;
          })
          .join('')}</div></div></section>`;
      }
      if (lowerTitle.includes('상품') || lowerTitle.includes('베스트') || lowerTitle.includes('라인업') || lowerTitle.includes('아카이브') || lowerTitle.includes('특가') || cleanItems.some((it) => it.includes('|'))) {
        return `<section class="ev-section ev-section-alt" data-section="products-${idx}"><div class="ev-inner"><div class="ev-sec-head"><span class="ev-eyebrow">CURATION 0${idx + 1}</span><h2 class="ev-sec-title">${escapeHtml(secHeading)}</h2></div><div class="ev-product-grid">${cleanItems
          .map((item, pIdx) => {
            const segs = item.split('|').map((s) => s.trim());
            const rawName = (segs[0] || item).replace(/^(상품\d+|DAY\s*\d+[^:]*)\s*[:：]\s*/i, '').trim();
            const dayTag = (segs[0] || '').match(/^(DAY\s*\d+(?:\s*\([^)]+\))?)/i);
            const priceSeg = segs[1] || '';
            const badgeText = segs[2] || (dayTag ? dayTag[1] : `PICK 0${pIdx + 1}`);
            const arrow = priceSeg.split(/->|→/).map((s) => s.trim());
            return `<article class="ev-product-card"><div class="ev-product-thumb"><span class="ev-product-badge">${escapeHtml(badgeText)}</span><div class="ev-thumb-label">IMAGE SLOT 0${pIdx + 1}</div></div><div class="ev-product-body"><h3 class="ev-product-name">${escapeHtml(rawName)}</h3>${arrow.length > 1 ? `<div class="ev-price-orig">${escapeHtml(arrow[0])}</div><div class="ev-price-sale">${escapeHtml(arrow[1])}</div>` : priceSeg ? `<div class="ev-price-sale">${escapeHtml(priceSeg)}</div>` : ''}</div></article>`;
          })
          .join('')}</div></div></section>`;
      }
      const secCta = cleanItems.find((l) => l.toLowerCase().startsWith('cta'));
      const normalItems = cleanItems.filter((l) => !l.toLowerCase().startsWith('cta'));
      return `<section class="ev-section" data-section="info-${idx}"><div class="ev-inner"><div class="ev-sec-head"><span class="ev-eyebrow">EVENT 0${idx + 1}</span><h2 class="ev-sec-title">${escapeHtml(secHeading)}</h2></div><div class="ev-step-list">${normalItems
        .map((item, sIdx) => {
          const parts = item.split(/[:：]/);
          const title = parts.length > 1 ? parts[0].trim() : `POINT 0${sIdx + 1}`;
          const body = parts.length > 1 ? parts.slice(1).join(':').trim() : item;
          return `<div class="ev-step-card"><div class="ev-step-num">0${sIdx + 1}</div><div class="ev-step-content"><div class="ev-step-title">${escapeHtml(title)}</div><p class="ev-step-desc">${escapeHtml(body)}</p></div></div>`;
        })
        .join('')}</div>${secCta ? `<div class="ev-inline-cta-wrap"><a class="ev-cta-btn" href="#event-action">${escapeHtml(secCta.replace(/^cta\s*[:：]\s*/i, ''))}</a></div>` : ''}</div></section>`;
    })
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(heroHeading)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", -apple-system, sans-serif; background: ${theme.bg}; color: ${theme.text}; line-height: 1.45; letter-spacing: -0.02em; -webkit-font-smoothing: antialiased; }
    .ev-page { width: 100%; max-width: 1920px; margin: 0 auto; background: ${theme.bg}; overflow: hidden; }
    .ev-boxed-wrap { width: ${isPcBoxed ? `${innerW}px` : '100%'}; max-width: 100%; margin: 0 auto; overflow: hidden; }
    .ev-inner { width: ${isPcBoxed ? '100%' : `${innerW}px`}; max-width: 100%; margin: 0 auto; padding: 0 60px; }
    .ev-hero { width: 100%; background: ${theme.heroBg}; color: ${theme.heroText}; padding: 104px 0 96px; text-align: center; }
    .ev-hero-badge { display: inline-block; background: ${theme.badgeBg}; color: ${theme.badgeText}; font-size: 15px; font-weight: 800; letter-spacing: 0.06em; padding: 9px 22px; border-radius: 999px; margin-bottom: 26px; ${isPop ? 'border: 2px solid #151226;' : ''} }
    .ev-hero-title { font-size: 64px; font-weight: 900; line-height: 1.15; letter-spacing: -0.03em; margin-bottom: 20px; word-break: keep-all; }
    .ev-hero-sub { font-size: 22px; opacity: 0.88; max-width: 760px; margin: 0 auto 28px; word-break: keep-all; }
    .ev-hero-meta { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-bottom: 36px; }
    .ev-hero-pill { background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.24); color: ${theme.heroText}; font-size: 15px; font-weight: 600; padding: 8px 18px; border-radius: 999px; }
    .ev-cta-btn { display: inline-block; background: ${theme.accent}; color: ${isDark ? '#11100E' : '#FFFFFF'}; font-size: 20px; font-weight: 800; padding: 18px 44px; border-radius: ${isPop ? '16px' : '999px'}; text-decoration: none; ${isPop ? 'border: 2px solid #151226; box-shadow: 5px 5px 0 #151226;' : 'box-shadow: 0 12px 28px rgba(0,0,0,0.18);'} }
    .ev-section { width: 100%; padding: 80px 0; background: ${theme.bg}; }
    .ev-section-alt { background: ${theme.altBg || (isDark ? '#13151B' : '#F2EFE9')}; }
    .ev-sec-head { text-align: center; margin-bottom: 42px; }
    .ev-eyebrow { display: inline-block; font-size: 13px; font-weight: 800; letter-spacing: 0.14em; color: ${theme.accent}; background: ${theme.accentSoft}; padding: 6px 14px; border-radius: 999px; margin-bottom: 12px; }
    .ev-sec-title { font-size: 38px; font-weight: 800; letter-spacing: -0.02em; word-break: keep-all; }
    .ev-coupon-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
    .ev-coupon-card { display: flex; align-items: stretch; background: ${theme.surface}; border: ${isPop ? '2px' : '1px'} solid ${theme.border}; border-radius: 20px; overflow: hidden; ${isPop ? 'box-shadow: 5px 5px 0 #151226;' : 'box-shadow: 0 8px 24px rgba(15,23,42,0.06);'} }
    .ev-coupon-left { flex: 1; padding: 24px; }
    .ev-coupon-tag { display: inline-block; font-size: 12px; font-weight: 700; color: ${theme.accent}; margin-bottom: 8px; }
    .ev-coupon-value { font-size: 30px; font-weight: 900; color: ${theme.text}; margin-bottom: 8px; }
    .ev-coupon-desc { font-size: 14px; color: ${theme.muted}; word-break: keep-all; }
    .ev-coupon-right { width: 94px; background: ${theme.accentSoft}; border-left: 2px dashed ${theme.border}; display: flex; align-items: center; justify-content: center; padding: 14px; }
    .ev-coupon-btn { font-size: 13px; font-weight: 800; color: ${theme.accent}; }
    .ev-product-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 22px; }
    .ev-product-card { background: ${theme.surface}; border: ${isPop ? '2px' : '1px'} solid ${theme.border}; border-radius: 20px; overflow: hidden; ${isPop ? 'box-shadow: 5px 5px 0 #151226;' : 'box-shadow: 0 8px 24px rgba(15,23,42,0.05);'} }
    .ev-product-thumb { height: 250px; background: ${isDark ? 'linear-gradient(135deg, #232630 0%, #171920 100%)' : 'linear-gradient(135deg, #F1EFEA 0%, #E3DFD7 100%)'}; padding: 16px; display: flex; flex-direction: column; justify-content: space-between; }
    .ev-product-badge { align-self: flex-start; background: ${theme.accent}; color: ${isDark ? '#11100E' : '#FFFFFF'}; font-size: 12px; font-weight: 800; padding: 5px 12px; border-radius: 999px; }
    .ev-thumb-label { font-size: 13px; font-weight: 700; letter-spacing: 0.08em; color: ${theme.muted}; text-align: center; margin-bottom: 68px; }
    .ev-product-body { padding: 20px; }
    .ev-product-name { font-size: 17px; font-weight: 700; margin-bottom: 10px; word-break: keep-all; line-height: 1.38; }
    .ev-price-orig { font-size: 13px; color: ${theme.muted}; text-decoration: line-through; margin-bottom: 4px; }
    .ev-price-sale { font-size: 18px; font-weight: 900; color: ${theme.accent}; }
    .ev-step-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
    .ev-step-card { display: flex; align-items: flex-start; gap: 16px; background: ${theme.surface}; border: ${isPop ? '2px' : '1px'} solid ${theme.border}; border-radius: 18px; padding: 24px; }
    .ev-step-num { width: 40px; height: 40px; border-radius: 12px; background: ${theme.accent}; color: ${isDark ? '#11100E' : '#FFFFFF'}; font-size: 16px; font-weight: 900; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .ev-step-title { font-size: 17px; font-weight: 800; margin-bottom: 6px; }
    .ev-step-desc { font-size: 14px; color: ${theme.muted}; word-break: keep-all; }
    .ev-inline-cta-wrap { text-align: center; margin-top: 32px; }
    .ev-notice { padding: 80px 0; background: ${theme.bg}; }
    .ev-notice-box { background: ${isDark ? '#14161B' : '#FFFFFF'}; border: 1px solid ${isDark ? '#2A2D36' : '#CCCCCC'}; border-radius: 4px; padding: 52px 44px; }
    .ev-notice-title { font-size: 28px; font-weight: 800; padding-bottom: 20px; margin-bottom: 24px; border-bottom: 2px solid ${isDark ? '#F3F1ED' : '#000000'}; letter-spacing: -0.03em; }
    .ev-notice-list { list-style: none; display: flex; flex-direction: column; gap: 12px; }
    .ev-notice-list li { font-size: 16px; color: ${isDark ? '#A8A59E' : '#5E5E5E'}; padding-left: 16px; position: relative; word-break: keep-all; line-height: 1.5; }
    .ev-notice-list li::before { content: "-"; position: absolute; left: 0; }
    @media (max-width: 768px) {
      .ev-page { max-width: 720px; }
      .ev-boxed-wrap { width: 100% !important; }
      .ev-inner { width: 100% !important; padding: 0 40px; }
      .ev-hero { padding: 80px 0 74px; }
      .ev-hero-badge { font-size: 18px; padding: 10px 24px; margin-bottom: 28px; }
      .ev-hero-title { font-size: 50px; }
      .ev-hero-sub { font-size: 24px; max-width: 600px; }
      .ev-hero-pill { font-size: 18px; padding: 10px 20px; }
      .ev-cta-btn { font-size: 24px; padding: 22px 48px; }
      .ev-section { padding: 72px 0; }
      .ev-sec-head { margin-bottom: 38px; }
      .ev-eyebrow { font-size: 16px; padding: 8px 18px; }
      .ev-sec-title { font-size: 36px; }
      .ev-coupon-grid { grid-template-columns: 1fr; gap: 18px; }
      .ev-coupon-left { padding: 28px; }
      .ev-coupon-tag { font-size: 16px; }
      .ev-coupon-value { font-size: 38px; }
      .ev-coupon-desc { font-size: 19px; }
      .ev-coupon-right { width: 132px; }
      .ev-coupon-btn { font-size: 18px; }
      .ev-product-grid { grid-template-columns: repeat(2, 1fr); gap: 20px; }
      .ev-product-thumb { height: 240px; }
      .ev-product-badge { font-size: 16px; padding: 6px 14px; }
      .ev-thumb-label { font-size: 16px; }
      .ev-product-body { padding: 22px; }
      .ev-product-name { font-size: 22px; }
      .ev-price-orig { font-size: 17px; }
      .ev-price-sale { font-size: 23px; }
      .ev-step-list { grid-template-columns: 1fr; gap: 16px; }
      .ev-step-card { padding: 26px; }
      .ev-step-num { width: 48px; height: 48px; font-size: 20px; }
      .ev-step-title { font-size: 22px; }
      .ev-step-desc { font-size: 19px; }
      .ev-notice { padding: 72px 0; }
      .ev-notice-box { padding: 44px 32px; }
      .ev-notice-title { font-size: 30px; }
      .ev-notice-list li { font-size: 20px; }
    }
  </style>
</head>
<body>
  <main class="ev-page">
    <div class="ev-boxed-wrap">
    <header class="ev-hero" data-section="hero">
      <div class="ev-inner">
        <div class="ev-hero-badge">${escapeHtml(theme.name.toUpperCase())} · SPECIAL PROMOTION</div>
        <h1 class="ev-hero-title">${escapeHtml(heroHeading)}</h1>
        <p class="ev-hero-sub">${escapeHtml(heroSub)}</p>
        ${heroMeta.length ? `<div class="ev-hero-meta">${heroMeta.slice(0, 3).map((m) => `<span class="ev-hero-pill">${escapeHtml(m)}</span>`).join('')}</div>` : ''}
        <a class="ev-cta-btn" href="#event-cta">${escapeHtml(heroCta)}</a>
      </div>
    </header>
${bodySectionsHtml}
    </div>
  </main>
</body>
</html>`;

  return {
    concept: {
      title: `${theme.name} 컨셉 제안`,
      mood: theme.name,
      rationale: theme.rationale + (customPrompt ? ` (요청 반영: ${customPrompt})` : ''),
      palette: theme.palette,
    },
    html,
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

  return {
    fileName: data.name || 'Untitled Figma',
    frameName: target.name || 'Frame',
    sectionCount: secCount,
    previewImageUrl: null,
    specText: lines.join('\n').trim(),
  };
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

export async function callAiClientDirect({ provider, apiKey, model, specText, mood, customPrompt, canvasWidth = 1920, contentWidth = 1180, layoutMode = 'pc-full', priority = 'pc', currentHtml, instruction }) {
  if (provider === 'local' || !apiKey) {
    return generateLocalClientPage({ specText, mood, canvasWidth, contentWidth, layoutMode, priority, customPrompt: instruction || customPrompt });
  }

  const isPcBoxed = layoutMode === 'pc-boxed';
  const pcSpec = isPcBoxed
    ? `PC(기본): .ev-page max-width: 1920px(외부 배경색), .ev-boxed-wrap { width: 1180px; margin: 0 auto; }, .ev-inner { padding: 0 60px; }(실콘텐츠 1060px)`
    : `PC(기본): .ev-page max-width: 1920px(외부 배경색), 섹션마다 배경 구분해 1920px 풀폭, .ev-inner { width: 1180px; max-width: 100%; margin: 0 auto; padding: 0 60px; }(실콘텐츠 1060px, 상하 80px)`;
  const layoutSpec = `단일 반응형(우선순위: ${priority === 'mo' ? 'MO 720 우선' : 'PC 1920 우선'}). ${pcSpec}. 그리고 반드시 @media (max-width: 768px) 로 동일한 요소가 MO 720(.ev-page max-width:720px, .ev-boxed-wrap width:100%, .ev-inner width:100% padding:0 40px, 쿠폰/스텝 1열, 상품 2열, 큰 모바일 폰트)으로 자동 변환되게 작성`;

  const systemPrompt = `당신은 한국 최고 수준의 이벤트 기획전(T 다이렉트샵 TDS 등) 아트디렉터 겸 퍼블리셔입니다.
반드시 순수 JSON 객체만 반환하세요:
{"concept":{"title":"컨셉명","mood":"무드","rationale":"설명 2문장","palette":["#HEX1","#HEX2","#HEX3","#HEX4"]},"html":"<!DOCTYPE html>...</html>"}
[TDS V2.0 기본 참고 가이드 (컨셉에 따라 컬러/무드는 자유 변주)]
- 서체: Pretendard (Bold/Medium/Regular 위주), 기본 letter-spacing: -0.02em, 명도 대비 4.6 이상 준수
- 참고 브랜드 컬러: TB #3617CE, TR #FF404E, P60 #7F6BE1, Link #007EFF, Soft #EFF6FF (기획서 컨셉에 맞춰 자유롭게 새 컬러 제안 가능)
- 참고: 상단 GNB·기획전명, 하단 "꼭 확인하세요!" 유의사항, Footer는 TDS 공식 컴포넌트로 자동 결합되므로 KV·혜택·쿠폰·상품 등 핵심 기획전 본문 디자인에 집중하세요.
- 규칙: 외부 이미지 URL 금지(CSS 그라데이션·배지·이미지 슬롯 사용), ${layoutSpec}, data-section 속성 부여, word-break: keep-all 적용.`;

  const userPrompt = currentHtml
    ? `[수정 요청]: ${instruction}\n[${layoutSpec}]\n\n[기존 HTML]:\n${currentHtml}`
    : `[레이아웃 규격]: ${layoutSpec}\n[무드]: ${mood}\n[추가 요청]: ${customPrompt || '없음'}\n\n[기획서]\n${specText}`;

  let text = '';
  if (provider === 'gemini') {
    const m = model || 'gemini-2.5-flash';
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.85, responseMimeType: 'application/json' },
        }),
      }
    );
    if (!res.ok) throw new Error(`Gemini API 오류 (${res.status})`);
    const d = await res.json();
    text = d.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  } else if (provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: model || 'gpt-4.1',
        temperature: 0.85,
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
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
        max_tokens: 8192,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic API 오류 (${res.status})`);
    const d = await res.json();
    text = d.content?.map((c) => c.text || '').join('') || '';
  }

  const parsed = extractJson(text);
  return { ...parsed, engine: provider };
}
