/**
 * T 다이렉트샵 실제 운영 화면(shop.tworld.co.kr & m.shop.tworld.co.kr, 기획전 시안 플러그인 기준)
 * 공식 GNB(3단+드롭다운) / EventTitle(공유하기) / 꼭 확인하세요! 아코디언 / 이전·다음 기획전 썸네일 /
 * 2026 실제 Footer / 하단 스티키 CTA 배너(버튼 나눔형·문구+버튼형·색 버튼형) / 우측 플로팅(맞춤 혜택·상담하기)
 *
 * - 외부 이미지 URL 없이 순수 HTML/CSS + 인라인 SVG로 구성
 * - 모든 수치 정수 px 고정 → 라이브 미리보기 · Figma Cmd+V(SVG) · 오토레이아웃 플러그인 100% 호환
 */

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function extractEventTitleFromSpec(specText = '', fallback = 'T 다이렉트샵 기획전') {
  const lines = String(specText)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const h1 = lines.find((l) => l.startsWith('# '));
  if (h1) {
    return h1.replace(/^#\s*/, '').replace(/^피그마 기획서:\s*/, '').trim() || fallback;
  }
  const titleTag = lines.find((l) => l.startsWith('[제목]'));
  if (titleTag) {
    return titleTag.replace(/^\[제목\]\s*/, '').trim() || fallback;
  }
  return fallback;
}

export function extractStickyCtasFromSpec(specText = '', eventTitle = '') {
  const lines = String(specText)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const found = [];
  for (const line of lines) {
    const m =
      line.match(/^\[(?:CTA|버튼|스티키)\]\s*(.+)$/i) ||
      line.match(/(?:버튼|CTA|하단\s*고정\s*배너)\s*[:|]\s*(.+)$/i);
    if (m) {
      const parts = m[1]
        .split(/[|/]/)
        .map((p) => p.replace(/\(링크[^)]*\)/gi, '').trim())
        .filter((p) => p.length >= 2 && p.length <= 18 && !/^https?:/i.test(p) && !/tbd|추후/i.test(p));
      for (const p of parts) {
        if (!found.includes(p)) found.push(p);
      }
    }
    if (found.length >= 3) break;
  }

  return {
    title: (eventTitle || 'T 다이렉트샵 기획전').slice(0, 22),
    primary: found[0] || '구매하기',
    secondary: found[1] || '챗봇 상담하기',
    tertiary: found[2] || '채팅 상담',
  };
}

export function extractNoticeGroupsFromSpec(specText = '') {
  const lines = String(specText)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const groups = [];
  let currentGroup = null;
  let inNoticeSection = false;

  for (const line of lines) {
    if (line.startsWith('## ')) {
      const heading = line.replace(/^##\s*/, '');
      inNoticeSection = /(유의\s*사항|꼭\s*확인|주의\s*사항|notice)/i.test(heading);
      if (inNoticeSection) {
        currentGroup = {
          title: heading.replace(/^\[[^\]]+\]\s*/, '').trim() || '프로모션 유의 사항',
          items: [],
        };
        groups.push(currentGroup);
      }
      continue;
    }
    if (inNoticeSection) {
      if (line.startsWith('### ') || line.startsWith('[소제목]')) {
        const sub = line.replace(/^(###\s*|\[소제목\]\s*)/, '').trim();
        if (sub) {
          currentGroup = { title: sub, items: [] };
          groups.push(currentGroup);
          continue;
        }
      }
      const cleaned = line
        .replace(/^\[(제목|소제목|기획자 메모|안내\/캡션)\]\s*/, '')
        .replace(/^[-•*ㆍ]\s*/, '')
        .trim();
      if (cleaned && !cleaned.startsWith('#') && !/^(tbd|icon|img|\d+)$/i.test(cleaned)) {
        if (!currentGroup) {
          currentGroup = { title: '이벤트 참여 및 혜택 유의 사항', items: [] };
          groups.push(currentGroup);
        }
        currentGroup.items.push(cleaned);
      }
    }
  }

  const validGroups = groups.filter((g) => g.items.length > 0);
  if (validGroups.length > 0) {
    if (validGroups.length === 1) {
      validGroups.push({
        title: '공통 프로모션 및 고객센터 안내',
        items: [
          '온라인으로 직접 주문하신 경우에만 프로모션 혜택이 제공됩니다.',
          '비정상적이거나 불법적인 방법으로 프로모션에 참여하신 경우 혜택 제공 대상에서 제외될 수 있습니다.',
          '이 프로모션은 SK텔레콤 및 제휴사 사정에 따라 일찍 종료될 수 있습니다.',
          '문의: T 다이렉트샵 고객센터 1599-0111(유료), SK텔레콤 휴대폰 1525(무료) · 평일 09:00~20:00, 토요일 10:00~20:00',
        ],
      });
    }
    return validGroups;
  }

  return [
    {
      title: '프로모션 참여 및 혜택 유의 사항',
      items: [
        '이 이벤트는 T 다이렉트샵 공식 온라인 몰을 통해 직접 주문·참여하신 고객님에 한해 혜택이 제공됩니다.',
        '프로모션 대상 조건 충족 후 혜택 지급 시점까지 회선·요금제를 유지하셔야 정상 지급됩니다.',
        '비정상적이거나 불법적인 방법으로 참여하신 경우 혜택 제공 대상에서 제외될 수 있습니다.',
        '이 프로모션은 SK텔레콤 및 제휴사 사정에 따라 사전 고지 없이 변경 또는 조기 종료될 수 있습니다.',
      ],
    },
    {
      title: '개통 및 경품 지급 안내',
      items: [
        '개통에 필요한 정보 확인 및 주요 사항 안내가 필요한 경우 주문서에 입력하신 번호로 연락드립니다.',
        '쿠폰 및 사은품은 한정 수량으로 소진 시 자동 종료되며 현금 및 기타 포인트로 변경·환불하실 수 없습니다.',
        '문의: T 다이렉트샵 고객센터 1599-0111(유료), SK텔레콤 휴대폰 1525(무료) · 평일 09:00~20:00, 토요일 10:00~20:00',
      ],
    },
  ];
}

const PC_LNB_MENUS = [
  ['휴대폰', ['5G 휴대폰', '휴대폰', '키즈폰', '5G 태블릿/노트북', '태블릿/노트북', '스마트워치', '휴대용 와이파이']],
  ['인터넷/B tv', ['인터넷/B tv 홈', '인터넷', 'B tv', '결합상품', '사은품']],
  ['USIM/eSIM', ['SIM 단독 개통', '혜택 모아 보기']],
  ['갤럭시 브랜드관', null],
  ['Apple 브랜드관', null],
  ['액세서리', ['액세서리 홈', '삼성정품 액세서리', '애플존', '메타존', '케이스티파이', '케이스', '필름', '배터리/케이블']],
  ['휴대폰 지원금', null],
  ['기획전', null],
];

export function buildTdsShellCss(isMobile) {
  if (isMobile) {
    return `
/* === Live m.shop.tworld.co.kr Exhibition MO Shell (720px = 360px x2 Retina) === */
.tds-mo-gnb { width: 100%; max-width: 720px; margin: 0 auto; background: #FFFFFF; border-bottom: 1px solid #EFEFEF; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; color: #000000; }
.tds-mo-subbar { height: 104px; padding: 0 32px; display: flex; align-items: center; justify-content: space-between; }
.tds-mo-subbar-left { display: flex; align-items: center; gap: 24px; }
.tds-mo-icon-btn { width: 44px; height: 44px; display: inline-flex; align-items: center; justify-content: center; color: #000000; }
.tds-mo-subbar-title { font-size: 36px; line-height: 36px; font-weight: 400; color: #000000; letter-spacing: -1px; }

/* === Official TDS Event_Bn (MO 720x480 — Figma 2820:8737 / 2823:6641 실측 1:1) === */
.tds-event-bn-wrap { width: 100%; max-width: 720px; margin: 0 auto 20px; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
.tds-event-bn { position: relative; width: 720px; height: 480px; padding: 60px 40px; overflow: hidden; display: flex; align-items: flex-start; box-sizing: border-box; background: #EFF6FF; }
.tds-evbn-text { position: relative; z-index: 2; width: 407px; height: 360px; display: flex; flex-direction: column; align-items: flex-start; justify-content: space-between; flex-shrink: 0; }
.tds-evbn-info { display: flex; flex-direction: column; gap: 16px; width: 100%; }
.tds-evbn-sub { font-size: 24px; line-height: 1.35; font-weight: 500; color: #000000; letter-spacing: -0.02em; }
.tds-evbn-title { font-size: 48px; line-height: 1.3; font-weight: 700; color: #000000; letter-spacing: -0.02em; word-break: keep-all; }
.tds-evbn-t1 { display: block; }
.tds-evbn-t2 { display: block; color: #305EBF; }
.tds-evbn-notice { font-size: 18px; line-height: 1.4; font-weight: 500; color: rgba(0, 0, 0, 0.6); letter-spacing: -0.02em; word-break: keep-all; }
.tds-evbn-btn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; border: 1.5px solid #000000; border-radius: 1000px; padding: 12px 24px 12px 28px; font-size: 24px; line-height: 1.4; font-weight: 500; letter-spacing: -0.03em; color: #000000; background: transparent; text-decoration: none; cursor: pointer; }
.tds-evbn-img { position: absolute; right: 0; top: 0; width: 400px; height: 480px; z-index: 1; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.tds-evbn-img img { width: 100%; height: 100%; object-fit: cover; display: block; }

/* Live MO Notice (꼭 확인하세요! - m.shop.tworld.co.kr x2 실측) */
.tds-notice-section { width: 100%; max-width: 720px; margin: 0 auto; background: #FFFFFF; padding: 26px 40px 60px; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; letter-spacing: -1px; color: #000000; }
.tds-notice-card { background: #FFFFFF; }
.tds-notice-head { display: flex; align-items: center; gap: 18px; padding: 34px 0; border-bottom: 4px solid #000000; }
.tds-notice-head-title { font-size: 40px; line-height: 50px; font-weight: 400; color: #000000; }
.tds-arc-list { list-style: none; border-bottom: 4px solid #000000; }
.tds-arc-item { border-top: 2px solid #9E9E9E; }
.tds-arc-item:first-child { border-top: 0; }
.tds-arc-q { width: 100%; background: transparent; border: 0; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 40px; padding: 46px 12px 46px 16px; text-align: left; font-family: inherit; font-size: 32px; font-weight: 400; color: #000000; line-height: 38px; word-break: keep-all; }
.tds-arc-q-text { flex: 1; padding-left: 16px; text-indent: -16px; }
.tds-arc-chevron { flex-shrink: 0; margin-right: 12px; transition: transform 0.18s ease; }
.tds-arc-chevron path { stroke: #A0A0A0; }
.tds-arc-item.on .tds-arc-chevron { transform: rotate(180deg); }
.tds-arc-item.on .tds-arc-chevron path { stroke: #000000; }
.tds-arc-a { display: none; padding: 0 20px 44px; color: #5E5E5E; font-size: 28px; line-height: 38px; word-break: keep-all; }
.tds-arc-item.on .tds-arc-a { display: block; }
.tds-dlist { list-style: none; display: flex; flex-direction: column; gap: 14px; }
.tds-dlist li { position: relative; padding-left: 26px; }
.tds-dlist li::before { content: "-"; position: absolute; left: 4px; color: #5E5E5E; }

/* Live MO Exhibition Footer (이전/다음 + 기획전 전체보기 #efeefe 알약 버튼) */
.tds-mo-footer { width: 100%; max-width: 720px; margin: 0 auto; background: #FFFFFF; padding: 0 32px 100px; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; color: #000000; }
.tds-mo-related { list-style: none; margin: 0 0 20px; padding: 0; border-top: 1px solid #E1E1E1; border-bottom: 1px solid #E1E1E1; }
.tds-mo-related li { display: flex; align-items: center; gap: 24px; padding: 28px 0; border-top: 2px solid #E1E1E1; }
.tds-mo-related li:first-child { border-top: 0; }
.tds-mo-rel-cat { display: inline-flex; align-items: center; gap: 10px; font-size: 24px; font-weight: 500; color: #666666; flex-shrink: 0; width: 100px; }
.tds-mo-rel-tit { font-size: 28px; font-weight: 400; color: #000000; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
.tds-mo-list-btn-wrap { padding: 0 0 44px; }
.tds-mo-list-btn { display: flex; align-items: center; justify-content: center; width: 100%; height: 76px; border: 2px solid #EFEEFE; border-radius: 999px; background: #EFEEFE; color: #4130DF; font-size: 28px; font-weight: 600; }
.tds-mo-corp { padding: 32px 8px 0; border-top: 2px solid #EFEFEF; font-size: 20px; line-height: 32px; color: #888888; }
.tds-mo-copy { margin-top: 12px; font-size: 18px; color: #999999; }

/* Live MO Floating Buttons (상담 + Top 원형 96x96) & Sticky Bottom Bar (112px) */
.tds-sticky-dock-mo { position: sticky; bottom: 0; z-index: 25; width: 100%; max-width: 720px; margin: 0 auto; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
.tds-mo-float { position: absolute; right: 32px; bottom: 136px; display: flex; flex-direction: column; gap: 28px; z-index: 30; }
.tds-mo-float-btn { width: 96px; height: 96px; border-radius: 50%; background: #FFFFFF; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.28); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; border: 0; cursor: pointer; }
.tds-mo-float-label { font-size: 20px; line-height: 22px; font-weight: 700; color: #3617CE; }
.tds-mo-sticky { width: 100%; height: 112px; display: flex; align-items: center; justify-content: center; color: #FFFFFF; box-sizing: border-box; }
.tds-mo-sticky.is-split { background: linear-gradient(91deg, #2038D0 5%, #4B63FF 100%); }
.tds-mo-sticky.is-pill { background: linear-gradient(91deg, #0364FF 5%, #7E3DFF 100%); gap: 16px; padding: 14px 20px; }
.tds-mo-sticky.is-box { background: #18145E; gap: 16px; padding: 14px 20px; border-radius: 28px 28px 0 0; }
.tds-mo-sticky-btn { flex: 1; height: 100%; display: flex; align-items: center; justify-content: center; gap: 10px; color: #FFFFFF; font-size: 30px; font-weight: 600; text-align: center; border: 0; background: transparent; cursor: pointer; }
.tds-mo-sticky.is-split .tds-mo-sticky-btn + .tds-mo-sticky-btn { border-left: 2px solid rgba(255, 255, 255, 0.32); }
.tds-mo-sticky.is-pill .tds-mo-sticky-btn { border-radius: 60px; background: rgba(255, 255, 255, 0.22); font-size: 26px; padding: 0 16px; }
.tds-mo-sticky.is-box .tds-mo-sticky-btn { border-radius: 20px; font-size: 28px; }
`;
  }

  return `
/* === Live shop.tworld.co.kr Exhibition PC Shell (기획전 시안 플러그인 실측 1:1) === */
.tds-pc-gnb { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; color: #000000; position: relative; z-index: 20; }
.tds-pc-r1 { height: 60px; border-bottom: 1px solid #E1E1E1; background: #FFFFFF; }
.tds-pc-r2 { height: 74px; border-bottom: 1px solid #E1E1E1; background: #FFFFFF; }
.tds-pc-r3 { height: 52px; border-bottom: 1px solid #E1E1E1; background: #FFFFFF; }
.tds-pc-in { width: 1180px; max-width: 100%; height: 100%; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; position: relative; }

.tds-pc-logo { display: inline-flex; align-items: flex-start; width: 31px; height: 34px; position: relative; flex-shrink: 0; }
.tds-pc-fam { display: flex; align-items: center; gap: 20px; height: 60px; position: relative; }
.tds-pc-fam-link { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; font-weight: 800; color: #3617CE; letter-spacing: -0.4px; cursor: pointer; }
.tds-pc-fam-more { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 48px; cursor: pointer; }
.tds-pc-fam-dd { position: absolute; top: 44px; right: 0; width: 126px; background: #FFFFFF; border: 1px solid #3617CE; padding: 8px 0; z-index: 100; visibility: hidden; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08); }
.tds-pc-fam-more:hover .tds-pc-fam-dd { visibility: visible; }
.tds-pc-fam-dd-item { display: block; padding: 8px 14px; font-size: 13px; font-weight: 700; color: #3617CE; white-space: nowrap; }
.tds-pc-fam-dd-item:hover { background: rgba(54, 23, 206, 0.06); }

.tds-pc-1depth { display: flex; align-items: center; gap: 40px; height: 100%; font-size: 20px; font-weight: 600; letter-spacing: -1px; color: #000000; }
.tds-pc-1depth-item { height: 100%; display: inline-flex; align-items: center; gap: 4px; position: relative; cursor: pointer; }
.tds-pc-1depth-item.on { color: #3617CE; }
.tds-pc-1depth-item:hover { color: #3617CE; }
.tds-pc-ic { display: flex; align-items: center; gap: 16px; }
.tds-pc-ic-btn { width: 41px; height: 41px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }

.tds-pc-lnb { display: flex; align-items: center; gap: 27px; height: 100%; font-size: 16px; font-weight: 600; letter-spacing: 0; color: #000000; }
.tds-pc-lnb-m { position: relative; height: 100%; display: flex; align-items: center; }
.tds-pc-lnb-btn { height: 100%; display: inline-flex; align-items: center; gap: 6px; color: inherit; cursor: pointer; }
.tds-pc-lnb-btn.on { color: #3617CE; }
.tds-pc-lnb-m:hover .tds-pc-lnb-btn { color: #3617CE; }
.tds-pc-lnb-m:hover .tds-pc-lnb-btn svg { transform: rotate(180deg); }
.tds-pc-lnb-dd { position: absolute; top: 44px; left: 0; min-width: 150px; z-index: 100; background: #FFFFFF; border: 1px solid #3617CE; border-radius: 2px; padding: 24px 28px; visibility: hidden; display: flex; flex-direction: column; gap: 20px; }
.tds-pc-lnb-m:hover .tds-pc-lnb-dd { visibility: visible; }
.tds-pc-lnb-dd span { font-size: 15px; font-weight: 700; color: #111111; white-space: nowrap; cursor: pointer; }
.tds-pc-lnb-dd span:hover { color: #3617CE; }
.tds-pc-sc { display: flex; align-items: center; gap: 6px; }
.tds-pc-sc-btn { height: 28px; padding: 0 16px; border-radius: 14px; background: #F2F2F2; font-size: 12px; font-weight: 500; color: #000000; display: inline-flex; align-items: center; gap: 3px; cursor: pointer; }
.tds-pc-sc-btn:hover { background: #E5E5E5; }

.tds-pc-event-title { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
.tds-pc-event-title-inner { width: 1180px; max-width: 100%; height: 160px; margin: 0 auto; position: relative; display: flex; align-items: center; justify-content: center; }
.tds-pc-event-title-inner h1 { font-size: 34px; line-height: 44px; font-weight: 400; color: #333333; padding: 0 120px; text-align: center; letter-spacing: -1px; }
.tds-pc-share { position: absolute; right: 0; top: 68px; height: 24px; display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 400; color: #606060; cursor: pointer; }

/* === Official TDS Event_Bn (PC 1920 풀배경 / 1180 박스형 — Figma 2820:8723 / 4761:16531 / 2823:6600 실측 1:1) === */
.tds-event-bn-wrap { width: 100%; max-width: 1920px; margin: 0 auto 20px; background: #EFF6FF; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
.tds-event-bn-wrap.is-boxed { width: 1180px; max-width: 1180px; }
.tds-event-bn { position: relative; width: 1180px; max-width: 100%; height: 400px; margin: 0 auto; padding: 60px 50px; overflow: hidden; display: flex; align-items: flex-start; box-sizing: border-box; background: inherit; }
.tds-evbn-text { position: relative; z-index: 2; width: 520px; display: flex; flex-direction: column; align-items: flex-start; gap: 29px; flex-shrink: 0; }
.tds-evbn-info { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.tds-evbn-sub { font-size: 24px; line-height: 1.4; font-weight: 400; color: #000000; letter-spacing: -0.02em; }
.tds-evbn-title { font-size: 44px; line-height: 1.3; font-weight: 700; color: #000000; letter-spacing: -0.02em; word-break: keep-all; }
.tds-evbn-t1 { display: block; }
.tds-evbn-t2 { display: block; color: #305EBF; }
.tds-evbn-notice { font-size: 16px; line-height: 1.45; font-weight: 500; color: rgba(0, 0, 0, 0.6); letter-spacing: -0.02em; min-height: 25px; word-break: keep-all; }
.tds-evbn-btn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; border: 1.5px solid #000000; border-radius: 1000px; padding: 12px 24px 12px 28px; font-size: 24px; line-height: 1.4; font-weight: 500; letter-spacing: -0.02em; color: #000000; background: transparent; text-decoration: none; cursor: pointer; }
.tds-evbn-img { position: absolute; left: 630px; top: 0; width: 500px; height: 400px; z-index: 1; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.tds-evbn-img img { width: 100%; height: 100%; object-fit: cover; display: block; }

/* Live PC Notice (꼭 확인하세요! - shop.tworld.co.kr 실측 1:1) */
.tds-notice-section { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; padding: 48px 0 0; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; letter-spacing: 0; color: #000000; }
.tds-notice-card { width: 1180px; max-width: 100%; margin: 0 auto; background: #FFFFFF; border: 1px solid #CCCCCC; padding: 29px 39px 59px; }
.tds-notice-head { display: flex; align-items: center; gap: 18px; padding: 30px 0; }
.tds-notice-head-title { font-size: 39px; line-height: 50px; font-weight: 400; color: #000000; }
.tds-arc-list { list-style: none; border-top: 2px solid #000000; border-bottom: 2px solid #000000; }
.tds-arc-item { border-bottom: 1px solid #9E9E9E; }
.tds-arc-item:last-child { border-bottom: 0; }
.tds-arc-q { width: 100%; background: transparent; border: 0; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 47px 28px; text-align: left; font-family: inherit; font-size: 24px; line-height: 29px; font-weight: 400; color: #000000; }
.tds-arc-item.on .tds-arc-q { padding: 47px 28px 38px; }
.tds-arc-q-text { flex: 1; }
.tds-arc-chevron { flex-shrink: 0; transition: transform 0.18s ease; }
.tds-arc-chevron path { stroke: #9E9E9E; }
.tds-arc-item.on .tds-arc-chevron { transform: rotate(180deg); }
.tds-arc-item.on .tds-arc-chevron path { stroke: #000000; }
.tds-arc-a { display: none; padding: 0 100px 43px 52px; color: #5E5E5E; font-size: 18px; line-height: 34px; word-break: keep-all; }
.tds-arc-item.on .tds-arc-a { display: block; }
.tds-dlist { list-style: none; display: flex; flex-direction: column; gap: 10px; }
.tds-dlist li { position: relative; padding-left: 15px; }
.tds-dlist li::before { content: "-"; position: absolute; left: 3px; color: #5E5E5E; }

/* Live PC 이전·다음 기획전 썸네일 카드 (event-detail-list-wrap 1180x429 실측) */
.tds-pc-bottom-nav { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; padding: 90px 0 88px; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
.tds-pc-nx-wrap { width: 1180px; max-width: 100%; margin: 0 auto; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
.tds-pc-nx-card { width: 580px; display: flex; align-items: flex-start; gap: 26px; cursor: pointer; }
.tds-pc-nx-card.is-next { flex-direction: row-reverse; }
.tds-pc-nx-arrow { margin-top: 128px; flex-shrink: 0; }
.tds-pc-nx-body { width: 500px; flex-shrink: 0; }
.tds-pc-nx-thumb { width: 500px; height: 356px; overflow: hidden; background: #F5F5F7; border-radius: 2px; }
.tds-pc-nx-title { margin-top: 25px; font-size: 18px; line-height: 25px; font-weight: 400; color: #333333; }
.tds-pc-nx-sub { margin-top: 4px; font-size: 15px; line-height: 18px; color: #9B9B9B; }

/* Live PC Footer (2026 실제 shop.tworld.co.kr footer) */
.tds-pc-footer { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; border-top: 1px solid #E4E4E4; padding: 34px 0 46px; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; color: #767676; }
.tds-pc-footer-inner { width: 1180px; max-width: 100%; margin: 0 auto; }
.tds-pc-footer-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 32px; padding-bottom: 24px; border-bottom: 1px solid #E4E4E4; margin-bottom: 22px; }
.tds-pc-footer-links { flex: 1; display: flex; flex-direction: column; gap: 10px; }
.tds-pc-footer-link-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; font-size: 13px; color: #333333; line-height: 20px; }
.tds-pc-footer-link-row strong { font-weight: 800; color: #000000; }
.tds-pc-footer-link-row .sep { color: #D8D8D8; }
.tds-pc-footer-btns { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 6px; }
.tds-pc-footer-btn { background: #FFFFFF; border: 1px solid #CCCCCC; color: #333333; font-size: 12px; font-weight: 500; padding: 6px 12px; }
.tds-pc-footer-right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; flex-shrink: 0; }
.tds-pc-footer-eng-row { display: flex; gap: 4px; }
.tds-pc-footer-eng { background: #3B394F; color: #FFFFFF; font-size: 12px; font-weight: 700; padding: 9px 14px; }
.tds-pc-footer-family { width: 196px; height: 38px; border: 1px solid #CCCCCC; background: #FFFFFF; color: #333333; font-size: 13px; padding: 0 14px; display: flex; align-items: center; justify-content: space-between; }
.tds-pc-footer-mid { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 20px; }
.tds-pc-footer-certs { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 11px; color: #555555; }
.tds-pc-cert-badge { border: 1px solid #E5E7EB; border-radius: 5px; padding: 5px 9px; background: #FAFAFB; font-weight: 600; color: #555555; }
.tds-pc-sns { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.tds-pc-sns-item { width: 28px; height: 28px; border-radius: 50%; background: #F2F3F5; color: #444444; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; }
.tds-pc-footer-meta { font-size: 12px; line-height: 22px; color: #767676; }
.tds-pc-footer-meta-btn { display: inline-block; border: 1px solid #CCCCCC; background: #FFFFFF; color: #555555; font-size: 11px; padding: 0 8px; margin-left: 8px; line-height: 20px; }
.tds-pc-footer-copy { margin-top: 12px; font-size: 12px; color: #888888; }

/* === Live PC Sticky Bottom CTA Bar & Right-Bottom Floating Quick Buttons === */
.tds-sticky-dock-pc { position: sticky; bottom: 0; z-index: 25; width: 100%; max-width: 1920px; margin: 0 auto; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
.tds-pc-float { position: absolute; right: 20px; bottom: 124px; z-index: 30; width: 160px; display: flex; flex-direction: column; gap: 20px; }
.tds-pc-float-item { position: relative; }
.tds-pc-fb { width: 160px; height: 70px; display: flex; align-items: center; justify-content: center; gap: 4px; border: 1px solid #4130DF; border-radius: 100px; background: #FFFFFF; color: #4130DF; font-family: inherit; font-size: 18px; line-height: 28px; font-weight: 500; box-shadow: 0 6px 9px rgba(65, 48, 223, 0.08); cursor: pointer; }
.tds-pc-fb.is-personal { background: #F5F4FC; box-shadow: 0 2px 9px rgba(65, 48, 223, 0.1); }
.tds-pc-consult-pop { display: none; position: absolute; left: 0; bottom: 86px; width: 160px; padding: 18px 20px; border: 1px solid #4130DF; border-radius: 12px; background: #FFFFFF; list-style: none; box-shadow: 0 8px 20px rgba(65, 48, 223, 0.14); }
.tds-pc-float-item.open .tds-pc-consult-pop { display: block; }
.tds-pc-consult-pop li + li { margin-top: 22px; position: relative; }
.tds-pc-consult-pop li + li::before { content: ""; position: absolute; left: 0; right: 0; top: -11px; height: 1px; background: #EFEFEF; }
.tds-pc-consult-pop button { width: 100%; height: 26px; display: flex; align-items: center; justify-content: center; gap: 10px; background: transparent; border: 0; color: #666666; font-family: inherit; font-size: 16px; font-weight: 500; cursor: pointer; }
.tds-gf-lid { transform-origin: 8px 28px; animation: tdsLid 4s infinite; }
.tds-gf-box { transform-origin: 32px 56px; animation: tdsBox 4s infinite; }
.tds-gf-pc { transform-origin: 52px 17px; animation: tdsPc 4s infinite; }
@keyframes tdsLid { 0%,30%,92%,100% { transform: none; } 42%,84% { transform: translate(-2px,-3px) rotate(-9deg); } }
@keyframes tdsBox { 0%,16%,36%,92%,100% { transform: none; } 24% { transform: scale(1.05,0.97); } 42%,84% { transform: rotate(5deg); } }
@keyframes tdsPc { 0%,32%,92%,100% { transform: scale(0); } 44% { transform: scale(1.12); } 50%,84% { transform: scale(1); } }

.tds-pc-sticky { width: 100%; margin: 0 auto; color: #FFFFFF; box-sizing: border-box; }
.tds-pc-sticky.is-boxed { width: 1180px; }
.tds-pc-sticky.is-split { height: 100px; background: linear-gradient(91deg, #2038D0 1%, #4B63FF 50%, #2038D0 100%); }
.tds-pc-sticky.is-pill { height: 100px; background: linear-gradient(91deg, #0364FF 5%, #7E3DFF 100%); }
.tds-pc-sticky.is-box { width: 1180px; height: 132px; background: #18145E; border-radius: 24px 24px 0 0; }
.tds-pc-sticky-in { width: 1180px; max-width: 100%; height: 100%; margin: 0 auto; display: flex; align-items: center; justify-content: center; }
.tds-pc-sticky.is-split .tds-pc-skl { flex: 1; height: 100%; display: flex; align-items: center; justify-content: center; gap: 14px; position: relative; color: #FFFFFF; font-size: 26px; font-weight: 600; cursor: pointer; }
.tds-pc-sticky.is-split .tds-pc-skl + .tds-pc-skl::before { content: ""; position: absolute; left: 0; top: 34px; height: 32px; border-left: 1px solid rgba(255, 255, 255, 0.35); }
.tds-pc-sticky.is-pill .tds-pc-sticky-in { gap: 12px; }
.tds-pc-sticky-title { font-size: 28px; line-height: 36px; font-weight: 700; margin-right: 28px; white-space: nowrap; }
.tds-pc-sticky.is-pill .tds-pc-skl { height: 60px; padding: 0 24px; border-radius: 40px; background: rgba(255, 255, 255, 0.24); display: inline-flex; align-items: center; gap: 10px; color: #FFFFFF; font-size: 20px; font-weight: 600; cursor: pointer; }
.tds-pc-sticky.is-pill .tds-pc-skl-sub { display: block; font-size: 12px; line-height: 15px; font-weight: 400; opacity: 0.85; }
.tds-pc-sticky.is-box .tds-pc-sticky-in { gap: 22px; padding: 0 40px; }
.tds-pc-sticky.is-box .tds-pc-skl { flex: 0 1 325px; height: 72px; border-radius: 12px; padding: 0 16px; display: flex; align-items: center; justify-content: center; gap: 10px; color: #FFFFFF; font-size: 24px; font-weight: 600; cursor: pointer; }
`;
}

function noticeIconSvg(size = 50) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="25" cy="25" r="23" stroke="#000000" stroke-width="4"/><path d="M25 13V27" stroke="#000000" stroke-width="6" stroke-linecap="round"/><circle cx="25" cy="37" r="3" fill="#000000"/></svg>`;
}

function chevronSvg(w = 30, h = 22) {
  return `<svg class="tds-arc-chevron" width="${w}" height="${h}" viewBox="0 0 30 22" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 5L15 17L27 5" stroke="#9E9E9E" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function pcShareSvg() {
  return `<svg width="20" height="20" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 5L8 10M8 12L15 17" stroke="#606060" stroke-width="1.4"/><circle cx="17" cy="4" r="2.2" fill="#FFFFFF" stroke="#606060" stroke-width="1.2"/><circle cx="6" cy="11" r="2.2" fill="#FFFFFF" stroke="#606060" stroke-width="1.2"/><circle cx="17" cy="18" r="2.2" fill="#FFFFFF" stroke="#606060" stroke-width="1.2"/></svg>`;
}

function prevThumbSvg() {
  return `<svg width="500" height="356" viewBox="0 0 500 356" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="tdsPrevBg" x1="0" y1="0" x2="500" y2="356" gradientUnits="userSpaceOnUse"><stop stop-color="#1E154E"/><stop offset="1" stop-color="#3F24B8"/></linearGradient></defs>
    <rect width="500" height="356" fill="url(#tdsPrevBg)"/>
    <circle cx="385" cy="90" r="110" fill="#7D68FF" opacity="0.24"/>
    <circle cx="110" cy="290" r="90" fill="#36C9C0" opacity="0.18"/>
    <rect x="44" y="48" width="96" height="28" rx="14" fill="rgba(255,255,255,0.16)"/>
    <text x="92" y="67" text-anchor="middle" fill="#FFFFFF" font-family="Pretendard, sans-serif" font-size="13" font-weight="700">B tv+ max</text>
    <text x="44" y="130" fill="#FFFFFF" font-family="Pretendard, sans-serif" font-size="30" font-weight="800">OTT와 비교할수록</text>
    <text x="44" y="168" fill="#B9A8FF" font-family="Pretendard, sans-serif" font-size="30" font-weight="800">결론은 B tv+ max!</text>
    <text x="44" y="210" fill="rgba(255,255,255,0.78)" font-family="Pretendard, sans-serif" font-size="15">동시시청 · 콘텐츠 · 가성비 max 신규 출시</text>
    <rect x="318" y="196" width="138" height="116" rx="18" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.28)"/>
    <polygon points="374,234 374,274 410,254" fill="#FFFFFF"/>
  </svg>`;
}

function nextThumbSvg() {
  return `<svg width="500" height="356" viewBox="0 0 500 356" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="tdsNextBg" x1="0" y1="0" x2="500" y2="356" gradientUnits="userSpaceOnUse"><stop stop-color="#F1EEFF"/><stop offset="1" stop-color="#DDE6FF"/></linearGradient></defs>
    <rect width="500" height="356" fill="url(#tdsNextBg)"/>
    <circle cx="400" cy="270" r="115" fill="#3617CE" opacity="0.1"/>
    <rect x="44" y="48" width="118" height="28" rx="14" fill="#3617CE"/>
    <text x="103" y="67" text-anchor="middle" fill="#FFFFFF" font-family="Pretendard, sans-serif" font-size="13" font-weight="700">T 다이렉트샵</text>
    <text x="44" y="130" fill="#17152B" font-family="Pretendard, sans-serif" font-size="28" font-weight="800">iPhone 17 Pro &amp;</text>
    <text x="44" y="166" fill="#3617CE" font-family="Pretendard, sans-serif" font-size="28" font-weight="800">iPhone Air 특별 혜택</text>
    <text x="44" y="208" fill="#5D5A70" font-family="Pretendard, sans-serif" font-size="15">기다림은 짧게, 혜택은 특별하게</text>
    <rect x="336" y="148" width="106" height="172" rx="22" fill="#1F2438"/>
    <rect x="344" y="156" width="90" height="156" rx="16" fill="#2F3B66"/>
    <circle cx="389" cy="212" r="24" fill="#7D68FF" opacity="0.55"/>
  </svg>`;
}

export function buildTdsGnbHtml({ isMobile, eventTitle }) {
  const safeTitle = escapeHtml(eventTitle || 'T 다이렉트샵 기획전');
  if (isMobile) {
    return `
  <header class="tds-mo-gnb" data-section="tds-gnb">
    <div class="tds-mo-subbar">
      <div class="tds-mo-subbar-left">
        <span class="tds-mo-icon-btn" aria-label="이전 페이지로 돌아가기">
          <svg width="36" height="32" viewBox="0 0 18 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 1L1.2 8L8 15M1.5 8H18" stroke="#000000" stroke-width="1.5"/></svg>
        </span>
        <span class="tds-mo-subbar-title">기획전</span>
      </div>
      <span class="tds-mo-icon-btn" aria-label="공유하기">
        <svg width="36" height="40" viewBox="0 0 18 20" fill="none" xmlns="http://www.w3.org/2000/svg"><g stroke="#767676" stroke-width="1.3"><circle cx="14.5" cy="3.5" r="2.8"/><circle cx="3.5" cy="10" r="2.8"/><circle cx="14.5" cy="16.5" r="2.8"/><path d="M6 8.6L12 4.9M6 11.4L12 15.1"/></g></svg>
      </span>
    </div>
  </header>`;
  }

  const lnbHtml = PC_LNB_MENUS.map(([name, subs]) => {
    const isCurrent = name === '기획전';
    const arrow = subs
      ? `<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M11.27 3.38C11.58 3.68 11.58 4.17 11.27 4.48L6.56 9.12C6.25 9.42 5.75 9.42 5.44 9.12L0.73 4.48C0.42 4.17 0.42 3.68 0.73 3.38C1.04 3.08 1.53 3.08 1.84 3.38L6 7.48L10.16 3.38C10.47 3.08 10.96 3.08 11.27 3.38Z"/></svg>`
      : '';
    const dd = subs
      ? `<div class="tds-pc-lnb-dd">${subs.map((s) => `<span>${s}</span>`).join('')}</div>`
      : '';
    return `<div class="tds-pc-lnb-m"><span class="tds-pc-lnb-btn${isCurrent ? ' on' : ''}">${name}${arrow}</span>${dd}</div>`;
  }).join('');

  const scArrow = `<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round"><path d="M4.5 8.5L8.5 4.8L4.5 1"/></svg>`;

  return `
  <header class="tds-pc-gnb" data-section="tds-gnb">
    <div class="tds-pc-r1">
      <div class="tds-pc-in">
        <span class="tds-pc-logo" aria-label="T world 홈">
          <svg width="31" height="34" viewBox="0 0 31 34" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 8H31V0H0V8Z" fill="#3617CE"/>
            <path d="M11 10V33H20V14.5L11 10Z" fill="#3617CE"/>
          </svg>
        </span>
        <div class="tds-pc-fam">
          <span class="tds-pc-fam-link">T 우주</span>
          <span class="tds-pc-fam-link">T roaming</span>
          <span class="tds-pc-fam-link">T membership</span>
          <div class="tds-pc-fam-more" aria-label="패밀리 사이트 더 보기">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="9" cy="9" r="8" stroke="#3617CE" stroke-width="1.2"/>
              <path d="M5.5 7.5L9 11L12.5 7.5" stroke="#3617CE" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <div class="tds-pc-fam-dd">
              <span class="tds-pc-fam-dd-item">T world biz</span>
              <span class="tds-pc-fam-dd-item">SKT Enterprise</span>
              <span class="tds-pc-fam-dd-item">ZEM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="tds-pc-r2">
      <div class="tds-pc-in">
        <nav class="tds-pc-1depth" aria-label="주 메뉴">
          <span class="tds-pc-1depth-item">상품서비스</span>
          <span class="tds-pc-1depth-item on">T 다이렉트샵</span>
          <span class="tds-pc-1depth-item">혜택</span>
          <span class="tds-pc-1depth-item">고객지원</span>
          <span class="tds-pc-1depth-item">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10.2 1.25C12.74 1.25 14.79 3.3 14.79 5.83C14.79 7.45 13.9 8.9 12.63 9.72C15.95 10.72 18.33 13.98 18.33 17.92V18.75H16.66V17.92C16.66 14.84 14.2 11.04 10.2 11.04C6.2 11.04 3.85 14.2 3.4 17.08H14.16V18.75H1.66V17.92C1.66 14.12 4.1 10.78 7.77 9.71C6.48 8.9 5.62 7.47 5.62 5.83C5.62 3.3 7.67 1.25 10.2 1.25ZM10.2 2.92C8.59 2.92 7.29 4.22 7.29 5.83C7.29 7.44 8.59 8.75 10.2 8.75C11.82 8.75 13.12 7.44 13.12 5.83C13.12 4.22 11.82 2.92 10.2 2.92Z" fill="#000000"/></svg>
            MY
          </span>
        </nav>
        <div class="tds-pc-ic">
          <span class="tds-pc-ic-btn" aria-label="로그인">
            <svg width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 19.5V24H22V1H5.5V5.5" stroke="#000000" stroke-width="2"/><path d="M2 12.75H14.5M11 16.25L14.5 12.75L11 8.75" stroke="#000000" stroke-width="2"/></svg>
          </span>
          <span class="tds-pc-ic-btn" aria-label="검색">
            <svg width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="9" stroke="#000000" stroke-width="2"/><path d="M17.5 17.5L23.5 23.5" stroke="#000000" stroke-width="2"/></svg>
          </span>
          <span class="tds-pc-ic-btn" aria-label="전체메뉴">
            <svg width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg"><rect y="3" width="25" height="2" fill="#000000"/><rect y="12" width="25" height="2" fill="#000000"/><rect y="21" width="25" height="2" fill="#000000"/></svg>
          </span>
        </div>
      </div>
    </div>
    <div class="tds-pc-r3">
      <div class="tds-pc-in">
        <nav class="tds-pc-lnb" aria-label="T 다이렉트샵 메뉴">${lnbHtml}</nav>
        <div class="tds-pc-sc">
          <span class="tds-pc-sc-btn">장바구니${scArrow}</span>
          <span class="tds-pc-sc-btn">티다 웰컴북${scArrow}</span>
          <span class="tds-pc-sc-btn">티다 가이드북${scArrow}</span>
        </div>
      </div>
    </div>
  </header>
  <div class="tds-pc-event-title" data-section="tds-event-title">
    <div class="tds-pc-event-title-inner">
      <h1>${safeTitle}</h1>
      <span class="tds-pc-share">${pcShareSvg()}<span>공유하기</span></span>
    </div>
  </div>`;
}

export function buildTdsStickyHtml({
  isMobile = false,
  isPcBoxed = false,
  stickyStyle = 'split',
  specText = '',
  eventTitle = '',
} = {}) {
  const ctas = extractStickyCtasFromSpec(specText, eventTitle);
  const style = ['split', 'pill', 'box'].includes(stickyStyle) ? stickyStyle : 'split';

  if (isMobile) {
    const btnsHtml =
      style === 'box'
        ? `<button type="button" class="tds-mo-sticky-btn" style="background:#AB3BCD">${escapeHtml(ctas.primary)}</button>
           <button type="button" class="tds-mo-sticky-btn" style="background:#312FCE">${escapeHtml(ctas.secondary)}</button>
           <button type="button" class="tds-mo-sticky-btn" style="background:#F34357">${escapeHtml(ctas.tertiary)}</button>`
        : `<button type="button" class="tds-mo-sticky-btn">${escapeHtml(ctas.primary)}</button>
           <button type="button" class="tds-mo-sticky-btn">${escapeHtml(ctas.secondary)}</button>`;

    return `
  <div class="tds-sticky-dock-mo" data-section="tds-sticky">
    <div class="tds-mo-float" data-section="tds-floating">
      <button type="button" class="tds-mo-float-btn" aria-label="상담">
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 4H21.5V17.5H11.5L8.5 20.2V17.5H2.5V4ZM8 11H8.01M12 11H12.01M16 11H16.01" stroke="#3617CE" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span class="tds-mo-float-label">상담</span>
      </button>
      <button type="button" class="tds-mo-float-btn" aria-label="맨 위로" onclick="window.scrollTo({top:0,behavior:'smooth'})">
        <svg width="46" height="46" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 21V3.5M5 10.5L12 3.5L19 10.5" stroke="#9A9A9A" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    </div>
    <div class="tds-mo-sticky is-${style}">
      ${btnsHtml}
    </div>
  </div>`;
  }

  const circleArrow = `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true"><circle cx="13" cy="13" r="13" fill="#FFFFFF" opacity="0.28"/><path d="M11 8.5L15.5 13L11 17.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const plainArrow = `<svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true"><path d="M1.5 1.5L7 7L1.5 12.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  let stickyBody = '';
  if (style === 'pill') {
    stickyBody = `
      <span class="tds-pc-sticky-title">${escapeHtml(ctas.title)}</span>
      <span class="tds-pc-skl"><span>${escapeHtml(ctas.primary)}</span>${plainArrow}</span>
      <span class="tds-pc-skl"><span>${escapeHtml(ctas.secondary)}<small class="tds-pc-skl-sub">* 평일 09:30~18:30 운영</small></span>${plainArrow}</span>
      <span class="tds-pc-skl"><span>${escapeHtml(ctas.tertiary)}<small class="tds-pc-skl-sub">* 매일 24시간 운영</small></span>${plainArrow}</span>`;
  } else if (style === 'box') {
    stickyBody = `
      <span class="tds-pc-skl" style="background:#AB3BCD">${escapeHtml(ctas.primary)}</span>
      <span class="tds-pc-skl" style="background:#312FCE">${escapeHtml(ctas.secondary)}</span>
      <span class="tds-pc-skl" style="background:#F34357">${escapeHtml(ctas.tertiary)}</span>`;
  } else {
    stickyBody = `
      <span class="tds-pc-skl"><span>${escapeHtml(ctas.primary)}</span>${circleArrow}</span>
      <span class="tds-pc-skl"><span>${escapeHtml(ctas.secondary)}</span>${circleArrow}</span>`;
  }

  return `
  <div class="tds-sticky-dock-pc" data-section="tds-sticky">
    <div class="tds-pc-float" data-section="tds-floating">
      <div class="tds-pc-float-item">
        <button type="button" class="tds-pc-fb is-personal">
          <svg width="40" height="40" viewBox="-8 -8 80 80" fill="none" stroke="#4130DF" stroke-width="3.4" aria-hidden="true">
            <g class="tds-gf-box"><path d="M10 29V56H54V29M32 29V56"/></g>
            <g class="tds-gf-lid" fill="#F5F4FC"><path d="M8 16H56V28H8ZM32 16V28"/><path fill="none" d="M32 15C30 9 26 6 21.5 6C17 6 15.5 9 16 12C16.5 14.5 18 15.5 21 15.5M32 15C34 9 38 6 42.5 6C47 6 48.5 9 48 12C47.5 14.5 46 15.5 43 15.5"/></g>
            <g class="tds-gf-pc" stroke="none"><circle cx="52" cy="17.5" r="14.5" fill="#F5F4FC"/><circle cx="52" cy="17.5" r="12" fill="#FA4D56"/><path d="M47.5 22L56.5 13" stroke="#FFFFFF" stroke-width="2.2"/><circle cx="48" cy="14" r="2.3" fill="#FFFFFF"/><circle cx="56" cy="21" r="2.3" fill="#FFFFFF"/></g>
          </svg>
          <span>맞춤 혜택</span>
        </button>
      </div>
      <div class="tds-pc-float-item">
        <ul class="tds-pc-consult-pop">
          <li>
            <button type="button">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#4130DF" stroke-width="1.6" stroke-linejoin="round"><path d="M3.8 4C4.3 3.7 4.7 4.2 4.9 4.5L6.6 7.3C6.8 7.7 6.6 8.5 6.1 9L4.9 10.1C6.1 12.9 8.7 14.6 10.1 15.2L11.2 14.1C11.8 13.5 12.6 13.3 12.9 13.5L15.8 15.2C16.4 15.7 16 16.5 15.8 16.9C14.4 19.5 12.7 19.3 11.8 19.1C8.4 18.5 5.8 16.1 4.9 15.2C3.8 14.1 1.5 11.8 0.9 9C0.3 6.2 2.6 4.5 3.8 4Z"/><path stroke-linecap="round" d="M11 4.9C13.1 5.3 14.7 6.9 15.1 9M11 0.8C15.2 1.3 18.6 4.7 19.2 9"/></svg>
              전화상담
            </button>
          </li>
          <li>
            <button type="button">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path stroke="#4130DF" stroke-width="1.6" d="M9.9 1.4C4.7 1.4 0.8 4.7 0.8 8.8C0.8 11.5 2.3 13.8 4.9 15.1L4 18.6C4 18.8 4.2 18.8 4.3 18.7L8.2 16.1C8.8 16.2 9.3 16.2 9.9 16.2C15 16.2 19.2 12.9 19.2 8.8C19.2 4.7 15 1.4 9.9 1.4Z"/><circle cx="6.5" cy="8.8" r="1" fill="#4130DF"/><circle cx="10" cy="8.8" r="1" fill="#4130DF"/><circle cx="13.5" cy="8.8" r="1" fill="#4130DF"/></svg>
              채팅상담
            </button>
          </li>
        </ul>
        <button type="button" class="tds-pc-fb" onclick="this.parentElement.classList.toggle('open')">
          <svg width="40" height="40" viewBox="0 0 80 80" fill="none" stroke="#4130DF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M22.5 51V30C22.5 20 30 12.5 40 12.5C50 12.5 57.5 20 57.5 30V51C57.5 58 53 63 46 63H44M22.5 30.5C16 31 11.5 35 11.5 40.7C11.5 46.4 16 50.5 22.5 51M57.5 30.5C64 31 68.5 35 68.5 40.7C68.5 46.4 64 50.5 57.5 51"/>
            <rect x="30.5" y="60" width="13" height="6.5" rx="3.2"/>
          </svg>
          <span>상담하기</span>
        </button>
      </div>
    </div>
    <div class="tds-pc-sticky is-${style}${isPcBoxed ? ' is-boxed' : ''}">
      <div class="tds-pc-sticky-in">
        ${stickyBody}
      </div>
    </div>
  </div>`;
}

export function extractEventBnFromSpec(specText = '', eventTitle = '') {
  const lines = String(specText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let inBn = false;
  const collected = [];
  for (const line of lines) {
    if (line.startsWith('## ')) {
      inBn = /(event[_\s-]*bn|이벤트\s*배너|하단\s*배너|프로모션\s*배너)/i.test(line);
      continue;
    }
    if (inBn) {
      const cleaned = line
        .replace(/^\[(제목|소제목|CTA|버튼|안내\/캡션)\]\s*/i, '')
        .replace(/^[-•*ㆍ]\s*/, '')
        .trim();
      if (cleaned && !cleaned.startsWith('#')) collected.push(cleaned);
    }
  }

  return {
    sub: collected[0] || 'T 다이렉트샵 스페셜 이벤트',
    titleLine1: collected[1] || '한줄 최대 14자',
    titleHighlight: collected[2] || (eventTitle ? `${eventTitle.slice(0, 14)} 혜택 보기` : '다양한 추가 혜택을 확인해 보세요'),
    notice: collected[3] || '* 자세한 내용은 자세히 보기 버튼을 통해 확인해 주세요.',
    ctaText: '자세히 보기',
    bgColor: '#EFF6FF',
    imageDataUrl: null,
  };
}

export function buildTdsEventBnHtml({
  isMobile = false,
  isPcBoxed = false,
  specText = '',
  eventTitle = '',
  customEventBn = null,
}) {
  const base = extractEventBnFromSpec(specText, eventTitle);
  const bn = { ...base, ...(customEventBn || {}) };
  const bg = bn.bgColor || '#EFF6FF';
  const arrowSvg = `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true"><path d="M8.5 5.5L14 11L8.5 16.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const fallbackArtSvg = `<svg width="220" height="220" viewBox="0 0 220 220" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="evbnG1" x1="20" y1="20" x2="200" y2="200" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#3617CE" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#007EFF" stop-opacity="0.32"/>
      </linearGradient>
    </defs>
    <rect x="28" y="42" width="164" height="136" rx="28" fill="url(#evbnG1)"/>
    <rect x="52" y="68" width="116" height="84" rx="18" fill="#FFFFFF" fill-opacity="0.82"/>
    <circle cx="90" cy="104" r="14" fill="#305EBF" fill-opacity="0.35"/>
    <path d="M68 138L98 112L118 128L136 110L154 138H68Z" fill="#3617CE" fill-opacity="0.28"/>
  </svg>`;

  return `
  <section class="tds-event-bn-wrap${!isMobile && isPcBoxed ? ' is-boxed' : ''}" data-section="tds-event-bn" style="background:${escapeHtml(bg)};">
    <div class="tds-event-bn" style="background:${escapeHtml(bg)};">
      <div class="tds-evbn-text">
        <div class="tds-evbn-info">
          <p class="tds-evbn-sub">${escapeHtml(bn.sub || '')}</p>
          <h3 class="tds-evbn-title">
            <span class="tds-evbn-t1">${escapeHtml(bn.titleLine1 || '')}</span>
            <span class="tds-evbn-t2">${escapeHtml(bn.titleHighlight || '')}</span>
          </h3>
          ${bn.notice ? `<p class="tds-evbn-notice">${escapeHtml(bn.notice)}</p>` : `<p class="tds-evbn-notice"></p>`}
        </div>
        <a class="tds-evbn-btn" href="#event-bn-cta"><span>${escapeHtml(bn.ctaText || '자세히 보기')}</span>${arrowSvg}</a>
      </div>
      <div class="tds-evbn-img">
        ${bn.imageDataUrl ? `<img src="${bn.imageDataUrl}" alt="Event Banner Visual" />` : fallbackArtSvg}
      </div>
    </div>
  </section>`;
}

export function buildTdsNoticeHtml({ specText, isMobile = false, customNoticeGroups = null }) {
  const normalizedCustom = Array.isArray(customNoticeGroups)
    ? customNoticeGroups
        .map((g) => ({
          title: String(g?.title || '').replace(/^[ㆍ·•]\s*/, '').trim(),
          items: Array.isArray(g?.items)
            ? g.items.map((it) => String(it || '').replace(/^[-•*ㆍ]\s*/, '').trim()).filter(Boolean)
            : [],
        }))
        .filter((g) => g.title || g.items.length > 0)
    : [];
  const groups = normalizedCustom.length > 0 ? normalizedCustom : extractNoticeGroupsFromSpec(specText);
  const iconSize = isMobile ? 52 : 50;
  const chevW = isMobile ? 28 : 30;
  const chevH = isMobile ? 18 : 22;

  const groupsHtml = groups
    .map(
      (g, idx) => `
        <li class="tds-arc-item${idx === 0 ? ' on' : ''}">
          <button type="button" class="tds-arc-q" onclick="if(!this.closest('[data-studio-inline-edit]'))this.parentElement.classList.toggle('on')">
            <span class="tds-arc-q-text">ㆍ${escapeHtml(g.title || '유의 사항')}</span>
            ${chevronSvg(chevW, chevH)}
          </button>
          <div class="tds-arc-a">
            <ul class="tds-dlist">
              ${g.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n              ')}
            </ul>
          </div>
        </li>`
    )
    .join('\n');

  return `
  <section class="tds-notice-section" data-section="tds-notice">
    <div class="tds-notice-card">
      <div class="tds-notice-head" data-notice-fixed="1">
        ${noticeIconSvg(iconSize)}
        <h3 class="tds-notice-head-title">꼭 확인하세요!</h3>
      </div>
      <ul class="tds-arc-list">
${groupsHtml}
      </ul>
    </div>
  </section>`;
}

export function buildTdsFooterHtml({ isMobile }) {
  if (isMobile) {
    const upArrow = `<svg width="20" height="12" viewBox="0 0 12 7" fill="none"><path d="M1 6L6 1L11 6" stroke="#666666" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const dnArrow = `<svg width="20" height="12" viewBox="0 0 12 7" fill="none"><path d="M1 1L6 6L11 1" stroke="#666666" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return `
  <footer class="tds-mo-footer" data-section="tds-footer">
    <ul class="tds-mo-related">
      <li><span class="tds-mo-rel-cat">이전${upArrow}</span><span class="tds-mo-rel-tit">OTT와 비교할수록 결론은 B tv+ max!</span></li>
      <li><span class="tds-mo-rel-cat">다음${dnArrow}</span><span class="tds-mo-rel-tit">iPhone 17 Pro &amp; iPhone Air &amp; iPhone 17</span></li>
    </ul>
    <div class="tds-mo-list-btn-wrap">
      <div class="tds-mo-list-btn">기획전 전체보기</div>
    </div>
    <div class="tds-mo-corp">
      <div>에스케이텔레콤㈜ 서울특별시 중구 을지로 65 · 대표이사/사장 정재헌 · 사업자등록번호 104-81-37225</div>
      <div>모바일 구매/T 기프트 고객센터 1599-0111(유료) · SKT 휴대폰 1525(무료)</div>
      <div class="tds-mo-copy">COPYRIGHT © SK TELECOM CO., LTD. ALL RIGHTS RESERVED.</div>
    </div>
  </footer>`;
  }

  return `
  <section class="tds-pc-bottom-nav" data-section="tds-bottom-nav">
    <div class="tds-pc-nx-wrap">
      <div class="tds-pc-nx-card is-prev">
        <svg class="tds-pc-nx-arrow" width="54" height="100" viewBox="0 0 54 100" fill="none" stroke="#B5B5B5" stroke-width="1.5"><path d="M53 1L4 50L53 99"/></svg>
        <div class="tds-pc-nx-body">
          <div class="tds-pc-nx-thumb">${prevThumbSvg()}</div>
          <div class="tds-pc-nx-title">OTT와 비교할수록 결론은 B tv+ max!</div>
          <div class="tds-pc-nx-sub">동시시청! 콘텐츠! 가성비! max! 신규 출시</div>
        </div>
      </div>
      <div class="tds-pc-nx-card is-next">
        <svg class="tds-pc-nx-arrow" width="54" height="100" viewBox="0 0 54 100" fill="none" stroke="#B5B5B5" stroke-width="1.5"><path d="M1 1L50 50L1 99"/></svg>
        <div class="tds-pc-nx-body">
          <div class="tds-pc-nx-thumb">${nextThumbSvg()}</div>
          <div class="tds-pc-nx-title">iPhone 17 Pro &amp; iPhone Air &amp; iPhone 17</div>
          <div class="tds-pc-nx-sub">기다림은 짧게, 혜택은 특별하게, T 다이렉트샵</div>
        </div>
      </div>
    </div>
  </section>
  <footer class="tds-pc-footer" data-section="tds-footer">
    <div class="tds-pc-footer-inner">
      <div class="tds-pc-footer-top">
        <div class="tds-pc-footer-links">
          <div class="tds-pc-footer-link-row">
            <span>T direct shop 이용약관</span><span class="sep">|</span>
            <span>이용약관</span><span class="sep">|</span>
            <strong>개인정보 처리방침</strong><span class="sep">|</span>
            <strong>개인정보 이용내역</strong><span class="sep">|</span>
            <span>프라이버시 센터</span><span class="sep">|</span>
            <span>이메일 무단 수집거부</span><span class="sep">|</span>
            <span>분쟁처리절차</span>
          </div>
          <div class="tds-pc-footer-link-row">
            <span>이용자 피해예방 가이드</span><span class="sep">|</span>
            <span>선택약정 할인</span><span class="sep">|</span>
            <span>책임의 한계와 법적고지</span><span class="sep">|</span>
            <span>마케팅 활용 동의 조회</span><span class="sep">|</span>
            <span>동의정보 지킴이</span>
          </div>
          <div class="tds-pc-footer-btns">
            <span class="tds-pc-footer-btn">이메일 문의</span>
            <span class="tds-pc-footer-btn">전체메뉴</span>
            <span class="tds-pc-footer-btn">이동통신 서비스 및 단말장치 온라인 판매 가이드라인</span>
          </div>
        </div>
        <div class="tds-pc-footer-right">
          <div class="tds-pc-footer-eng-row">
            <span class="tds-pc-footer-eng">T direct shop English</span>
            <span class="tds-pc-footer-eng">English</span>
          </div>
          <div class="tds-pc-footer-family">
            <span>Family Site</span>
            <span>▾</span>
          </div>
        </div>
      </div>
      <div class="tds-pc-footer-mid">
        <div class="tds-pc-footer-certs">
          <span class="tds-pc-cert-badge">NCSI 국가고객만족도 29년 연속 1위</span>
          <span class="tds-pc-cert-badge">KS-SQI 한국서비스품질지수 27년 연속 1위</span>
          <span class="tds-pc-cert-badge">KCSI 한국산업고객만족도 역대 28년 1위</span>
          <span class="tds-pc-cert-badge">와이즈유저</span>
          <span class="tds-pc-cert-badge">SK텔레콤 공식 인증 대리점</span>
          <span class="tds-pc-cert-badge">안심거래서비스</span>
          <span class="tds-pc-cert-badge">구매안전(에스크로)</span>
        </div>
        <div class="tds-pc-sns">
          <span class="tds-pc-sns-item" title="X">𝕏</span>
          <span class="tds-pc-sns-item" title="Facebook">f</span>
          <span class="tds-pc-sns-item" title="Blog">N</span>
          <span class="tds-pc-sns-item" title="YouTube">▶</span>
          <span class="tds-pc-sns-item" title="Instagram">◎</span>
        </div>
      </div>
      <div class="tds-pc-footer-meta">
        <div>에스케이텔레콤㈜ 서울특별시 중구 을지로 65 &nbsp;&nbsp; 대표이사/사장 : 정재헌 &nbsp;&nbsp; 사업자등록번호 : 104-81-37225 &nbsp;&nbsp; 통신판매업신고(번호) : 2004-서울중구-2923 &nbsp;&nbsp; 전자우편주소 : tdirectshop@sktelecom.com <span class="tds-pc-footer-meta-btn">사업자정보확인</span></div>
        <div>호스팅서비스제공 : Amazon Web Service (AWS)</div>
        <div>피에스앤마케팅㈜ 수탁운영업체 : 서울특별시 마포구 마포대로 144(공덕동, 마포티타운) &nbsp;&nbsp; 사장 : 오남주 &nbsp;&nbsp; 사업자등록번호 : 104-86-20016 &nbsp;&nbsp; 통신판매업신고(번호) : 2020-서울마포-1276 <span class="tds-pc-footer-meta-btn">사업자정보확인</span></div>
        <div>모바일 구매/T 기프트 고객센터 : 국번없이 1599-0111(유료/유선. 타사 고객) 또는 1525(무료/SK텔레콤 휴대폰) &nbsp;&nbsp; 상담시간 평일 09:00~20:00, 토요일 10:00~20:00</div>
        <div>액세서리 고객센터 : 02-6731-0090 &nbsp;&nbsp; 상담시간 평일 09:00~18:00 (점심시간 12:00~13:00) (주말/공휴일 휴무)</div>
      </div>
      <div class="tds-pc-footer-copy">COPYRIGHT © SK TELECOM CO., LTD. ALL RIGHTS RESERVED.</div>
    </div>
  </footer>`;
}

/**
 * 생성된 이벤트 페이지 HTML에 실제 T 다이렉트샵 GNB / 스티키·플로팅 / 유의사항 아코디언 / 이전·다음 기획전 & Footer를 결합합니다.
 */
export function composeWithTdsComponents(
  rawHtml,
  {
    canvasWidth = 1920,
    layoutMode = 'pc-full',
    specText = '',
    eventTitle = '',
    includeGnb = true,
    includeEventBn = true,
    includeNotice = true,
    includeFooter = true,
    includeSticky = true,
    stickyStyle = 'split',
    customNoticeGroups = null,
    customEventBn = null,
  } = {}
) {
  if (!rawHtml || typeof rawHtml !== 'string') return rawHtml;

  const isMobile = Number(canvasWidth) < 1000;
  const isPcBoxed = !isMobile && layoutMode === 'pc-boxed';
  const resolvedTitle = eventTitle || extractEventTitleFromSpec(specText);

  let html = rawHtml
    .replace(/<!--TDS_SHELL_STYLE_START-->[\s\S]*?<!--TDS_SHELL_STYLE_END-->/g, '')
    .replace(/<!--TDS_GNB_START-->[\s\S]*?<!--TDS_GNB_END-->/g, '')
    .replace(/<!--TDS_EVENT_BN_START-->[\s\S]*?<!--TDS_EVENT_BN_END-->/g, '')
    .replace(/<!--TDS_STICKY_START-->[\s\S]*?<!--TDS_STICKY_END-->/g, '')
    .replace(/<!--TDS_NOTICE_START-->[\s\S]*?<!--TDS_NOTICE_END-->/g, '')
    .replace(/<!--TDS_FOOTER_START-->[\s\S]*?<!--TDS_FOOTER_END-->/g, '')
    .replace(/<!--TDS_STAGE_OPEN--><div class="tds-event-stage[^"]*">/g, '')
    .replace(/<\/div><!--TDS_STAGE_CLOSE-->/g, '');

  const hideBodyNoticeCss = includeNotice
    ? '.ev-notice, [data-section^="notice"] { display: none !important; }'
    : '';

  const layoutOverrideCss = isMobile
    ? `.ev-page { max-width: 720px !important; position: relative; }
.tds-event-stage, .ev-boxed-wrap { width: 100% !important; max-width: 720px !important; margin: 0 auto !important; }
.ev-inner { width: 100% !important; max-width: 720px !important; padding-left: 40px !important; padding-right: 40px !important; box-sizing: border-box !important; }`
    : isPcBoxed
    ? `html, body, .ev-page { background: #FFFFFF !important; position: relative; }
.tds-event-stage { width: 1180px !important; max-width: 1180px !important; margin-left: auto !important; margin-right: auto !important; overflow: hidden !important; box-sizing: border-box !important; }
.tds-event-stage > *,
.ev-boxed-wrap { width: 100% !important; max-width: 1180px !important; margin-left: auto !important; margin-right: auto !important; overflow: hidden !important; box-sizing: border-box !important; }
.ev-boxed-wrap > header,
.ev-boxed-wrap > section,
.tds-event-stage > header,
.tds-event-stage > section { width: 100% !important; max-width: 1180px !important; margin-left: auto !important; margin-right: auto !important; box-sizing: border-box !important; }
.ev-inner { width: 100% !important; max-width: 1180px !important; padding-left: 60px !important; padding-right: 60px !important; box-sizing: border-box !important; }`
    : `.ev-page { position: relative; }
.tds-event-stage, .ev-boxed-wrap { width: 100% !important; max-width: 1920px !important; margin-left: auto !important; margin-right: auto !important; }
.ev-inner { width: 1180px !important; max-width: 100% !important; margin: 0 auto !important; padding-left: 60px !important; padding-right: 60px !important; box-sizing: border-box !important; }`;

  const styleBlock = `<!--TDS_SHELL_STYLE_START--><style>${buildTdsShellCss(isMobile)}\n${layoutOverrideCss}\n${hideBodyNoticeCss}</style><!--TDS_SHELL_STYLE_END-->`;
  if (html.includes('</head>')) {
    html = html.replace('</head>', `${styleBlock}\n</head>`);
  } else {
    html = `${styleBlock}\n${html}`;
  }

  const hasEvPageMain = /<main\b[^>]*class=["'][^"']*ev-page[^"']*["'][^>]*>/i.test(html) && /<\/main>/i.test(html);
  const stageClass = isMobile ? 'tds-stage-mo' : isPcBoxed ? 'tds-stage-boxed' : 'tds-stage-full';
  const stageOpen = `<!--TDS_STAGE_OPEN--><div class="tds-event-stage ${stageClass}">`;
  const stageClose = `</div><!--TDS_STAGE_CLOSE-->`;

  const gnbBlock = includeGnb
    ? `<!--TDS_GNB_START-->${buildTdsGnbHtml({ isMobile, eventTitle: resolvedTitle })}<!--TDS_GNB_END-->\n`
    : '';

  const bottomBlocks = [];
  if (includeEventBn) {
    bottomBlocks.push(
      `<!--TDS_EVENT_BN_START-->${buildTdsEventBnHtml({
        isMobile,
        isPcBoxed,
        specText,
        eventTitle: resolvedTitle,
        customEventBn,
      })}<!--TDS_EVENT_BN_END-->`
    );
  }
  if (includeSticky) {
    bottomBlocks.push(
      `<!--TDS_STICKY_START-->${buildTdsStickyHtml({
        isMobile,
        isPcBoxed,
        stickyStyle,
        specText,
        eventTitle: resolvedTitle,
      })}<!--TDS_STICKY_END-->`
    );
  }
  if (includeNotice) {
    bottomBlocks.push(
      `<!--TDS_NOTICE_START-->${buildTdsNoticeHtml({ specText, isMobile, customNoticeGroups })}<!--TDS_NOTICE_END-->`
    );
  }
  if (includeFooter) {
    bottomBlocks.push(`<!--TDS_FOOTER_START-->${buildTdsFooterHtml({ isMobile })}<!--TDS_FOOTER_END-->`);
  }
  const bottomJoined = bottomBlocks.length > 0 ? `\n${bottomBlocks.join('\n')}` : '';

  if (hasEvPageMain) {
    html = html.replace(/<main\b[^>]*class=["'][^"']*ev-page[^"']*["'][^>]*>/i, (m) => `${m}\n${gnbBlock}${stageOpen}\n`);
    const lastMainIdx = html.lastIndexOf('</main>');
    html = `${html.slice(0, lastMainIdx)}\n${stageClose}${bottomJoined}\n${html.slice(lastMainIdx)}`;
  } else if (/<body[^>]*>/i.test(html) && html.includes('</body>')) {
    html = html.replace(/<body[^>]*>/i, (m) => `${m}\n${gnbBlock}${stageOpen}\n`);
    const lastBodyIdx = html.lastIndexOf('</body>');
    html = `${html.slice(0, lastBodyIdx)}\n${stageClose}${bottomJoined}\n${html.slice(lastBodyIdx)}`;
  } else {
    html = `${gnbBlock}${stageOpen}\n${html}\n${stageClose}${bottomJoined}`;
  }

  return html;
}
