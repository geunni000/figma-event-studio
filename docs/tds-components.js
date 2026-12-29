/**
 * T 다이렉트샵(TDS V2.0) 공식 레이아웃 컴포넌트 빌더
 * - PC GNB (1920×186, 1180 중앙 정렬) / MO GNB (720×180)
 * - PC/MO EventTitle (기획전명 + 공유하기)
 * - PC/MO 공식 유의사항 (꼭 확인하세요! · 2px 블랙 구분선 + 대시 리스트)
 * - TWD_PC_Footer (1920×319, 약관/Family Site/인증마크/SKT·PS&M 사업자정보) / MO Footer (720)
 *
 * 외부 이미지 URL 없이 순수 HTML/CSS + 간결한 SVG만 사용해
 * 웹 퍼블리싱 및 피그마 붙여넣기(SVG/플러그인 JSON) 시 깨짐 없이 완벽하게 변환됩니다.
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

  const items = [];
  let inNoticeSection = false;
  for (const line of lines) {
    if (line.startsWith('## ')) {
      const heading = line.replace(/^##\s*/, '');
      inNoticeSection = /(유의|확인|안내|주의|notice)/i.test(heading);
      continue;
    }
    if (inNoticeSection || line.startsWith('[안내/캡션]')) {
      const cleaned = line
        .replace(/^\[(제목|소제목|기획자 메모|안내\/캡션)\]\s*/, '')
        .replace(/^[-•*]\s*/, '')
        .trim();
      if (cleaned && !cleaned.startsWith('#')) {
        items.push(cleaned);
      }
    }
  }

  if (items.length > 0) {
    return [
      {
        title: '이벤트 공통 유의사항',
        items,
      },
    ];
  }

  return [
    {
      title: '이벤트 참여 및 혜택 유의사항',
      items: [
        '본 이벤트는 T 다이렉트샵 공식 온라인 몰을 통해 참여하신 고객님께 적용됩니다.',
        '본 이벤트는 당사 사정에 의해 사전 고지 없이 변경 또는 조기 종료될 수 있습니다.',
        '쿠폰 및 사은품은 한정 수량으로 소진 시 자동 종료되며, 부정한 방법으로 참여 시 혜택 지급이 취소될 수 있습니다.',
        '자세한 문의는 T 다이렉트샵 고객센터(1599-0111 / SKT 휴대폰 1525)로 연락해 주세요.',
      ],
    },
  ];
}

export function buildTdsShellCss(isMobile) {
  if (isMobile) {
    return `
/* === TDS V2.0 Official MO Shell Components (720px) === */
.tds-mo-gnb { width: 100%; max-width: 720px; margin: 0 auto; background: #FFFFFF; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; color: #111111; }
.tds-mo-gnb-top { height: 90px; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #EFEFEF; }
.tds-mo-gnb-brand { display: flex; align-items: center; gap: 14px; font-size: 22px; font-weight: 800; letter-spacing: -0.02em; color: #111111; }
.tds-mo-gnb-brand .tds-brand-sep { width: 1px; height: 18px; background: #D8D8D8; display: inline-block; }
.tds-mo-gnb-brand .tds-brand-accent { color: #3617CE; }
.tds-mo-gnb-icons { display: flex; align-items: center; gap: 20px; font-size: 24px; color: #222222; }
.tds-mo-gnb-nav { height: 90px; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #EFEFEF; font-size: 24px; font-weight: 500; color: #5E5E5E; letter-spacing: -0.03em; }
.tds-mo-gnb-nav .is-active { color: #3617CE; font-weight: 800; }
.tds-mo-event-title { width: 100%; max-width: 720px; margin: 0 auto; height: 112px; padding: 0 40px; background: #FFFFFF; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #EFEFEF; }
.tds-mo-event-title h2 { font-size: 30px; font-weight: 700; color: #000000; letter-spacing: -0.03em; }
.tds-mo-share { font-size: 20px; color: #5E5E5E; display: inline-flex; align-items: center; gap: 6px; }

.tds-notice-section { width: 100%; max-width: 720px; margin: 0 auto; background: #FFFFFF; padding: 40px 0 0; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
.tds-notice-card { background: #FFFFFF; border-top: 1px solid #CCCCCC; border-bottom: 1px solid #CCCCCC; padding: 56px 40px; }
.tds-notice-head { display: flex; align-items: center; gap: 18px; padding-bottom: 28px; border-bottom: 2px solid #000000; margin-bottom: 40px; }
.tds-notice-icon { width: 46px; height: 46px; border-radius: 50%; border: 2.5px solid #000000; display: flex; align-items: center; justify-content: center; font-size: 26px; font-weight: 900; color: #000000; flex-shrink: 0; }
.tds-notice-head-title { font-size: 38px; font-weight: 700; color: #000000; letter-spacing: -0.04em; }
.tds-notice-group { padding-bottom: 40px; border-bottom: 2px solid #000000; }
.tds-notice-group-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 26px; }
.tds-notice-group-title { display: flex; align-items: center; gap: 12px; font-size: 28px; font-weight: 700; color: #000000; letter-spacing: -0.04em; }
.tds-notice-bullet-sq { width: 7px; height: 7px; background: #000000; display: inline-block; flex-shrink: 0; }
.tds-notice-arrow { font-size: 22px; color: #000000; font-weight: 700; }
.tds-notice-items { list-style: none; display: flex; flex-direction: column; gap: 16px; padding-left: 16px; }
.tds-notice-items li { position: relative; padding-left: 18px; font-size: 22px; line-height: 1.48; color: #5E5E5E; letter-spacing: -0.02em; word-break: keep-all; }
.tds-notice-items li::before { content: "-"; position: absolute; left: 0; color: #5E5E5E; }

.tds-mo-footer { width: 100%; max-width: 720px; margin: 0 auto; background: #F8F8FA; border-top: 1px solid #E4E4E4; padding: 48px 40px 64px; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; color: #666666; }
.tds-mo-footer-links { display: flex; flex-wrap: wrap; gap: 12px 18px; font-size: 20px; color: #333333; margin-bottom: 28px; padding-bottom: 24px; border-bottom: 1px solid #E4E4E4; }
.tds-mo-footer-links strong { color: #000000; font-weight: 800; }
.tds-mo-footer-info { font-size: 18px; line-height: 1.65; color: #888888; letter-spacing: -0.02em; margin-bottom: 18px; word-break: keep-all; }
.tds-mo-footer-copy { font-size: 16px; color: #999999; letter-spacing: 0.01em; }
`;
  }

  return `
/* === TDS V2.0 Official PC Shell Components (1920px / 1180px inner) === */
.tds-pc-gnb { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; border-bottom: 1px solid #EFEFEF; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; color: #111111; }
.tds-pc-gnb-util { border-bottom: 1px solid #EFEFEF; }
.tds-pc-gnb-util-inner { width: 1180px; max-width: 100%; height: 60px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; }
.tds-pc-logo-t { font-size: 28px; font-weight: 900; color: #3617CE; letter-spacing: -0.04em; line-height: 1; }
.tds-pc-family { display: flex; align-items: center; gap: 22px; font-size: 13px; font-weight: 700; color: #444444; }
.tds-pc-gnb-1depth { width: 1180px; max-width: 100%; height: 72px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; }
.tds-pc-1depth-menu { display: flex; align-items: center; gap: 38px; font-size: 20px; font-weight: 800; color: #000000; letter-spacing: -0.02em; }
.tds-pc-1depth-menu .is-active { color: #3617CE; }
.tds-pc-1depth-icons { display: flex; align-items: center; gap: 28px; font-size: 14px; font-weight: 600; color: #222222; }
.tds-pc-gnb-2depth { border-top: 1px solid #EFEFEF; }
.tds-pc-gnb-2depth-inner { width: 1180px; max-width: 100%; height: 54px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; }
.tds-pc-2depth-menu { display: flex; align-items: center; gap: 30px; font-size: 16px; font-weight: 600; color: #000000; letter-spacing: -0.02em; }
.tds-pc-2depth-menu .is-active { color: #3617CE; font-weight: 800; }
.tds-pc-2depth-pills { display: flex; align-items: center; gap: 6px; }
.tds-pc-gnb-pill { background: #F2F2F2; color: #000000; font-size: 12px; font-weight: 600; padding: 6px 14px; border-radius: 20px; letter-spacing: -0.02em; }

.tds-pc-event-title { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; }
.tds-pc-event-title-inner { width: 1180px; max-width: 100%; height: 140px; margin: 0 auto; position: relative; display: flex; align-items: center; justify-content: center; }
.tds-pc-event-title-inner h2 { font-size: 34px; font-weight: 700; color: #000000; letter-spacing: -0.03em; }
.tds-pc-share { position: absolute; right: 0; top: 50%; transform: translateY(-50%); display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: #5E5E5E; font-weight: 500; }

.tds-notice-section { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; padding: 60px 0 80px; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
.tds-notice-card { width: 1180px; max-width: 100%; margin: 0 auto; background: #FFFFFF; border: 1px solid #CCCCCC; padding: 60px 41px; }
.tds-notice-head { display: flex; align-items: center; gap: 20px; padding-bottom: 30px; border-bottom: 2px solid #000000; margin-bottom: 44px; }
.tds-notice-icon { width: 48px; height: 48px; border-radius: 50%; border: 2.5px solid #000000; display: flex; align-items: center; justify-content: center; font-size: 26px; font-weight: 900; color: #000000; flex-shrink: 0; }
.tds-notice-head-title { font-size: 36px; font-weight: 700; color: #000000; letter-spacing: -0.04em; }
.tds-notice-group { padding: 0 32px 44px 40px; border-bottom: 2px solid #000000; }
.tds-notice-group-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; }
.tds-notice-group-title { display: flex; align-items: center; gap: 10px; font-size: 24px; font-weight: 700; color: #000000; letter-spacing: -0.04em; }
.tds-notice-bullet-sq { width: 5px; height: 5px; background: #000000; display: inline-block; flex-shrink: 0; }
.tds-notice-arrow { font-size: 18px; color: #000000; font-weight: 700; }
.tds-notice-items { list-style: none; display: flex; flex-direction: column; gap: 14px; }
.tds-notice-items li { position: relative; padding-left: 16px; font-size: 17px; line-height: 1.48; color: #5E5E5E; letter-spacing: -0.02em; word-break: keep-all; }
.tds-notice-items li::before { content: "-"; position: absolute; left: 0; color: #5E5E5E; }

.tds-pc-footer { width: 100%; max-width: 1920px; margin: 0 auto; background: #FFFFFF; border-top: 1px solid #E4E4E4; padding: 28px 0 36px; font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; color: #888888; }
.tds-pc-footer-inner { width: 1180px; max-width: 100%; margin: 0 auto; }
.tds-pc-footer-top { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 22px; border-bottom: 1px solid #E4E4E4; margin-bottom: 20px; }
.tds-pc-footer-links { display: flex; flex-direction: column; gap: 8px; }
.tds-pc-footer-link-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 13px; color: #333333; letter-spacing: -0.03em; }
.tds-pc-footer-link-row strong { font-weight: 800; color: #000000; }
.tds-pc-footer-link-row .sep { color: #D8D8D8; }
.tds-pc-footer-btns { display: flex; align-items: center; gap: 6px; margin-top: 10px; }
.tds-pc-footer-btn { background: #FFFFFF; border: 1px solid #CCCCCC; color: #333333; font-size: 12px; padding: 5px 10px; }
.tds-pc-footer-right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.tds-pc-footer-eng-row { display: flex; gap: 4px; }
.tds-pc-footer-eng { background: #3B394F; color: #FFFFFF; font-size: 12px; font-weight: 700; padding: 9px 14px; }
.tds-pc-footer-family { width: 170px; height: 38px; border: 1px solid #CCCCCC; background: #FFFFFF; color: #333333; font-size: 13px; padding: 0 14px; display: flex; align-items: center; justify-content: space-between; }
.tds-pc-footer-certs { display: flex; align-items: center; gap: 22px; margin-bottom: 18px; font-size: 11px; color: #757575; }
.tds-pc-cert-badge { border: 1px solid #E5E7EB; border-radius: 6px; padding: 5px 10px; background: #FAFAFB; font-weight: 600; color: #555555; }
.tds-pc-footer-meta { font-size: 12px; line-height: 1.75; color: #888888; letter-spacing: -0.03em; }
.tds-pc-footer-meta-btn { display: inline-block; border: 1px solid #CCCCCC; background: #FFFFFF; color: #666666; font-size: 11px; padding: 1px 8px; margin-left: 8px; }
.tds-pc-footer-copy { margin-top: 10px; font-size: 12px; color: #888888; letter-spacing: -0.02em; }
`;
}

export function buildTdsGnbHtml({ isMobile, eventTitle }) {
  const safeTitle = escapeHtml(eventTitle || 'T 다이렉트샵 기획전');
  if (isMobile) {
    return `
  <header class="tds-mo-gnb" data-section="tds-gnb">
    <div class="tds-mo-gnb-top">
      <div class="tds-mo-gnb-icons"><span>☰</span></div>
      <div class="tds-mo-gnb-brand">
        <span>T world</span>
        <span class="tds-brand-sep"></span>
        <span class="tds-brand-accent">T 다이렉트샵</span>
      </div>
      <div class="tds-mo-gnb-icons"><span>🛍</span><span>🔍</span></div>
    </div>
    <nav class="tds-mo-gnb-nav">
      <span>휴대폰</span>
      <span>인터넷/IPTV</span>
      <span>다이렉트 플랜</span>
      <span>eSIM</span>
      <span class="is-active">기획전</span>
    </nav>
  </header>
  <div class="tds-mo-event-title" data-section="tds-event-title">
    <h2>${safeTitle}</h2>
    <span class="tds-mo-share">↗ 공유하기</span>
  </div>`;
  }

  return `
  <header class="tds-pc-gnb" data-section="tds-gnb">
    <div class="tds-pc-gnb-util">
      <div class="tds-pc-gnb-util-inner">
        <div class="tds-pc-logo-t">T</div>
        <div class="tds-pc-family">
          <span>T우주</span>
          <span>T로밍</span>
          <span>T멤버십</span>
          <span>▾</span>
        </div>
      </div>
    </div>
    <div class="tds-pc-gnb-1depth">
      <nav class="tds-pc-1depth-menu">
        <span>상품서비스</span>
        <span class="is-active">T 다이렉트샵</span>
        <span>혜택</span>
        <span>고객지원</span>
        <span>MY</span>
      </nav>
      <div class="tds-pc-1depth-icons">
        <span>로그인</span>
        <span>검색</span>
        <span>☰</span>
      </div>
    </div>
    <div class="tds-pc-gnb-2depth">
      <div class="tds-pc-gnb-2depth-inner">
        <nav class="tds-pc-2depth-menu">
          <span>휴대폰 ▾</span>
          <span>인터넷/B tv ▾</span>
          <span>USIM/eSIM ▾</span>
          <span>갤럭시 Z 폴더블8</span>
          <span>액세서리 ▾</span>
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
      <h2>${safeTitle}</h2>
      <span class="tds-pc-share">↗ 공유하기</span>
    </div>
  </div>`;
}

export function buildTdsNoticeHtml({ specText }) {
  const groups = extractNoticeGroupsFromSpec(specText);
  return `
  <section class="tds-notice-section" data-section="tds-notice">
    <div class="tds-notice-card">
      <div class="tds-notice-head">
        <div class="tds-notice-icon">!</div>
        <h2 class="tds-notice-head-title">꼭 확인하세요!</h2>
      </div>
      ${groups
        .map(
          (g) => `
      <div class="tds-notice-group">
        <div class="tds-notice-group-head">
          <h3 class="tds-notice-group-title"><span class="tds-notice-bullet-sq"></span>${escapeHtml(g.title)}</h3>
          <span class="tds-notice-arrow">⌃</span>
        </div>
        <ul class="tds-notice-items">
          ${g.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
      </div>`
        )
        .join('')}
    </div>
  </section>`;
}

export function buildTdsFooterHtml({ isMobile }) {
  if (isMobile) {
    return `
  <footer class="tds-mo-footer" data-section="tds-footer">
    <div class="tds-mo-footer-links">
      <span>T direct shop 이용약관</span>
      <span>이용약관</span>
      <strong>개인정보 처리방침</strong>
      <strong>개인정보 이용내역</strong>
      <span>프라이버시 센터</span>
      <span>고객지원</span>
    </div>
    <div class="tds-mo-footer-info">
      에스케이텔레콤㈜ 서울특별시 중구 을지로 65 | 대표이사/사장 : 유영상 | 사업자등록번호 : 104-81-37225<br />
      피에스앤마케팅㈜ 수탁운영업체 : 서울특별시 마포구 마포대로 144 | 사업자등록번호 : 104-86-20016<br />
      모바일 구매/T 기프트 고객센터 : 1599-0111(유료) / 1525(SKT 무료)
    </div>
    <div class="tds-mo-footer-copy">COPYRIGHT © SK TELECOM CO., LTD. ALL RIGHTS RESERVED.</div>
  </footer>`;
  }

  return `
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
            <span>분쟁처리절차</span><span class="sep">|</span>
            <span>온라인 제휴</span>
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
          </div>
        </div>
        <div class="tds-pc-footer-right">
          <div class="tds-pc-footer-eng-row">
            <span class="tds-pc-footer-eng">T direct shop English</span>
            <span class="tds-pc-footer-eng">English ›</span>
          </div>
          <div class="tds-pc-footer-family">
            <span>Family Site</span>
            <span>▾</span>
          </div>
        </div>
      </div>
      <div class="tds-pc-footer-certs">
        <span class="tds-pc-cert-badge">NCSI 국가고객만족도 27년 연속 1위</span>
        <span class="tds-pc-cert-badge">KS-SQI 한국서비스품질지수 25년 연속 1위</span>
        <span class="tds-pc-cert-badge">KCSI 한국산업고객만족도 27년 연속 1위</span>
        <span class="tds-pc-cert-badge">공식인증대리점</span>
        <span class="tds-pc-cert-badge">KCP 안심거래</span>
      </div>
      <div class="tds-pc-footer-meta">
        <div>에스케이텔레콤㈜ 서울특별시 중구 을지로 65 &nbsp;&nbsp; 대표이사/사장 : 유영상 &nbsp;&nbsp; 사업자등록번호 : 104-81-37225 &nbsp;&nbsp; 판매허가번호 : 중구 02923호 <span class="tds-pc-footer-meta-btn">사업자정보확인</span></div>
        <div>피에스앤마케팅㈜ 수탁운영업체 : 서울특별시 마포구 마포대로 144(공덕동, 마포티타운) &nbsp;&nbsp; 사장 : 이중호 &nbsp;&nbsp; 사업자등록번호 : 104-86-20016 &nbsp;&nbsp; 판매허가번호 : 2020-서울마포-1276 <span class="tds-pc-footer-meta-btn">사업자정보확인</span></div>
        <div>모바일 구매/T 기프트 고객센터 : 국번없이 1599-0111(유료/유선·타사 고객) 또는 1525(무료/SK텔레콤 휴대폰) &nbsp;&nbsp; 상담시간 평일 09:00~20:00, 토요일 10:00~20:00</div>
        <div>액세서리 고객센터 : 02-6731-0090 &nbsp;&nbsp; 상담시간 평일 09:00~18:00 (점심시간 12:00~13:00) (주말/공휴일 휴무)</div>
      </div>
      <div class="tds-pc-footer-copy">COPYRIGHT © SK TELECOM CO., LTD. ALL RIGHTS RESERVED.</div>
    </div>
  </footer>`;
}

/**
 * 생성된 이벤트 페이지 HTML에 TDS 공식 GNB / 유의사항 / Footer를 깔끔하게 결합합니다.
 * - 이미 삽입된 TDS 블록이 있으면 먼저 제거한 뒤 최신 옵션으로 재결합(중복 방지 & 실시간 토글 지원).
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

  // 기존에 삽입된 TDS 컴포넌트 마커 제거 (토글 시 깔끔하게 재조립)
  let html = rawHtml
    .replace(/<!--TDS_SHELL_STYLE_START-->[\s\S]*?<!--TDS_SHELL_STYLE_END-->/g, '')
    .replace(/<!--TDS_GNB_START-->[\s\S]*?<!--TDS_GNB_END-->/g, '')
    .replace(/<!--TDS_NOTICE_START-->[\s\S]*?<!--TDS_NOTICE_END-->/g, '')
    .replace(/<!--TDS_FOOTER_START-->[\s\S]*?<!--TDS_FOOTER_END-->/g, '')
    .replace(/<!--TDS_STAGE_OPEN--><div class="tds-event-stage[^"]*">/g, '')
    .replace(/<\/div><!--TDS_STAGE_CLOSE-->/g, '');

  // 공식 TDS 유의사항이 켜져 있으면 로컬 생성기/AI의 중복 유의사항 섹션 숨김 처리
  const hideBodyNoticeCss = includeNotice
    ? '.ev-notice, [data-section^="notice"] { display: none !important; }'
    : '';

  // PC 1920 풀배경 <-> 1180 박스형 및 MO 720 자동 변환 안전 보정 (AI 재호출 없이 즉시 전환)
  // 1180 박스형일 때는 KV(header) 포함 모든 이벤트 섹션이 1180px 안에 들어가고 바깥 여백은 #FFFFFF로 고정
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
    bottomBlocks.push(`<!--TDS_NOTICE_START-->${buildTdsNoticeHtml({ specText })}<!--TDS_NOTICE_END-->`);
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
