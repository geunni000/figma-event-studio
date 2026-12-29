/**
 * T 다이렉트샵(shop.tworld.co.kr/exhibition) 실무급 섹션 모듈 렌더러
 * - AI가 생성한 Blueprint JSON + Gemini AI 생성 이미지(KV / Feature)를 픽셀 단위 완성도로 조립
 * - 3가지 KV 히어로 레이아웃 (split-studio | centered-immersive | editorial-poster)
 * - 6가지 실무 모듈 (bento-benefits, product-receipts, coupon-tickets, event-banner, steps-guide)
 * - 단일 반응형 HTML/CSS (PC 1920/1180 + MO 720 자동 변환)
 */

function esc(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderTwoTone(title = '', highlightWord = '') {
  const safeTitle = esc(title);
  if (highlightWord && title.includes(highlightWord)) {
    const safeWord = esc(highlightWord);
    return safeTitle.replace(safeWord, `<span class="m-accent">${safeWord}</span>`);
  }
  const words = title.trim().split(/\s+/);
  if (words.length <= 2) return safeTitle;
  const split = Math.ceil(words.length / 2);
  return `${esc(words.slice(0, split).join(' '))} <span class="m-accent">${esc(words.slice(split).join(' '))}</span>`;
}

function fallbackKvSvg(primary = '#3617CE', accent = '#FF404E') {
  return `<svg class="m-kv-svg" viewBox="0 0 420 340" width="420" height="340" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="mKvGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.82"/>
        <stop offset="60%" stop-color="${esc(primary)}" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="${esc(primary)}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="mStarA" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#BAE6FD"/>
        <stop offset="50%" stop-color="#3B82F6"/>
        <stop offset="100%" stop-color="${esc(primary)}"/>
      </linearGradient>
      <linearGradient id="mCube" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="#C7D2FE" stop-opacity="0.68"/>
      </linearGradient>
    </defs>
    <circle cx="210" cy="175" r="150" fill="url(#mKvGlow)"/>
    <path d="M122 214 L210 172 L298 214 L270 296 L210 322 L150 296 Z" fill="url(#mCube)" stroke="rgba(255,255,255,0.9)" stroke-width="2"/>
    <path d="M210 172 L210 322" stroke="rgba(54,23,206,0.28)" stroke-width="2"/>
    <path d="M236 28 C242 94 262 120 326 132 C262 144 242 170 236 236 C230 170 210 144 146 132 C210 120 230 94 236 28 Z" fill="url(#mStarA)"/>
    <path d="M126 76 C129 102 138 112 164 118 C138 124 129 134 126 160 C123 134 114 124 88 118 C114 112 123 102 126 76 Z" fill="#67E8F9"/>
    <path d="M148 158 C152 190 163 202 194 210 C163 218 152 230 148 262 C144 230 133 218 102 210 C133 202 144 190 148 158 Z" fill="${esc(accent)}"/>
  </svg>`;
}

function fallbackProductSvg(name = '', idx = 0, primary = '#3617CE', accent = '#FF404E') {
  const lower = name.toLowerCase();
  const isPhone = /(galaxy|iphone|폰|폴드|플립|울트라|프로|ultra|pro|fold|flip|단말|워치|버즈)/i.test(lower);
  const isBeauty = /(크림|앰플|세럼|마스크|쿠션|립|토너|뷰티|향수)/i.test(lower);
  const colors = [primary, '#007EFF', accent, '#7F6BE1'];
  const c = colors[idx % colors.length];

  if (isPhone) {
    return `<svg viewBox="0 0 180 180" width="164" height="164" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="90" cy="162" rx="50" ry="9" fill="rgba(15,23,42,0.14)"/>
      <rect x="47" y="14" width="86" height="144" rx="20" fill="#151823" stroke="#3B4259" stroke-width="2.5"/>
      <rect x="53" y="20" width="74" height="132" rx="14" fill="url(#mpGrad${idx})"/>
      <defs>
        <linearGradient id="mpGrad${idx}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${esc(c)}"/>
          <stop offset="52%" stop-color="#1E293B"/>
          <stop offset="100%" stop-color="#93C5FD"/>
        </linearGradient>
      </defs>
      <rect x="76" y="27" width="28" height="5" rx="2.5" fill="rgba(255,255,255,0.45)"/>
      <circle cx="90" cy="86" r="24" fill="rgba(255,255,255,0.16)"/>
      <path d="M90 65 C92 78 96 84 109 86 C96 88 92 94 90 107 C88 94 84 88 71 86 C84 84 88 78 90 65 Z" fill="#FFFFFF" fill-opacity="0.92"/>
    </svg>`;
  }
  if (isBeauty) {
    return `<svg viewBox="0 0 180 180" width="164" height="164" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="90" cy="160" rx="46" ry="9" fill="rgba(15,23,42,0.12)"/>
      <rect x="68" y="24" width="44" height="28" rx="8" fill="#E6DED5"/>
      <rect x="48" y="50" width="84" height="106" rx="24" fill="#FFFFFF" stroke="${esc(c)}" stroke-opacity="0.24" stroke-width="2"/>
      <rect x="64" y="84" width="52" height="36" rx="10" fill="${esc(c)}" fill-opacity="0.14"/>
      <circle cx="90" cy="102" r="11" fill="${esc(c)}"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 180 180" width="164" height="164" fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="90" cy="160" rx="50" ry="9" fill="rgba(15,23,42,0.14)"/>
    <rect x="40" y="54" width="100" height="96" rx="24" fill="url(#mgGrad${idx})"/>
    <defs>
      <linearGradient id="mgGrad${idx}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${esc(c)}"/>
        <stop offset="100%" stop-color="${esc(accent)}"/>
      </linearGradient>
    </defs>
    <rect x="82" y="54" width="16" height="96" fill="rgba(255,255,255,0.34)"/>
    <rect x="40" y="92" width="100" height="16" fill="rgba(255,255,255,0.34)"/>
    <circle cx="77" cy="43" r="14" stroke="${esc(c)}" stroke-width="7" fill="none"/>
    <circle cx="103" cy="43" r="14" stroke="${esc(c)}" stroke-width="7" fill="none"/>
  </svg>`;
}

function renderHeroSection(hero = {}, theme = {}, images = {}) {
  const style = hero.heroStyle || theme.heroStyle || 'split-studio';
  const kvImg = images.kv || null;
  const badges = Array.isArray(hero.badges) ? hero.badges.slice(0, 3) : [];

  // 1) 풀블리드 몰입형 포스터 (AI KV 이미지가 배경 전체를 장악하고 선명한 스크림 위에 타이포)
  if (style === 'centered-immersive' && kvImg) {
    return `
      <header class="m-hero m-hero-immersive" data-section="hero">
        <img class="m-hero-bg-img" src="${kvImg}" alt="Key Visual" />
        <div class="m-hero-scrim"></div>
        <div class="ev-inner m-hero-immersive-inner">
          ${hero.eyebrow ? `<div class="m-hero-badge">✦ ${esc(hero.eyebrow)}</div>` : ''}
          <h1 class="m-hero-title">
            ${hero.titleLine1 ? `<span class="m-hero-t1">${esc(hero.titleLine1)}</span>` : ''}
            <span class="m-hero-t2">${esc(hero.titleHighlight || hero.title || 'SPECIAL PROMOTION')}</span>
          </h1>
          ${hero.subtitle ? `<p class="m-hero-sub">${esc(hero.subtitle)}</p>` : ''}
          <div class="m-hero-pills">
            ${hero.period ? `<span class="m-hero-pill">${esc(hero.period)}</span>` : ''}
            ${badges.map((b) => `<span class="m-hero-pill">${esc(b)}</span>`).join('')}
          </div>
          ${hero.ctaText ? `<a class="m-cta-primary" href="#event-cta">${esc(hero.ctaText)} ›</a>` : ''}
        </div>
      </header>`;
  }

  // 2) 에디토리얼 포스터형 (상단 초대형 타이포 + 하단 와이드 AI 아트 비주얼 프레임)
  if (style === 'editorial-poster') {
    return `
      <header class="m-hero m-hero-editorial" data-section="hero">
        <div class="ev-inner">
          <div class="m-hero-center">
            ${hero.eyebrow ? `<div class="m-hero-badge">✦ ${esc(hero.eyebrow)}</div>` : ''}
            <h1 class="m-hero-title">
              ${hero.titleLine1 ? `<span class="m-hero-t1">${esc(hero.titleLine1)}</span>` : ''}
              <span class="m-hero-t2">${esc(hero.titleHighlight || hero.title || 'SPECIAL PROMOTION')}</span>
            </h1>
            ${hero.subtitle ? `<p class="m-hero-sub">${esc(hero.subtitle)}</p>` : ''}
            <div class="m-hero-pills">
              ${hero.period ? `<span class="m-hero-pill">${esc(hero.period)}</span>` : ''}
              ${badges.map((b) => `<span class="m-hero-pill">${esc(b)}</span>`).join('')}
            </div>
            ${hero.ctaText ? `<a class="m-cta-primary" href="#event-cta">${esc(hero.ctaText)} ›</a>` : ''}
          </div>
          <div class="m-hero-poster-frame">
            ${kvImg ? `<img class="m-hero-poster-img" src="${kvImg}" alt="Key Visual" />` : fallbackKvSvg(theme.primary, theme.accent)}
          </div>
        </div>
      </header>`;
  }

  // 3) 기본 T 다이렉트샵 스튜디오 분할형 (좌측 강렬한 타이포 + 우측 AI 3D 키비주얼 프레임)
  return `
      <header class="m-hero m-hero-split" data-section="hero">
        <div class="ev-inner">
          <div class="m-hero-split-grid">
            <div class="m-hero-copy">
              ${hero.eyebrow ? `<div class="m-hero-badge">✦ ${esc(hero.eyebrow)}</div>` : ''}
              <h1 class="m-hero-title">
                ${hero.titleLine1 ? `<span class="m-hero-t1">${esc(hero.titleLine1)}</span>` : ''}
                <span class="m-hero-t2">${esc(hero.titleHighlight || hero.title || 'SPECIAL PROMOTION')}</span>
              </h1>
              ${hero.subtitle ? `<p class="m-hero-sub">${esc(hero.subtitle)}</p>` : ''}
              <div class="m-hero-pills m-pills-left">
                ${hero.period ? `<span class="m-hero-pill">${esc(hero.period)}</span>` : ''}
                ${badges.map((b) => `<span class="m-hero-pill">${esc(b)}</span>`).join('')}
              </div>
              ${hero.ctaText ? `<a class="m-cta-primary" href="#event-cta">${esc(hero.ctaText)} ›</a>` : ''}
            </div>
            <div class="m-hero-art-box">
              ${
                kvImg
                  ? `<img class="m-hero-art-img" src="${kvImg}" alt="Key Visual" />`
                  : fallbackKvSvg(theme.primary, theme.accent)
              }
            </div>
          </div>
        </div>
      </header>`;
}

function renderLineBanner(lineBanner, hero) {
  if (!lineBanner?.headline) return '';
  const tickets = Array.isArray(lineBanner.tickets) && lineBanner.tickets.length ? lineBanner.tickets.slice(0, 2) : ['T direct', 'SPECIAL'];
  const headlineHtml =
    lineBanner.highlight && lineBanner.headline.includes(lineBanner.highlight)
      ? esc(lineBanner.headline).replace(esc(lineBanner.highlight), `<strong>${esc(lineBanner.highlight)}</strong>`)
      : esc(lineBanner.headline);

  return `
      <section class="m-ribbon-sec" data-section="line-banner">
        <div class="ev-inner">
          ${
            hero?.showCountdown !== false
              ? `<div class="m-timebar">
            <div class="m-timebar-track"><div class="m-timebar-fill"></div></div>
            <div class="m-timebar-meta">
              <div class="m-timebar-label">진행 중인 스페셜 혜택</div>
              <div class="m-timebar-dday">${esc(hero?.ddayText || 'D-7 · 23:59')}</div>
            </div>
          </div>`
              : ''
          }
          <div class="m-line-banner">
            <span class="m-line-badge">${esc(lineBanner.badge || 'EVENT PICK')}</span>
            <div class="m-line-copy">
              <div class="m-line-main">${headlineHtml}</div>
              ${lineBanner.subtext ? `<div class="m-line-sub">${esc(lineBanner.subtext)}</div>` : ''}
            </div>
            <div class="m-line-tickets">
              <span class="m-ticket-chip t1">${esc(tickets[0])}</span>
              ${tickets[1] ? `<span class="m-ticket-chip t2">${esc(tickets[1])}</span>` : ''}
            </div>
          </div>
        </div>
      </section>`;
}

function renderSectionHeader(sec, icon = '✦') {
  return `
        <div class="m-sec-head">
          <div class="m-sec-emblem">${icon}</div>
          ${sec.eyebrow ? `<p class="m-sec-eyebrow">${esc(sec.eyebrow)}</p>` : ''}
          <h2 class="m-sec-title">${renderTwoTone(sec.title || '', sec.highlightWord || '')}</h2>
          ${
            sec.conditionText
              ? `<div class="m-callout">
            <span class="m-callout-tag">✦ ${esc(sec.conditionTitle || '참여 · 혜택 조건')} ✦</span>
            <p class="m-callout-text">${esc(sec.conditionText)}</p>
          </div>`
              : ''
          }
        </div>`;
}

function renderSectionModule(sec, idx, theme, images) {
  const type = sec.type || 'bento-benefits';
  const bgVariants = ['m-bg-white', 'm-bg-tint', 'm-bg-soft'];
  const bgCls = sec.bgTone === 'tint' ? 'm-bg-tint' : sec.bgTone === 'soft' ? 'm-bg-soft' : bgVariants[idx % bgVariants.length];

  // 1) 대비형 벤토 혜택 그리드 (T 다이렉트샵 삼성 브랜드관 스타일)
  if (type === 'bento-benefits') {
    const cards = Array.isArray(sec.cards) ? sec.cards : [];
    const tones = ['m-bento-dark', 'm-bento-light', 'm-bento-vivid', 'm-bento-blue'];
    return `
      <section class="m-sec ${bgCls}" data-section="bento-${idx}">
        <div class="ev-inner">
          ${renderSectionHeader(sec, '✦')}
          <div class="m-bento-grid m-cols-${Math.min(3, Math.max(1, cards.length))}">
            ${cards
              .map((card, cIdx) => {
                const tone = card.tone ? `m-bento-${card.tone}` : tones[cIdx % tones.length];
                const tags = Array.isArray(card.tags) ? card.tags.slice(0, 3) : [];
                return `
            <div class="m-bento-card ${tone}">
              <div class="m-bento-top">
                ${card.tag ? `<span class="m-bento-tag">${esc(card.tag)}</span>` : ''}
                <h3 class="m-bento-value">${esc(card.value || card.title || '')}</h3>
                ${card.subtitle ? `<div class="m-bento-sub">${esc(card.subtitle)}</div>` : ''}
                ${card.description ? `<p class="m-bento-desc">${esc(card.description)}</p>` : ''}
              </div>
              <div class="m-bento-bottom">
                ${
                  tags.length
                    ? `<div class="m-float-tags">${tags
                        .map((t, ti) => `<span class="m-float-tag r${ti % 3}">${esc(t)}</span>`)
                        .join('')}</div>`
                    : ''
                }
                <span class="m-bento-cta">${esc(card.ctaText || '혜택 자세히 보기')} ›</span>
              </div>
            </div>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
  }

  // 2) T 다이렉트샵 추천 단말기/상품 가격 명세서 카드
  if (type === 'product-receipts') {
    const products = Array.isArray(sec.products) ? sec.products : [];
    return `
      <section class="m-sec m-bg-tint" data-section="products-${idx}">
        <div class="ev-inner">
          ${renderSectionHeader(sec, '★')}
          <div class="m-product-grid ${products.length === 1 ? 'm-prod-1' : 'm-prod-2'}">
            ${products
              .map((p, pIdx) => {
                const details = Array.isArray(p.details) ? p.details : [];
                return `
            <article class="m-product-card">
              <div class="m-product-stage">
                ${p.badge ? `<span class="m-product-badge">${esc(p.badge)}</span>` : ''}
                ${fallbackProductSvg(p.name || '', pIdx, theme.primary, theme.accent)}
              </div>
              <div class="m-product-body">
                <h3 class="m-product-name">${esc(p.name || '')}</h3>
                ${p.spec ? `<p class="m-product-spec">${esc(p.spec)}</p>` : ''}
                <div class="m-receipt">
                  ${
                    p.originalPrice
                      ? `<div class="m-receipt-row"><span class="m-r-k">정상가 / 출고가</span><span class="m-r-strike">${esc(p.originalPrice)}</span></div>`
                      : ''
                  }
                  ${
                    p.discountHighlight
                      ? `<div class="m-receipt-row"><span class="m-r-hl">✦ ${esc(p.discountHighlight)}</span>${
                          p.discountAmount ? `<span class="m-r-hl-amt">${esc(p.discountAmount)}</span>` : ''
                        }</div>`
                      : ''
                  }
                  ${details
                    .slice(0, 2)
                    .map(
                      (d) =>
                        `<div class="m-receipt-row"><span class="m-r-k">${esc(d.label || '')}</span><span class="m-r-v">${esc(d.value || '')}</span></div>`
                    )
                    .join('')}
                  <div class="m-receipt-line"></div>
                  <div class="m-receipt-total">
                    <span class="m-r-tk">${esc(p.finalPriceLabel || '예상 혜택가')}</span>
                    <span class="m-r-tv">${esc(p.finalPrice || '')}</span>
                  </div>
                </div>
                <a class="m-card-cta" href="#product-${pIdx + 1}">${esc(p.ctaText || '구매하기')}</a>
              </div>
            </article>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
  }

  // 3) 절취선 노치 쿠폰 티켓 팩
  if (type === 'coupon-tickets') {
    const coupons = Array.isArray(sec.coupons) ? sec.coupons : [];
    return `
      <section class="m-sec ${bgCls}" data-section="coupons-${idx}">
        <div class="ev-inner">
          ${renderSectionHeader(sec, '🎟')}
          <div class="m-coupon-grid">
            ${coupons
              .map(
                (c) => `
            <div class="m-coupon-ticket">
              <div class="m-coupon-body">
                ${c.badge ? `<span class="m-coupon-tag">${esc(c.badge)}</span>` : ''}
                <div class="m-coupon-val">${esc(c.value || '')}</div>
                <div class="m-coupon-title">${esc(c.title || '')}</div>
                ${c.condition ? `<p class="m-coupon-cond">${esc(c.condition)}</p>` : ''}
              </div>
              <div class="m-coupon-stub">
                <span class="m-coupon-dl">${esc(c.ctaText || '쿠폰 받기')}</span>
              </div>
            </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
  }

  // 4) TDS 공식 Event_Bn 스타일 와이드 특집 배너 (AI Feature 3D 이미지 합성!)
  if (type === 'event-banner') {
    const featImg = images.feature || null;
    return `
      <section class="m-sec ${bgCls}" data-section="event-banner-${idx}">
        <div class="ev-inner">
          <div class="m-event-bn">
            <div class="m-event-bn-copy">
              ${sec.eyebrow ? `<p class="m-eb-sub">${esc(sec.eyebrow)}</p>` : ''}
              <h2 class="m-eb-title">${renderTwoTone(sec.title || '', sec.highlightWord || '')}</h2>
              ${sec.description ? `<p class="m-eb-desc">${esc(sec.description)}</p>` : ''}
              ${sec.note ? `<p class="m-eb-note">* ${esc(sec.note)}</p>` : ''}
              <a class="m-eb-btn" href="#event-detail">${esc(sec.ctaText || '자세히 보기')} →</a>
            </div>
            <div class="m-event-bn-visual">
              ${
                featImg
                  ? `<img class="m-eb-img" src="${featImg}" alt="Feature Visual" />`
                  : fallbackProductSvg(sec.title || 'gift', idx, theme.primary, theme.accent)
              }
            </div>
          </div>
        </div>
      </section>`;
  }

  // 5) 참여 방법 / 혜택 STEP 가이드
  const steps = Array.isArray(sec.steps) ? sec.steps : Array.isArray(sec.cards) ? sec.cards : [];
  return `
      <section class="m-sec m-bg-soft" data-section="steps-${idx}">
        <div class="ev-inner">
          ${renderSectionHeader(sec, '⚡')}
          <div class="m-step-grid">
            ${steps
              .map(
                (st, sIdx) => `
            <div class="m-step-card">
              <div class="m-step-num">${esc(st.step || `STEP 0${sIdx + 1}`)}</div>
              <h3 class="m-step-title">${esc(st.title || '')}</h3>
              <p class="m-step-desc">${esc(st.description || '')}</p>
            </div>`
              )
              .join('')}
          </div>
          ${sec.ctaText ? `<div class="m-sec-cta-wrap"><a class="m-cta-solid" href="#join">${esc(sec.ctaText)} ›</a></div>` : ''}
        </div>
      </section>`;
}

export function renderBlueprintToHtml(blueprint, { layoutMode = 'pc-full', images = {} } = {}) {
  const t = {
    bg: '#FFFFFF',
    sectionTint: '#FFF4F6',
    sectionSoft: '#F3F6FF',
    darkSurface: '#0D1024',
    cardSurface: '#FFFFFF',
    primary: '#3617CE',
    accent: '#FF404E',
    text: '#111111',
    muted: '#5E5E5E',
    border: '#E5E8F0',
    heroStyle: 'split-studio',
    heroBgGradient:
      'radial-gradient(circle at 26% 32%, rgba(92,160,255,0.42) 0%, transparent 45%), radial-gradient(circle at 78% 24%, rgba(255,64,78,0.24) 0%, transparent 42%), linear-gradient(135deg, #0D0636 0%, #24138F 46%, #4C3CE0 100%)',
    heroTextColor: '#FFFFFF',
    badgeBg: '#FF404E',
    badgeText: '#FFFFFF',
    highlightColor: 'rgba(255, 64, 78, 0.16)',
    ...(blueprint?.theme || {}),
  };

  const isDarkBg = /^#0|^#1[0-5]/i.test(t.bg);
  const isPcBoxed = layoutMode === 'pc-boxed';
  const hero = blueprint?.hero || {};
  const sections = Array.isArray(blueprint?.sections) ? blueprint.sections : [];

  const sectionsHtml = sections.map((sec, idx) => renderSectionModule(sec, idx, t, images)).join('\n');

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(hero.titleHighlight || hero.title || blueprint?.concept?.title || 'T 다이렉트샵 기획전')}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", -apple-system, BlinkMacSystemFont, sans-serif;
      background: ${isPcBoxed ? '#FFFFFF' : t.bg};
      color: ${t.text};
      line-height: 1.45;
      letter-spacing: -0.02em;
      -webkit-font-smoothing: antialiased;
    }
    .ev-page { width: 100%; max-width: 1920px; margin: 0 auto; background: ${isPcBoxed ? '#FFFFFF' : t.bg}; overflow: hidden; }
    .ev-boxed-wrap { width: ${isPcBoxed ? '1180px' : '100%'}; max-width: ${isPcBoxed ? '1180px' : '100%'}; margin: 0 auto; background: ${t.bg}; overflow: hidden; }
    .ev-inner { width: ${isPcBoxed ? '100%' : '1180px'}; max-width: 1180px; margin: 0 auto; padding: 0 60px; }

    /* === HERO VARIANTS === */
    .m-hero { width: 100%; background: ${t.heroBgGradient}; color: ${t.heroTextColor}; position: relative; overflow: hidden; }
    .m-hero-split { padding: 88px 0 84px; }
    .m-hero-split-grid { display: flex; align-items: center; justify-content: space-between; gap: 44px; }
    .m-hero-copy { flex: 1; text-align: left; }
    .m-hero-art-box { width: 440px; height: 360px; flex-shrink: 0; border-radius: 30px; overflow: hidden; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.2); box-shadow: 0 28px 64px rgba(0,0,0,0.34); }
    .m-hero-art-img { width: 100%; height: 100%; object-fit: cover; display: block; }

    .m-hero-immersive { min-height: 620px; display: flex; align-items: center; padding: 104px 0; }
    .m-hero-bg-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .m-hero-scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(10,12,28,0.58) 0%, rgba(10,12,28,0.72) 100%); }
    .m-hero-immersive-inner { position: relative; z-index: 2; text-align: center; }

    .m-hero-editorial { padding: 92px 0 84px; }
    .m-hero-center { text-align: center; max-width: 820px; margin: 0 auto 44px; }
    .m-hero-poster-frame { width: 100%; height: 420px; border-radius: 32px; overflow: hidden; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.22); display: flex; align-items: center; justify-content: center; box-shadow: 0 28px 70px rgba(0,0,0,0.34); }
    .m-hero-poster-img { width: 100%; height: 100%; object-fit: cover; display: block; }

    .m-hero-badge { display: inline-flex; align-items: center; gap: 6px; background: ${t.badgeBg}; color: ${t.badgeText}; font-size: 14px; font-weight: 800; padding: 8px 18px; border-radius: 999px; margin-bottom: 22px; box-shadow: 0 8px 22px rgba(0,0,0,0.22); }
    .m-hero-title { font-size: 56px; font-weight: 900; line-height: 1.16; letter-spacing: -0.03em; margin-bottom: 18px; word-break: keep-all; }
    .m-hero-t1 { display: block; font-size: 32px; font-weight: 700; opacity: 0.92; margin-bottom: 6px; }
    .m-hero-t2 { display: block; }
    .m-hero-sub { font-size: 20px; opacity: 0.9; line-height: 1.5; margin-bottom: 26px; word-break: keep-all; }
    .m-hero-pills { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-bottom: 34px; }
    .m-pills-left { justify-content: flex-start; }
    .m-hero-pill { background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.28); color: ${t.heroTextColor}; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 999px; }
    .m-cta-primary { display: inline-flex; align-items: center; justify-content: center; gap: 8px; background: #FFFFFF; color: #111111; font-size: 18px; font-weight: 800; padding: 17px 38px; border-radius: 999px; text-decoration: none; box-shadow: 0 14px 32px rgba(0,0,0,0.26); }

    /* === RIBBON / LINE BANNER === */
    .m-ribbon-sec { background: ${t.bg}; padding: 48px 0 16px; }
    .m-timebar { display: flex; align-items: center; gap: 20px; margin-bottom: 22px; }
    .m-timebar-track { flex: 1; height: 8px; background: ${isDarkBg ? '#232738' : '#ECEFF6'}; border-radius: 999px; overflow: hidden; }
    .m-timebar-fill { width: 36%; height: 100%; border-radius: 999px; background: linear-gradient(90deg, ${t.accent}, ${t.primary}); }
    .m-timebar-meta { text-align: right; flex-shrink: 0; }
    .m-timebar-label { font-size: 11px; color: ${t.muted}; font-weight: 600; }
    .m-timebar-dday { font-size: 20px; font-weight: 900; color: ${t.primary}; }

    .m-line-banner { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 24px 38px; border-radius: 999px; background: ${isDarkBg ? '#181C2B' : 'linear-gradient(90deg, #F3F6FF 0%, #FFFFFF 48%, #F6F1FF 100%)'}; border: 1px solid ${t.border}; box-shadow: 0 14px 36px rgba(54,23,206,0.08); }
    .m-line-badge { background: ${t.primary}; color: #FFFFFF; font-size: 13px; font-weight: 800; padding: 8px 16px; border-radius: 999px; flex-shrink: 0; }
    .m-line-copy { flex: 1; text-align: center; }
    .m-line-main { font-size: 22px; font-weight: 900; color: ${t.text}; margin-bottom: 3px; word-break: keep-all; }
    .m-line-main strong { color: ${t.primary}; }
    .m-line-sub { font-size: 14px; color: ${t.muted}; word-break: keep-all; }
    .m-line-tickets { display: flex; gap: 6px; flex-shrink: 0; }
    .m-ticket-chip { padding: 8px 14px; border-radius: 10px; font-size: 12px; font-weight: 800; color: #FFFFFF; }
    .m-ticket-chip.t1 { background: ${t.primary}; transform: rotate(-4deg); }
    .m-ticket-chip.t2 { background: #03C75A; transform: rotate(4deg); }

    /* === SECTIONS === */
    .m-sec { width: 100%; padding: 88px 0; }
    .m-bg-white { background: ${t.bg}; }
    .m-bg-tint { background: ${t.sectionTint}; }
    .m-bg-soft { background: ${t.sectionSoft}; }

    .m-sec-head { text-align: center; margin-bottom: 48px; }
    .m-sec-emblem { width: 50px; height: 50px; margin: 0 auto 14px; border-radius: 16px; background: ${isDarkBg ? 'rgba(255,255,255,0.08)' : '#EFF4FF'}; color: ${t.primary}; font-size: 22px; font-weight: 900; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 22px rgba(54,23,206,0.1); }
    .m-sec-eyebrow { font-size: 15px; font-weight: 700; color: ${t.muted}; margin-bottom: 6px; }
    .m-sec-title { font-size: 40px; font-weight: 900; letter-spacing: -0.03em; color: ${t.text}; word-break: keep-all; }
    .m-accent { color: ${t.accent}; }

    .m-callout { max-width: 780px; margin: 22px auto 0; padding: 18px 28px; border-radius: 18px; background: ${isDarkBg ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.88)'}; border: 1px solid ${isDarkBg ? '#2B3042' : 'rgba(255,64,78,0.18)'}; box-shadow: 0 10px 26px rgba(255,64,78,0.07); }
    .m-callout-tag { display: inline-block; font-size: 13px; font-weight: 800; color: ${t.accent}; margin-bottom: 4px; }
    .m-callout-text { font-size: 15px; color: ${t.muted}; word-break: keep-all; }

    /* === BENTO BENEFITS === */
    .m-bento-grid { display: grid; gap: 20px; }
    .m-cols-3 { grid-template-columns: repeat(3, 1fr); }
    .m-cols-2 { grid-template-columns: repeat(2, 1fr); }
    .m-cols-1 { grid-template-columns: 1fr; }
    .m-bento-card { border-radius: 28px; padding: 34px 28px 28px; min-height: 300px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 18px 42px rgba(15,23,42,0.08); }
    .m-bento-dark { background: linear-gradient(155deg, ${t.darkSurface} 0%, #1C2658 100%); color: #FFFFFF; }
    .m-bento-light { background: ${t.cardSurface}; color: ${t.text}; border: 1px solid ${t.border}; }
    .m-bento-vivid { background: linear-gradient(145deg, ${t.primary} 0%, #7C3AED 55%, ${t.accent} 100%); color: #FFFFFF; }
    .m-bento-blue { background: linear-gradient(145deg, #007EFF 0%, #0047B3 100%); color: #FFFFFF; }
    .m-bento-tag { display: inline-block; font-size: 12px; font-weight: 800; padding: 5px 12px; border-radius: 999px; margin-bottom: 16px; background: rgba(255,255,255,0.18); }
    .m-bento-light .m-bento-tag { background: #EFF4FF; color: ${t.primary}; }
    .m-bento-value { font-size: 30px; font-weight: 900; line-height: 1.22; letter-spacing: -0.03em; margin-bottom: 10px; word-break: keep-all; }
    .m-bento-sub { font-size: 16px; font-weight: 700; margin-bottom: 8px; opacity: 0.92; }
    .m-bento-desc { font-size: 15px; line-height: 1.5; opacity: 0.88; word-break: keep-all; }
    .m-bento-light .m-bento-desc { color: ${t.muted}; opacity: 1; }
    .m-float-tags { display: flex; flex-wrap: wrap; gap: 8px; margin: 18px 0 14px; }
    .m-float-tag { font-size: 12px; font-weight: 800; padding: 6px 12px; border-radius: 999px; background: rgba(255,255,255,0.92); color: #111111; box-shadow: 0 6px 14px rgba(0,0,0,0.14); }
    .m-float-tag.r0 { transform: rotate(-3deg); }
    .m-float-tag.r1 { transform: rotate(2deg); }
    .m-float-tag.r2 { transform: rotate(-2deg); }
    .m-bento-bottom { margin-top: 20px; }
    .m-bento-cta { display: inline-block; padding: 9px 18px; border-radius: 999px; font-size: 13px; font-weight: 800; background: rgba(255,255,255,0.2); color: #FFFFFF; }
    .m-bento-light .m-bento-cta { background: ${t.primary}; color: #FFFFFF; }

    /* === PRODUCT RECEIPT CARDS === */
    .m-product-grid { display: grid; gap: 28px; }
    .m-prod-2 { grid-template-columns: repeat(2, 1fr); }
    .m-prod-1 { grid-template-columns: 1fr; max-width: 720px; margin: 0 auto; }
    .m-product-card { background: ${t.cardSurface}; border: 1px solid ${t.border}; border-radius: 30px; padding: 34px; box-shadow: 0 22px 52px rgba(15,23,42,0.06); display: flex; flex-direction: column; }
    .m-product-stage { height: 215px; border-radius: 22px; background: ${isDarkBg ? 'radial-gradient(circle at 50% 45%, #242A3E, #141824)' : 'radial-gradient(circle at 50% 45%, #F9FBFF 0%, #ECEFF7 100%)'}; position: relative; display: flex; align-items: center; justify-content: center; margin-bottom: 24px; }
    .m-product-badge { position: absolute; top: 16px; left: 16px; background: ${t.accent}; color: #FFFFFF; font-size: 12px; font-weight: 800; padding: 6px 14px; border-radius: 999px; }
    .m-product-body { flex: 1; display: flex; flex-direction: column; }
    .m-product-name { font-size: 25px; font-weight: 900; text-align: center; margin-bottom: 6px; color: ${t.text}; word-break: keep-all; }
    .m-product-spec { font-size: 14px; color: ${t.muted}; text-align: center; margin-bottom: 20px; }
    .m-receipt { background: ${isDarkBg ? '#121520' : '#FAFBFD'}; border-radius: 18px; padding: 20px 22px; margin-bottom: 24px; flex: 1; }
    .m-receipt-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 10px; font-size: 14px; }
    .m-r-k { color: ${t.muted}; font-weight: 600; }
    .m-r-v { color: ${t.text}; font-weight: 700; }
    .m-r-strike { color: ${t.muted}; text-decoration: line-through; }
    .m-r-hl { font-size: 14px; font-weight: 800; color: ${t.accent}; background: linear-gradient(transparent 56%, ${t.highlightColor} 56%); padding: 0 4px; }
    .m-r-hl-amt { font-size: 14px; font-weight: 800; color: ${t.accent}; }
    .m-receipt-line { height: 1px; background: ${t.border}; margin: 14px 0; }
    .m-receipt-total { display: flex; justify-content: space-between; align-items: baseline; }
    .m-r-tk { font-size: 16px; font-weight: 800; color: ${t.text}; }
    .m-r-tv { font-size: 26px; font-weight: 900; color: ${t.primary}; letter-spacing: -0.02em; }
    .m-card-cta { display: block; width: 100%; text-align: center; background: ${isDarkBg ? t.primary : '#111111'}; color: #FFFFFF; font-size: 16px; font-weight: 800; padding: 17px 24px; border-radius: 999px; text-decoration: none; }

    /* === COUPON TICKETS === */
    .m-coupon-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
    .m-coupon-ticket { display: flex; background: ${t.cardSurface}; border: 1px solid ${t.border}; border-radius: 22px; overflow: hidden; box-shadow: 0 12px 32px rgba(15,23,42,0.06); }
    .m-coupon-body { flex: 1; padding: 26px 24px; }
    .m-coupon-tag { display: inline-block; font-size: 12px; font-weight: 800; color: ${t.primary}; background: #EFF4FF; padding: 4px 10px; border-radius: 999px; margin-bottom: 10px; }
    .m-coupon-val { font-size: 32px; font-weight: 900; color: ${t.text}; letter-spacing: -0.03em; margin-bottom: 6px; }
    .m-coupon-title { font-size: 15px; font-weight: 700; color: ${t.text}; margin-bottom: 6px; }
    .m-coupon-cond { font-size: 13px; color: ${t.muted}; word-break: keep-all; }
    .m-coupon-stub { width: 92px; background: linear-gradient(180deg, ${t.primary}, #5B3DF5); border-left: 2px dashed rgba(255,255,255,0.45); display: flex; align-items: center; justify-content: center; padding: 12px; }
    .m-coupon-dl { font-size: 13px; font-weight: 800; color: #FFFFFF; text-align: center; }

    /* === TDS EVENT_BN === */
    .m-event-bn { display: flex; align-items: center; justify-content: space-between; gap: 40px; background: ${isDarkBg ? '#181C2B' : '#EFF6FF'}; border-radius: 30px; padding: 52px 54px; overflow: hidden; }
    .m-event-bn-copy { flex: 1; }
    .m-eb-sub { font-size: 20px; font-weight: 600; color: ${t.text}; margin-bottom: 10px; }
    .m-eb-title { font-size: 40px; font-weight: 900; line-height: 1.25; color: ${t.text}; margin-bottom: 14px; word-break: keep-all; }
    .m-eb-desc { font-size: 16px; color: ${t.muted}; margin-bottom: 14px; word-break: keep-all; }
    .m-eb-note { font-size: 13px; color: ${t.muted}; margin-bottom: 26px; }
    .m-eb-btn { display: inline-flex; align-items: center; gap: 8px; border: 1.5px solid ${isDarkBg ? '#FFFFFF' : '#111111'}; color: ${isDarkBg ? '#FFFFFF' : '#111111'}; font-size: 18px; font-weight: 700; padding: 12px 28px; border-radius: 999px; text-decoration: none; }
    .m-event-bn-visual { width: 380px; height: 280px; flex-shrink: 0; border-radius: 22px; overflow: hidden; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.55); }
    .m-eb-img { width: 100%; height: 100%; object-fit: cover; display: block; }

    /* === STEPS === */
    .m-step-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
    .m-step-card { background: ${t.cardSurface}; border: 1px solid ${t.border}; border-radius: 24px; padding: 30px 26px; box-shadow: 0 12px 30px rgba(15,23,42,0.05); }
    .m-step-num { display: inline-block; background: ${t.primary}; color: #FFFFFF; font-size: 12px; font-weight: 800; padding: 5px 12px; border-radius: 999px; margin-bottom: 14px; }
    .m-step-title { font-size: 19px; font-weight: 800; margin-bottom: 8px; color: ${t.text}; }
    .m-step-desc { font-size: 15px; color: ${t.muted}; line-height: 1.5; word-break: keep-all; }
    .m-sec-cta-wrap { text-align: center; margin-top: 38px; }
    .m-cta-solid { display: inline-flex; align-items: center; gap: 8px; background: ${t.primary}; color: #FFFFFF; font-size: 18px; font-weight: 800; padding: 17px 42px; border-radius: 999px; text-decoration: none; box-shadow: 0 12px 28px rgba(54,23,206,0.24); }

    /* === MOBILE 720 AUTO-CONVERSION === */
    @media (max-width: 768px) {
      .ev-page { max-width: 720px; }
      .ev-boxed-wrap { width: 100% !important; }
      .ev-inner { width: 100% !important; padding: 0 40px; }
      .m-hero-split { padding: 68px 0 64px; }
      .m-hero-split-grid { flex-direction: column; text-align: center; gap: 32px; }
      .m-hero-copy { text-align: center; }
      .m-pills-left { justify-content: center; }
      .m-hero-art-box { width: 100%; height: 340px; }
      .m-hero-poster-frame { height: 320px; }
      .m-hero-t1 { font-size: 28px; }
      .m-hero-title { font-size: 48px; }
      .m-hero-sub { font-size: 22px; }
      .m-hero-badge { font-size: 17px; padding: 10px 22px; }
      .m-hero-pill { font-size: 17px; padding: 9px 18px; }
      .m-cta-primary, .m-cta-solid { font-size: 22px; padding: 20px 44px; }
      .m-line-banner { flex-direction: column; border-radius: 28px; padding: 28px 24px; gap: 14px; }
      .m-line-main { font-size: 25px; }
      .m-line-sub { font-size: 18px; }
      .m-sec { padding: 72px 0; }
      .m-sec-title { font-size: 38px; }
      .m-callout-text { font-size: 18px; }
      .m-bento-grid, .m-cols-3, .m-cols-2, .m-coupon-grid, .m-step-grid, .m-prod-2 { grid-template-columns: 1fr; gap: 20px; }
      .m-bento-card { min-height: auto; padding: 32px 28px; }
      .m-bento-value { font-size: 34px; }
      .m-bento-desc { font-size: 19px; }
      .m-product-name { font-size: 28px; }
      .m-receipt-row, .m-r-hl, .m-r-hl-amt { font-size: 18px; }
      .m-r-tk { font-size: 19px; }
      .m-r-tv { font-size: 30px; }
      .m-card-cta { font-size: 21px; padding: 20px; }
      .m-event-bn { flex-direction: column; padding: 40px 32px; gap: 28px; text-align: center; }
      .m-eb-title { font-size: 36px; }
      .m-eb-desc { font-size: 19px; }
      .m-event-bn-visual { width: 100%; height: 280px; }
      .m-step-title { font-size: 23px; }
      .m-step-desc { font-size: 19px; }
    }
  </style>
</head>
<body>
  <main class="ev-page">
    <div class="ev-boxed-wrap">
${renderHeroSection(hero, t, images)}
${renderLineBanner(blueprint?.lineBanner, hero)}
${sectionsHtml}
    </div>
  </main>
</body>
</html>`;
}
