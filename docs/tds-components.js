/**
 * T 다이렉트샵 실제 운영 페이지(shop.tworld.co.kr/exhibition/view & m.shop.tworld.co.kr) 기준
 * 공식 GNB / EventTitle / 꼭 확인하세요! 아코디언 유의사항 / 기획전 하단 목록 / 2026 실제 Footer 빌더
 *
 * - 외부 이미지 URL 없이 순수 HTML/CSS + 인라인 SVG로 구현해
 *   라이브 미리보기·Figma Cmd+V(SVG)·Figma Auto Layout 플러그인 모두 깨짐 없이 동작합니다.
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
          '자세한 문의는 T 다이렉트샵 고객센터(1599-0111 / SK텔레콤 휴대폰 무료 1525)로 연락해 주세요.',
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
        '자세한 문의는 T 다이렉트샵 고객센터(국번없이 1599-0111 / SK텔레콤 휴대폰 1525)로 연락해 주세요.',
      ],
    },
  ];
}

export function buildTdsShellCss(isMobile) {
  if (isMobile) {
    return `
/* === Live m.shop.tworld.co.kr Exhibition MO Shell (720px, 2x Retina) === */
.tds-mo-gnb { width: 100%; max-width: 720px; margin: 0 auto; background: #FFFFFF; border-bottom: 1px solid #EBEBEB; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; color: #000000; }
.tds-mo-subbar { height: 112px; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; position: relative; }
.tds-mo-icon-btn { width: 64px; height: 64px; display: inline-flex; align-items: center; justify-content: center; color: #111111; }
.tds-mo-subbar-title { font-size: 34px; font-weight: 700; color: #000000; letter-spacing: -0.03em; }
.tds-mo-event-title { width: 100%; max-width: 720px; margin: 0 auto; padding: 24px 40px; background: #FFFFFF; border-bottom: 1px solid #F1F1F1; }
.tds-mo-event-title h2 { font-size: 28px; font-weight: 700; color: #111111; letter-spacing: -0.03em; line-height: 1.35; word-break: keep-all; }

/* Live MO arcBoxWrap (꼭 확인하세요! 아코디언) */
.tds-notice-section { width: 100%; max-width: 720px; margin: 0 auto; background: #FFFFFF; padding: 28px 40px 60px; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; letter-spacing: -0.025em; }
.tds-notice-card { background: #FFFFFF; }
.tds-notice-head { display: flex; align-items: center; gap: 18px; padding: 14px 0 24px; }
.tds-notice-head-title { font-size: 38px; line-height: 48px; font-weight: 700; color: #000000; letter-spacing: -0.03em; }
.tds-arc-list { list-style: none; border-top: 4px solid #000000; border-bottom: 4px solid #000000; }
.tds-arc-item { border-bottom: 1px solid #9E9E9E; }
.tds-arc-item:last-child { border-bottom: 0; }
.tds-arc-q { width: 100%; background: transparent; border: 0; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 38px 16px; text-align: left; font-family: inherit; font-size: 28px; font-weight: 600; color: #000000; line-height: 1.4; word-break: keep-all; }
.tds-arc-q-text { flex: 1; }
.tds-arc-chevron { flex-shrink: 0; transition: transform 0.18s ease; }
.tds-arc-item.on .tds-arc-chevron { transform: rotate(180deg); }
.tds-arc-a { display: none; padding: 0 20px 38px 28px; color: #5E5E5E; font-size: 23px; line-height: 1.55; word-break: keep-all; }
.tds-arc-item.on .tds-arc-a { display: block; }
.tds-dlist { list-style: none; display: flex; flex-direction: column; gap: 14px; }
.tds-dlist li { position: relative; padding-left: 20px; }
.tds-dlist li::before { content: "-"; position: absolute; left: 0; color: #5E5E5E; }

/* Live MO Exhibition Footer Area (이전/다음 + 기획전 전체보기) */
.tds-mo-footer { width: 100%; max-width: 720px; margin: 0 auto; background: #FFFFFF; border-top: 12px solid #F4F5F7; padding: 0 0 64px; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; color: #111111; }
.tds-mo-related { list-style: none; border-bottom: 1px solid #E8E8E8; margin-bottom: 40px; }
.tds-mo-related li { display: flex; align-items: center; gap: 22px; padding: 30px 40px; border-bottom: 1px solid #EFEFEF; }
.tds-mo-related li:last-child { border-bottom: 0; }
.tds-mo-rel-cat { font-size: 24px; font-weight: 700; color: #767676; flex-shrink: 0; width: 64px; }
.tds-mo-rel-tit { font-size: 25px; font-weight: 500; color: #111111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tds-mo-list-btn-wrap { padding: 0 40px 44px; }
.tds-mo-list-btn { display: flex; align-items: center; justify-content: center; width: 100%; height: 92px; border: 1.5px solid #222222; border-radius: 12px; background: #FFFFFF; color: #111111; font-size: 28px; font-weight: 700; }
.tds-mo-corp { padding: 32px 40px 0; border-top: 1px solid #EFEFEF; font-size: 19px; line-height: 1.65; color: #888888; }
.tds-mo-copy { margin-top: 12px; font-size: 18px; color: #999999; }
`;
  }

  return `
/* === Live shop.tworld.co.kr Exhibition PC Shell (1920px / 1180px inner) === */
.tds-pc-gnb { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; border-bottom: 1px solid #EBEBEB; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; color: #111111; }
.tds-pc-gnb-top { border-bottom: 1px solid #F2F2F2; }
.tds-pc-gnb-top-inner { width: 1180px; max-width: 100%; height: 56px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; }
.tds-pc-logo-wrap { display: flex; align-items: center; gap: 6px; }
.tds-pc-family { display: flex; align-items: center; gap: 22px; font-size: 13px; font-weight: 700; color: #333333; letter-spacing: -0.02em; }
.tds-pc-family-item { display: inline-flex; align-items: center; gap: 4px; color: #333333; }
.tds-pc-family-more { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: #666666; padding-left: 10px; border-left: 1px solid #E5E5E5; }

.tds-pc-gnb-bottom-inner { width: 1180px; max-width: 100%; height: 68px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; }
.tds-pc-1depth-menu { display: flex; align-items: center; gap: 40px; font-size: 20px; font-weight: 700; color: #111111; letter-spacing: -0.03em; }
.tds-pc-1depth-menu .is-active { color: #3617CE; font-weight: 800; }
.tds-pc-my-item { display: inline-flex; align-items: center; gap: 6px; }
.tds-pc-util-icons { display: flex; align-items: center; gap: 22px; color: #111111; }
.tds-pc-util-btn { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; }

.tds-pc-lnb { border-top: 1px solid #EFEFEF; background: #FFFFFF; }
.tds-pc-lnb-inner { width: 1180px; max-width: 100%; height: 54px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; }
.tds-pc-2depth-menu { display: flex; align-items: center; gap: 26px; font-size: 15px; font-weight: 600; color: #222222; letter-spacing: -0.02em; }
.tds-pc-2depth-menu .is-active { color: #3617CE; font-weight: 800; position: relative; padding: 16px 0; border-bottom: 2.5px solid #3617CE; }
.tds-pc-2depth-pills { display: flex; align-items: center; gap: 6px; }
.tds-pc-gnb-pill { background: #F4F5F7; color: #111111; font-size: 12px; font-weight: 600; padding: 6px 13px; border-radius: 20px; letter-spacing: -0.02em; }

.tds-pc-event-title { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; }
.tds-pc-event-title-inner { width: 1180px; max-width: 100%; height: 136px; margin: 0 auto; position: relative; display: flex; align-items: center; justify-content: center; }
.tds-pc-event-title-inner h1 { font-size: 34px; font-weight: 700; color: #000000; letter-spacing: -0.03em; }
.tds-pc-share { position: absolute; right: 0; top: 50%; transform: translateY(-50%); display: inline-flex; align-items: center; gap: 7px; font-size: 14px; color: #555555; font-weight: 500; }

/* Live PC arcBoxWrap (꼭 확인하세요! 아코디언 - shop.tworld.co.kr 실측 CSS) */
.tds-notice-section { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; padding: 56px 0 40px; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; letter-spacing: -0.025em; }
.tds-notice-card { width: 1180px; max-width: 100%; margin: 0 auto; background: #FFFFFF; border: 1px solid #CCCCCC; padding: 29px 39px 59px; }
.tds-notice-head { display: flex; align-items: center; gap: 18px; padding: 30px 0; }
.tds-notice-head-title { font-size: 39px; line-height: 50px; font-weight: 600; color: #000000; letter-spacing: -0.03em; }
.tds-arc-list { list-style: none; border-top: 2px solid #000000; border-bottom: 2px solid #000000; }
.tds-arc-item { border-bottom: 1px solid #9E9E9E; }
.tds-arc-item:last-child { border-bottom: 0; }
.tds-arc-q { width: 100%; background: transparent; border: 0; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 40px 28px; text-align: left; font-family: inherit; font-size: 24px; font-weight: 500; color: #000000; letter-spacing: -0.025em; }
.tds-arc-item.on .tds-arc-q { padding: 40px 28px 28px; }
.tds-arc-q-text { flex: 1; }
.tds-arc-chevron { flex-shrink: 0; transition: transform 0.18s ease; }
.tds-arc-item.on .tds-arc-chevron { transform: rotate(180deg); }
.tds-arc-a { display: none; padding: 0 96px 42px 52px; color: #5E5E5E; font-size: 18px; line-height: 34px; word-break: keep-all; }
.tds-arc-item.on .tds-arc-a { display: block; }
.tds-dlist { list-style: none; display: flex; flex-direction: column; gap: 10px; }
.tds-dlist li { position: relative; padding-left: 15px; }
.tds-dlist li::before { content: "-"; display: inline-block; width: 12px; margin-left: -12px; color: #5E5E5E; }

/* Live PC Exhibition Bottom Nav (이전 기획전 / 다음 기획전 + 목록) */
.tds-pc-bottom-nav { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; padding: 20px 0 64px; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
.tds-pc-rel-grid { width: 1180px; max-width: 100%; margin: 0 auto 36px; display: grid; grid-template-columns: 1fr 1fr; border-top: 1px solid #E5E5E5; border-bottom: 1px solid #E5E5E5; }
.tds-pc-rel-item { display: flex; align-items: center; gap: 20px; padding: 24px 28px; }
.tds-pc-rel-item + .tds-pc-rel-item { border-left: 1px solid #EFEFEF; }
.tds-pc-rel-type { font-size: 13px; font-weight: 700; color: #767676; flex-shrink: 0; width: 72px; }
.tds-pc-rel-info { min-width: 0; }
.tds-pc-rel-tit { font-size: 16px; font-weight: 700; color: #111111; margin-bottom: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tds-pc-rel-sub { font-size: 13px; color: #666666; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tds-pc-list-btn-wrap { width: 1180px; max-width: 100%; margin: 0 auto; text-align: center; }
.tds-pc-list-btn { display: inline-flex; align-items: center; justify-content: center; width: 220px; height: 54px; border: 1px solid #222222; border-radius: 6px; background: #FFFFFF; color: #111111; font-size: 16px; font-weight: 700; }

/* Live PC Footer (2026 실제 shop.tworld.co.kr footer) */
.tds-pc-footer { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; border-top: 1px solid #E4E4E4; padding: 34px 0 46px; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; color: #767676; }
.tds-pc-footer-inner { width: 1180px; max-width: 100%; margin: 0 auto; position: relative; }
.tds-pc-footer-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 32px; padding-bottom: 24px; border-bottom: 1px solid #E4E4E4; margin-bottom: 22px; }
.tds-pc-footer-links { flex: 1; display: flex; flex-direction: column; gap: 10px; }
.tds-pc-footer-link-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; font-size: 13px; color: #333333; letter-spacing: -0.03em; line-height: 1.5; }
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

.tds-pc-footer-meta { font-size: 12px; line-height: 1.85; color: #767676; letter-spacing: -0.025em; }
.tds-pc-footer-meta-btn { display: inline-block; border: 1px solid #CCCCCC; background: #FFFFFF; color: #555555; font-size: 11px; padding: 0 8px; margin-left: 8px; line-height: 20px; }
.tds-pc-footer-copy { margin-top: 12px; font-size: 12px; color: #888888; letter-spacing: 0.01em; }
`;
}

function noticeIconSvg(size = 50) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="25" cy="25" r="23" stroke="#000000" stroke-width="2.6"/><rect x="23.2" y="12.5" width="3.6" height="16.5" rx="1.8" fill="#000000"/><circle cx="25" cy="35" r="2.3" fill="#000000"/></svg>`;
}

function chevronSvg(w = 24, h = 14) {
  return `<svg class="tds-arc-chevron" width="${w}" height="${h}" viewBox="0 0 24 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 2L12 12L22 2" stroke="#111111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function shareIconSvg(size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="18" cy="5" r="2.5" stroke="#333333" stroke-width="1.8"/><circle cx="6" cy="12" r="2.5" stroke="#333333" stroke-width="1.8"/><circle cx="18" cy="19" r="2.5" stroke="#333333" stroke-width="1.8"/><path d="M8.3 10.8L15.7 6.2M8.3 13.2L15.7 17.8" stroke="#333333" stroke-width="1.8"/></svg>`;
}

export function buildTdsGnbHtml({ isMobile, eventTitle }) {
  const safeTitle = escapeHtml(eventTitle || 'T 다이렉트샵 기획전');
  if (isMobile) {
    return `
  <header class="tds-mo-gnb" data-section="tds-gnb">
    <div class="tds-mo-subbar">
      <span class="tds-mo-icon-btn" aria-label="이전 페이지로 돌아가기">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 4L7 12L15 20" stroke="#111111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </span>
      <span class="tds-mo-subbar-title">기획전</span>
      <span class="tds-mo-icon-btn" aria-label="공유하기">${shareIconSvg(34)}</span>
    </div>
  </header>
  <div class="tds-mo-event-title" data-section="tds-event-title">
    <h2>${safeTitle}</h2>
  </div>`;
  }

  return `
  <header class="tds-pc-gnb" data-section="tds-gnb">
    <div class="tds-pc-gnb-top">
      <div class="tds-pc-gnb-top-inner">
        <div class="tds-pc-logo-wrap">
          <svg width="96" height="26" viewBox="0 0 96 26" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 4H21V8.4H14.5V23H9.5V8.4H3V4Z" fill="#3617CE"/>
            <text x="24" y="20" font-family="Pretendard, Apple SD Gothic Neo, sans-serif" font-size="18" font-weight="800" fill="#111111" letter-spacing="-0.6">world</text>
          </svg>
        </div>
        <div class="tds-pc-family">
          <span class="tds-pc-family-item"><strong style="color:#3617CE;">T</strong> 우주</span>
          <span class="tds-pc-family-item"><strong style="color:#3617CE;">T</strong> roaming</span>
          <span class="tds-pc-family-item"><strong style="color:#3617CE;">T</strong> membership</span>
          <span class="tds-pc-family-more">family site ▾</span>
        </div>
      </div>
    </div>
    <div class="tds-pc-gnb-bottom-inner">
      <nav class="tds-pc-1depth-menu">
        <span>상품서비스</span>
        <span class="is-active">T 다이렉트샵</span>
        <span>혜택</span>
        <span>고객지원</span>
        <span class="tds-pc-my-item">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="8.5" r="3.8" stroke="#111111" stroke-width="2"/><path d="M5 20C5.8 16.4 8.5 14.5 12 14.5C15.5 14.5 18.2 16.4 19 20" stroke="#111111" stroke-width="2" stroke-linecap="round"/></svg>
          MY
        </span>
      </nav>
      <div class="tds-pc-util-icons">
        <span class="tds-pc-util-btn" title="로그인">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="8" r="3.5" stroke="#111111" stroke-width="1.8"/><path d="M5.5 19.5C6.3 16.2 8.8 14.5 12 14.5C15.2 14.5 17.7 16.2 18.5 19.5" stroke="#111111" stroke-width="1.8" stroke-linecap="round"/></svg>
        </span>
        <span class="tds-pc-util-btn" title="검색">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="10.8" cy="10.8" r="6.8" stroke="#111111" stroke-width="1.9"/><path d="M16 16L20.5 20.5" stroke="#111111" stroke-width="1.9" stroke-linecap="round"/></svg>
        </span>
        <span class="tds-pc-util-btn" title="전체메뉴">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3.5 6.5H20.5M3.5 12H20.5M3.5 17.5H20.5" stroke="#111111" stroke-width="1.9" stroke-linecap="round"/></svg>
        </span>
      </div>
    </div>
    <div class="tds-pc-lnb">
      <div class="tds-pc-lnb-inner">
        <nav class="tds-pc-2depth-menu">
          <span>휴대폰</span>
          <span>인터넷/B tv</span>
          <span>USIM/eSIM</span>
          <span>갤럭시 브랜드관</span>
          <span>Apple 브랜드관</span>
          <span>액세서리</span>
          <span>휴대폰 지원금</span>
          <span class="is-active">기획전</span>
        </nav>
        <div class="tds-pc-2depth-pills">
          <span class="tds-pc-gnb-pill">장바구니 ›</span>
          <span class="tds-pc-gnb-pill">티다 웰컴북 ›</span>
          <span class="tds-pc-gnb-pill">티다 가이드북 ›</span>
        </div>
      </div>
    </div>
  </header>
  <div class="tds-pc-event-title" data-section="tds-event-title">
    <div class="tds-pc-event-title-inner">
      <h1>${safeTitle}</h1>
      <span class="tds-pc-share">${shareIconSvg(18)} 공유하기</span>
    </div>
  </div>`;
}

export function buildTdsNoticeHtml({ specText, isMobile = false }) {
  const groups = extractNoticeGroupsFromSpec(specText);
  const iconSize = isMobile ? 48 : 50;
  const chevW = isMobile ? 28 : 24;
  const chevH = isMobile ? 16 : 14;

  const groupsHtml = groups
    .map(
      (g, idx) => `
        <li class="tds-arc-item${idx === 0 ? ' on' : ''}">
          <button type="button" class="tds-arc-q" onclick="this.parentElement.classList.toggle('on')">
            <span class="tds-arc-q-text">ㆍ${escapeHtml(g.title)}</span>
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
      <div class="tds-notice-head">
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
    return `
  <footer class="tds-mo-footer" data-section="tds-footer">
    <ul class="tds-mo-related">
      <li><span class="tds-mo-rel-cat">이전</span><span class="tds-mo-rel-tit">iPhone 17 Pro &amp; iPhone Air &amp; iPhone 17</span></li>
      <li><span class="tds-mo-rel-cat">다음</span><span class="tds-mo-rel-tit">OTT와 비교할수록 결론은 B tv+ max!</span></li>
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
  <div class="tds-pc-bottom-nav" data-section="tds-bottom-nav">
    <div class="tds-pc-rel-grid">
      <div class="tds-pc-rel-item">
        <span class="tds-pc-rel-type">이전 기획전</span>
        <div class="tds-pc-rel-info">
          <div class="tds-pc-rel-tit">iPhone 17 Pro &amp; iPhone Air &amp; iPhone 17</div>
          <div class="tds-pc-rel-sub">기다림은 짧게, 혜택은 특별하게, T 다이렉트샵</div>
        </div>
      </div>
      <div class="tds-pc-rel-item">
        <span class="tds-pc-rel-type">다음 기획전</span>
        <div class="tds-pc-rel-info">
          <div class="tds-pc-rel-tit">OTT와 비교할수록 결론은 B tv+ max!</div>
          <div class="tds-pc-rel-sub">동시시청! 콘텐츠! 가성비! max! 신규 출시</div>
        </div>
      </div>
    </div>
    <div class="tds-pc-list-btn-wrap">
      <span class="tds-pc-list-btn">목록</span>
    </div>
  </div>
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
 * 생성된 이벤트 페이지 HTML에 실제 T 다이렉트샵 GNB / 유의사항 아코디언 / Footer를 결합합니다.
 */
export function composeWithTdsComponents(
  rawHtml,
  {
    canvasWidth = 1920,
    layoutMode = 'pc-full',
    specText = '',
    eventTitle = '',
    includeGnb = true,
    includeNotice = true,
    includeFooter = true,
  } = {}
) {
  if (!rawHtml || typeof rawHtml !== 'string') return rawHtml;

  const isMobile = Number(canvasWidth) < 1000;
  const isPcBoxed = !isMobile && layoutMode === 'pc-boxed';
  const resolvedTitle = eventTitle || extractEventTitleFromSpec(specText);

  let html = rawHtml
    .replace(/<!--TDS_SHELL_STYLE_START-->[\s\S]*?<!--TDS_SHELL_STYLE_END-->/g, '')
    .replace(/<!--TDS_GNB_START-->[\s\S]*?<!--TDS_GNB_END-->/g, '')
    .replace(/<!--TDS_NOTICE_START-->[\s\S]*?<!--TDS_NOTICE_END-->/g, '')
    .replace(/<!--TDS_FOOTER_START-->[\s\S]*?<!--TDS_FOOTER_END-->/g, '')
    .replace(/<!--TDS_STAGE_OPEN--><div class="tds-event-stage[^"]*">/g, '')
    .replace(/<\/div><!--TDS_STAGE_CLOSE-->/g, '');

  const hideBodyNoticeCss = includeNotice
    ? '.ev-notice, [data-section^="notice"] { display: none !important; }'
    : '';

  const layoutOverrideCss = isMobile
    ? `.ev-page { max-width: 720px !important; }
.tds-event-stage, .ev-boxed-wrap { width: 100% !important; max-width: 720px !important; margin: 0 auto !important; }
.ev-inner { width: 100% !important; max-width: 720px !important; padding-left: 40px !important; padding-right: 40px !important; box-sizing: border-box !important; }`
    : isPcBoxed
    ? `html, body, .ev-page { background: #FFFFFF !important; }
.tds-event-stage { width: 1180px !important; max-width: 1180px !important; margin-left: auto !important; margin-right: auto !important; overflow: hidden !important; box-sizing: border-box !important; }
.tds-event-stage > *,
.ev-boxed-wrap { width: 100% !important; max-width: 1180px !important; margin-left: auto !important; margin-right: auto !important; overflow: hidden !important; box-sizing: border-box !important; }
.ev-boxed-wrap > header,
.ev-boxed-wrap > section,
.tds-event-stage > header,
.tds-event-stage > section { width: 100% !important; max-width: 1180px !important; margin-left: auto !important; margin-right: auto !important; box-sizing: border-box !important; }
.ev-inner { width: 100% !important; max-width: 1180px !important; padding-left: 60px !important; padding-right: 60px !important; box-sizing: border-box !important; }`
    : `.tds-event-stage, .ev-boxed-wrap { width: 100% !important; max-width: 1920px !important; margin-left: auto !important; margin-right: auto !important; }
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
  if (includeNotice) {
    bottomBlocks.push(`<!--TDS_NOTICE_START-->${buildTdsNoticeHtml({ specText, isMobile })}<!--TDS_NOTICE_END-->`);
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
