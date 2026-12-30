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

function normalizeKvOptions(hero = {}, theme = {}, kvOpts = {}) {
  let placement = kvOpts.kvPlacement || hero.kvPlacement || null;
  let align = kvOpts.kvTextAlign || hero.kvTextAlign || null;

  // 이전 v24 값 하위 호환 매핑
  if (placement === 'background') placement = 'bg-seamless';
  if (placement === 'right') {
    placement = 'card-box';
    align = align || 'left';
  } else if (placement === 'left') {
    placement = 'card-box';
    align = align || 'right';
  } else if (placement === 'bottom') {
    placement = 'card-box';
    align = align || 'top';
  }

  if (!['bg-seamless', 'bg-blend', 'card-box'].includes(placement)) {
    placement = 'bg-seamless';
  }
  if (!['left', 'right', 'top', 'center'].includes(align)) {
    const style = hero.heroStyle || theme.heroStyle || 'split-studio';
    align = style === 'centered-immersive' ? 'center' : style === 'editorial-poster' ? 'top' : 'left';
  }

  const rawTone = kvOpts.kvTextTone || hero.kvTextTone || 'auto';
  const themeHeroColor = String(theme.heroTextColor || '#111111').trim().toLowerCase();
  const themeIsLightText = /^#(?:[ef]|d[0-9a-f])|^rgb\(\s*2/i.test(themeHeroColor);
  const resolvedTone =
    rawTone === 'dark' ? 'dark' : rawTone === 'light' ? 'light' : themeIsLightText ? 'light' : 'dark';

  const imgPos = ['top', 'center', 'bottom', 'left', 'right'].includes(kvOpts.kvImgPos) ? kvOpts.kvImgPos : 'center';
  const imgFit = kvOpts.kvImgFit === 'contain' ? 'contain' : 'cover';

  return { placement, align, tone: resolvedTone, imgPos, imgFit };
}

function renderHeroSection(hero = {}, theme = {}, images = {}, kvOpts = {}) {
  const strict=theme.preserveCopy;
  const style = hero.heroStyle || theme.heroStyle || 'split-studio';
  const { placement, align, tone, imgPos, imgFit } = normalizeKvOptions(hero, theme, kvOpts);
  const imgInlineStyle = `object-fit:${imgFit};object-position:${imgPos};`;
  const kvImg = images.kv || null;
  const badges = Array.isArray(hero.badges) ? hero.badges.slice(0, strict ? undefined : 3) : [];
  const isCenteredCopy = align === 'top' || align === 'center';
  const pillsClass = isCenteredCopy ? 'm-hero-pills' : 'm-hero-pills m-pills-left';

  const copyInnerHtml = (isCard) => `
              ${hero.eyebrow ? `<div class="m-hero-badge">✦ ${esc(hero.eyebrow)}</div>` : ''}
              <h1 class="${isCard ? 'm-hero-banner-title' : 'm-hero-title'}">
                ${hero.titleLine1 ? `<span class="${isCard ? 'm-hb-t1' : 'm-hero-t1'}">${esc(hero.titleLine1)}</span>` : ''}
                <span class="${isCard ? 'm-hb-t2' : 'm-hero-t2'}">${esc(hero.titleHighlight || hero.title || (strict ? '' : 'SPECIAL PROMOTION'))}</span>
              </h1>
              ${hero.subtitle ? `<p class="${isCard ? 'm-hero-banner-sub' : 'm-hero-sub'}">${esc(hero.subtitle)}</p>` : ''}
              ${
                hero.period || badges.length
                  ? `<div class="${pillsClass}">
                ${hero.period ? `<span class="m-hero-pill">${esc(hero.period)}</span>` : ''}
                ${badges.map((b) => `<span class="m-hero-pill">${esc(b)}</span>`).join('')}
              </div>`
                  : ''
              }
              ${hero.ctaText ? `<a class="m-cta-primary" href="#event-cta">${esc(hero.ctaText)} ›</a>` : ''}`;

  // 0) 라운드 배너 카드형 KV (와이어프레임 'KV 배너 형태' 1:1 대응)
  if (style === 'banner-card') {
    // 0-A) 배경 통합 (삼성형) / 배경 자연합성 — 테두리·박스 없이 한 장의 배경 위에 텍스트 배치 유지!
    if (placement === 'bg-seamless' || placement === 'bg-blend') {
      const bgLayerHtml =
        placement === 'bg-blend'
          ? kvImg
            ? `<div class="m-hero-blend-layer m-blend-for-${align}"><img class="m-hero-blend-img" src="${kvImg}" alt="Key Visual" style="${imgInlineStyle}" /></div>`
            : `<div class="m-hero-float-svg m-blend-for-${align}">${fallbackKvSvg(theme.primary, theme.accent)}</div>`
          : kvImg
          ? `<img class="m-hero-bg-img" src="${kvImg}" alt="Key Visual" style="${imgInlineStyle}" />`
          : `<div class="m-hero-float-svg m-blend-for-${align}">${fallbackKvSvg(theme.primary, theme.accent)}</div>`;

      return `
      <header class="m-hero-card-sec" data-section="hero" data-kv-placement="${placement}" data-kv-align="${align}" data-kv-tone="${tone}">
        <div class="ev-inner">
          <div class="m-hero-banner-card m-hero-seamless m-kv-align-${align} m-kv-tone-${tone}">
            ${bgLayerHtml}
            ${placement === 'bg-seamless' && kvImg ? `<div class="m-hero-dir-scrim"></div>` : ''}
            <div class="m-hero-banner-copy m-hero-seamless-copy">
              ${copyInnerHtml(true)}
            </div>
          </div>
        </div>
      </header>`;
    }

    // 0-B) 영역 분리 (카드 박스형)
    const cardModClass =
      align === 'right'
        ? ' m-hero-pos-left'
        : isCenteredCopy
        ? ' m-hero-banner-bottom'
        : '';
    const visualClass = `${isCenteredCopy ? 'm-hero-banner-visual m-hero-banner-visual-wide' : 'm-hero-banner-visual'}${imgFit === 'contain' ? ' m-hero-visual-clean' : ''}`;

    return `
      <header class="m-hero-card-sec" data-section="hero" data-kv-placement="card-box" data-kv-align="${align}" data-kv-tone="${tone}">
        <div class="ev-inner">
          <div class="m-hero-banner-card m-kv-tone-${tone}${cardModClass}">
            <div class="m-hero-banner-copy">
              ${copyInnerHtml(true)}
            </div>
            <div class="${visualClass}">
              ${kvImg ? `<img class="m-hero-art-img" src="${kvImg}" alt="Key Visual" style="${imgInlineStyle}" />` : fallbackKvSvg(theme.primary, theme.accent)}
            </div>
          </div>
        </div>
      </header>`;
  }

  // 1) 풀와이드 KV — 배경 통합 (삼성형) / 배경 자연합성 (기본값!)
  if (placement === 'bg-seamless' || placement === 'bg-blend') {
    const bgLayerHtml =
      placement === 'bg-blend'
        ? kvImg
          ? `<div class="m-hero-blend-layer m-blend-for-${align}"><img class="m-hero-blend-img" src="${kvImg}" alt="Key Visual" style="${imgInlineStyle}" /></div>`
          : `<div class="m-hero-float-svg m-blend-for-${align}">${fallbackKvSvg(theme.primary, theme.accent)}</div>`
        : kvImg
        ? `<img class="m-hero-bg-img" src="${kvImg}" alt="Key Visual" style="${imgInlineStyle}" />`
        : `<div class="m-hero-float-svg m-blend-for-${align}">${fallbackKvSvg(theme.primary, theme.accent)}</div>`;

    return `
      <header class="m-hero m-hero-seamless m-kv-align-${align} m-kv-tone-${tone}" data-section="hero" data-kv-placement="${placement}" data-kv-align="${align}" data-kv-tone="${tone}">
        ${bgLayerHtml}
        ${placement === 'bg-seamless' && kvImg ? `<div class="m-hero-dir-scrim"></div>` : ''}
        <div class="ev-inner m-hero-seamless-inner">
          <div class="m-hero-copy m-hero-seamless-copy">
            ${copyInnerHtml(false)}
          </div>
        </div>
      </header>`;
  }

  // 2) 영역 분리 — 상단/중앙 텍스트 + 하단 와이드 KV 박스
  if (isCenteredCopy) {
    return `
      <header class="m-hero m-hero-editorial m-kv-tone-${tone}" data-section="hero" data-kv-placement="card-box" data-kv-align="${align}" data-kv-tone="${tone}">
        <div class="ev-inner">
          <div class="m-hero-center">
            ${copyInnerHtml(false)}
          </div>
          <div class="m-hero-poster-frame${imgFit === 'contain' ? ' m-hero-visual-clean' : ''}">
            ${kvImg ? `<img class="m-hero-poster-img" src="${kvImg}" alt="Key Visual" style="${imgInlineStyle}" />` : fallbackKvSvg(theme.primary, theme.accent)}
          </div>
        </div>
      </header>`;
  }

  // 3) 영역 분리 — 좌/우 분할형 (카피 + 전용 KV 박스)
  const splitModClass = align === 'right' ? ' m-hero-pos-left' : '';
  return `
      <header class="m-hero m-hero-split m-kv-tone-${tone}" data-section="hero" data-kv-placement="card-box" data-kv-align="${align}" data-kv-tone="${tone}">
        <div class="ev-inner">
          <div class="m-hero-split-grid${splitModClass}">
            <div class="m-hero-copy">
              ${copyInnerHtml(false)}
            </div>
            <div class="m-hero-art-box${imgFit === 'contain' ? ' m-hero-visual-clean' : ''}">
              ${
                kvImg
                  ? `<img class="m-hero-art-img" src="${kvImg}" alt="Key Visual" style="${imgInlineStyle}" />`
                  : fallbackKvSvg(theme.primary, theme.accent)
              }
            </div>
          </div>
        </div>
      </header>`;
}

function renderLineBanner(lineBanner, hero, strict) {
  if (!lineBanner?.headline) return '';
  const tickets = Array.isArray(lineBanner.tickets) && lineBanner.tickets.length ? lineBanner.tickets.slice(0, strict ? undefined : 2) : strict ? [] : ['T direct', 'SPECIAL'];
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
              <div class="m-timebar-dday">${esc(hero?.ddayText || (strict ? '' : 'D-7 · 23:59'))}</div>
            </div>
          </div>`
              : ''
          }
          <div class="m-line-banner">
            <span class="m-line-badge">${esc(lineBanner.badge || (strict ? '' : 'EVENT PICK'))}</span>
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
            <span class="m-callout-tag">✦ ${esc(sec.conditionTitle || '')} ✦</span>
            <p class="m-callout-text">${esc(sec.conditionText)}</p>
          </div>`
              : ''
          }
        </div>`;
}

function renderSectionModule(sec, idx, theme, images) {
  const strict=theme.preserveCopy;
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
                const tags = Array.isArray(card.tags) ? card.tags.slice(0, strict ? undefined : 3) : [];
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
                ${strict && !card.ctaText ? '' : `<span class="m-bento-cta">${esc(card.ctaText || (strict ? '' : '혜택 자세히 보기'))} ›</span>`}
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
                    <span class="m-r-tk">${esc(p.finalPriceLabel || (strict ? '' : '예상 혜택가'))}</span>
                    <span class="m-r-tv">${esc(p.finalPrice || '')}</span>
                  </div>
                </div>
                ${strict && !p.ctaText ? '' : `<a class="m-card-cta" href="#product-${pIdx + 1}">${esc(p.ctaText || (strict ? '' : '구매하기'))}</a>`}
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
                ${strict && !c.ctaText ? '' : `<span class="m-coupon-dl">${esc(c.ctaText || (strict ? '' : '쿠폰 받기'))}</span>`}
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
              ${strict && !sec.ctaText ? '' : `<a class="m-eb-btn" href="#event-detail">${esc(sec.ctaText || (strict ? '' : '자세히 보기'))} →</a>`}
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

  // 5) 하이라이트 요약 불릿 카드 (와이어프레임: 접기/펼치기 요약 박스)
  if (type === 'highlight-box') {
    const bullets = Array.isArray(sec.bullets) ? sec.bullets : Array.isArray(sec.items) ? sec.items : [];
    return `
      <section class="m-sec m-sec-compact m-bg-white" data-section="highlight-${idx}">
        <div class="ev-inner">
          <div class="m-hl-wrap">
            <button type="button" class="m-hl-head" onclick="this.parentElement.classList.toggle('is-closed')">
              <h2 class="m-hl-title">${esc(sec.title || (strict ? '' : '주요 하이라이트'))}</h2>
              <span class="m-hl-chev">⌃</span>
            </button>
            <div class="m-hl-body">
              <ul class="m-hl-list">
                ${bullets.map((b) => `<li><span class="m-hl-dot"></span><span>${esc(typeof b === 'string' ? b : b.text || b.title || '')}</span></li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      </section>`;
  }

  // 6) 좌측 타이틀 + 우측 2열 특가 쇼케이스 (와이어프레임: 위클리 스페셜 Pick)
  if (type === 'showcase-split') {
    const products = Array.isArray(sec.products) ? sec.products.slice(0, strict ? undefined : 4) : [];
    return `
      <section class="m-sec m-bg-tint" data-section="showcase-${idx}">
        <div class="ev-inner">
          <div class="m-showcase-grid">
            <div class="m-showcase-side">
              ${sec.eyebrow ? `<p class="m-side-eyebrow">${esc(sec.eyebrow)}</p>` : ''}
              <h2 class="m-side-title">${renderTwoTone(sec.title || (strict ? '' : '이번 주의 특가 쇼케이스'), sec.highlightWord || '')}</h2>
              ${sec.subtitle ? `<p class="m-side-sub">${esc(sec.subtitle)}</p>` : ''}
            </div>
            <div class="m-showcase-cards">
              ${products
                .slice(0, 2)
                .map(
                  (p, pIdx) => `
              <article class="m-sc-card">
                <div class="m-sc-top-price">${esc(p.topPrice || p.finalPrice || (strict ? '' : '특가 혜택'))}</div>
                <div class="m-sc-main">
                  <div class="m-sc-visual">${fallbackProductSvg(p.name || 'phone', pIdx, theme.primary, theme.accent)}</div>
                  <div class="m-sc-info">
                    <h3 class="m-sc-name">${esc(p.name || (strict ? '' : '추천 단말'))}</h3>
                    ${p.spec ? `<p class="m-sc-spec">${esc(p.spec)}</p>` : ''}
                    <div class="m-sc-dots">
                      <span class="m-color-dot" style="background:#1F2937"></span>
                      <span class="m-color-dot" style="background:#6366F1"></span>
                      <span class="m-color-dot" style="background:#E5E7EB"></span>
                    </div>
                    ${
                      p.discountAmount || p.discountHighlight
                        ? `<div class="m-sc-disc-box">
                      <span class="m-sc-disc-lbl">${esc(p.discountHighlight || (strict ? '' : '최대 할인'))}</span>
                      <strong class="m-sc-disc-val">${esc(p.discountAmount || '')}</strong>
                    </div>`
                        : ''
                    }
                  </div>
                </div>
                ${strict && !p.ctaText ? '' : `<a class="m-sc-cta" href="#showcase-${pIdx + 1}">${esc(p.ctaText || (strict ? '' : '바로 주문하기'))} ›</a>`}
              </article>`
                )
                .join('')}
            </div>
          </div>
          <div class="m-carousel-nav">
            <span class="m-nav-circle">‹</span>
            <span class="m-nav-circle">›</span>
          </div>
        </div>
      </section>`;
  }

  // 7) 카테고리 탭 + 가로 분할 실속 콜렉션 카드 (와이어프레임: 한눈에 보는 실속 콜렉션)
  if (type === 'tabbed-collection') {
    const tabs = Array.isArray(sec.tabs) && sec.tabs.length ? sec.tabs : strict ? [] : ['추천', '시니어', '키즈'];
    const products = Array.isArray(sec.products) ? sec.products.slice(0, strict ? undefined : 4) : [];
    return `
      <section class="m-sec m-bg-white" data-section="collection-${idx}">
        <div class="ev-inner">
          <div class="m-left-head">
            ${sec.eyebrow ? `<p class="m-left-eyebrow">${esc(sec.eyebrow)}</p>` : ''}
            <h2 class="m-left-title">${renderTwoTone(sec.title || (strict ? '' : '한눈에 보는 실속 콜렉션'), sec.highlightWord || '')}</h2>
          </div>
          <div class="m-tab-toolbar">
            <div class="m-tab-pills">
              ${tabs
                .map(
                  (tb, ti) =>
                    `<button type="button" class="m-tab-pill${ti === 0 ? ' is-active' : ''}" onclick="this.parentElement.querySelectorAll('.m-tab-pill').forEach(b=>b.classList.remove('is-active'));this.classList.add('is-active');">${esc(
                      tb
                    )}</button>`
                )
                .join('')}
            </div>
            <div class="m-carousel-nav m-nav-inline">
              <span class="m-nav-circle">‹</span>
              <span class="m-nav-circle">›</span>
            </div>
          </div>
          <div class="m-col-grid">
            ${products
              .slice(0, 2)
              .map((p, pIdx) => {
                const details = Array.isArray(p.details) ? p.details.slice(0, strict ? undefined : 3) : [];
                return `
            <article class="m-col-card">
              <div class="m-col-left">
                <div class="m-col-visual">${fallbackProductSvg(p.name || (strict ? '' : 'Galaxy A'), pIdx, theme.primary, theme.accent)}</div>
                <h3 class="m-col-name">${esc(p.name || (strict ? '' : 'Galaxy A'))}</h3>
                ${strict && !p.ctaText ? '' : `<a class="m-col-cta" href="#col-${pIdx + 1}">${esc(p.ctaText || (strict ? '' : '바로 주문하기'))} ›</a>`}
              </div>
              <div class="m-col-right">
                <div class="m-col-rows">
                  ${details
                    .map(
                      (d) => `
                  <div class="m-col-row">
                    <div>
                      <div class="m-col-rk">${esc(d.label || '')}</div>
                      ${d.sub ? `<div class="m-col-rsub">${esc(d.sub)}</div>` : ''}
                    </div>
                    <strong class="m-col-rv">${esc(d.value || '')}</strong>
                  </div>`
                    )
                    .join('')}
                </div>
                <div class="m-col-total">
                  <span class="m-col-tk">${esc(p.finalPriceLabel || (strict ? '' : '월 납부 금액'))}</span>
                  <strong class="m-col-tv">${esc(p.finalPrice || (strict ? '' : '0원'))}</strong>
                </div>
              </div>
            </article>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
  }

  // 8) 비대칭 1+2 베네핏 허브 (와이어프레임: 좌측 대형 이벤트 카드 + 우측 상하 2단 미니 카드)
  if (type === 'asymmetric-hub') {
    const mainCard = sec.mainCard || (Array.isArray(sec.cards) ? sec.cards[0] : {}) || {};
    const sideCards = Array.isArray(sec.sideCards)
      ? sec.sideCards.slice(0, strict ? undefined : 2)
      : Array.isArray(sec.cards)
      ? sec.cards.slice(1, 3)
      : [];
    const featImg = images.feature || null;
    return `
      <section class="m-sec m-bg-soft" data-section="hub-${idx}">
        <div class="ev-inner">
          <div class="m-left-head">
            ${sec.eyebrow ? `<p class="m-left-eyebrow">${esc(sec.eyebrow)}</p>` : ''}
            <h2 class="m-left-title">${renderTwoTone(sec.title || (strict ? '' : '여기서 더 알뜰하게, 베네핏 허브'), sec.highlightWord || '')}</h2>
          </div>
          <div class="m-hub-grid">
            <article class="m-hub-main">
              <div class="m-hub-main-top">
                <h3 class="m-hub-main-title">${esc(mainCard.title || mainCard.value || '')}</h3>
                ${mainCard.period || mainCard.subtitle ? `<p class="m-hub-main-sub">${esc(mainCard.period || mainCard.subtitle)}</p>` : ''}
              </div>
              <div class="m-hub-main-visual">
                ${
                  featImg
                    ? `<img class="m-eb-img" src="${featImg}" alt="Benefit Visual" />`
                    : fallbackKvSvg(theme.primary, theme.accent)
                }
              </div>
              <div class="m-hub-main-foot">
                ${strict && !mainCard.ctaText ? '' : `<a class="m-hub-cta" href="#hub-main">${esc(mainCard.ctaText || (strict ? '' : '이벤트 참여하기'))} ›</a>`}
                ${mainCard.note ? `<p class="m-hub-note">${esc(mainCard.note)}</p>` : ''}
              </div>
            </article>
            <div class="m-hub-side">
              ${sideCards
                .map(
                  (sc, si) => `
              <article class="m-hub-mini">
                <div class="m-hub-mini-copy">
                  ${sc.eyebrow || sc.tag ? `<span class="m-hub-mini-eyebrow">${esc(sc.eyebrow || sc.tag)}</span>` : ''}
                  <h3 class="m-hub-mini-title">${esc(sc.title || sc.value || '')}</h3>
                  ${strict && !sc.ctaText ? '' : `<a class="m-hub-mini-link" href="#hub-side-${si + 1}">${esc(sc.ctaText || (strict ? '' : '자세히 보기'))} ›</a>`}
                </div>
                <div class="m-hub-mini-thumb">
                  ${fallbackProductSvg(sc.title || 'gift', si + 1, theme.primary, theme.accent)}
                </div>
              </article>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>`;
  }

  // 9) 좌측 프로모션 카드 + 우측 4열 컴팩트 상품 쉘프 (와이어프레임: 지금 주목해야 할 특별 라인업 — 타임딜 / 재고 소진 임박)
  if (type === 'promo-shelf') {
    const rows =
      Array.isArray(sec.rows) && sec.rows.length
        ? sec.rows
        : [{ subheading: sec.subtitle || (strict ? '' : '지금 구매 타이밍'), promo: sec.promo || {}, items: sec.products || [] }];
    return `
      <section class="m-sec m-bg-white" data-section="shelf-${idx}">
        <div class="ev-inner">
          <div class="m-left-head">
            ${sec.eyebrow ? `<p class="m-left-eyebrow">${esc(sec.eyebrow)}</p>` : ''}
            <h2 class="m-left-title">${renderTwoTone(sec.title || (strict ? '' : '지금 주목해야 할 특별 라인업'), sec.highlightWord || '')}</h2>
          </div>
          <div class="m-shelf-rows">
            ${rows
              .map((row, rIdx) => {
                const promo = row.promo || {};
                const items = Array.isArray(row.items) ? row.items.slice(0, strict ? undefined : 4) : [];
                return `
            <div class="m-shelf-block">
              <div class="m-shelf-head">
                <h3 class="m-shelf-sub">${esc(row.subheading || '')}</h3>
                <div class="m-carousel-nav m-nav-inline">
                  <span class="m-nav-circle">‹</span>
                  <span class="m-nav-circle">›</span>
                </div>
              </div>
              <div class="m-shelf-grid">
                <div class="m-shelf-promo ${rIdx % 2 === 1 ? 'is-alt' : ''}">
                  <div>
                    <h4 class="m-sp-title">${esc(promo.title || (strict ? '' : '타임딜 시작!'))}</h4>
                    ${promo.subtitle ? `<p class="m-sp-sub">${esc(promo.subtitle)}</p>` : ''}
                  </div>
                  ${promo.period ? `<div class="m-sp-period">${esc(promo.period)}</div>` : ''}
                </div>
                <div class="m-shelf-items">
                  ${items
                    .map(
                      (it, ii) => `
                  <article class="m-mini-prod">
                    <div class="m-mp-img">${fallbackProductSvg(it.name || 'phone', rIdx * 4 + ii, theme.primary, theme.accent)}</div>
                    <div class="m-mp-name">${esc(it.name || (strict ? '' : '추천 모델'))}</div>
                    <div class="m-mp-price">${esc(it.price || '')}</div>
                    ${strict && !it.ctaText ? '' : `<span class="m-mp-link">${esc(it.ctaText || (strict ? '' : '자세히 보기'))} ›</span>`}
                  </article>`
                    )
                    .join('')}
                </div>
              </div>
            </div>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
  }

  // 10) 카테고리 탭 + 요금제 큐레이션 카드 (와이어프레임: 나에게 맞는 요금제 큐레이션)
  if (type === 'plan-curation') {
    const tabs = Array.isArray(sec.tabs) && sec.tabs.length ? sec.tabs : strict ? [] : ['추천', '0 청년', '시니어', '키즈'];
    const plan = sec.plan || {};
    const perks = Array.isArray(sec.perks) ? sec.perks.slice(0, strict ? undefined : 4) : [];
    const perkIcons = ['👑', '🎬', '💎', '⌚'];
    return `
      <section class="m-sec m-bg-tint" data-section="plan-${idx}">
        <div class="ev-inner">
          <div class="m-left-head">
            ${sec.eyebrow ? `<p class="m-left-eyebrow">${esc(sec.eyebrow)}</p>` : ''}
            <h2 class="m-left-title">${renderTwoTone(sec.title || (strict ? '' : '나에게 맞는 요금제 큐레이션'), sec.highlightWord || '')}</h2>
          </div>
          <div class="m-tab-toolbar">
            <div class="m-tab-pills">
              ${tabs
                .map(
                  (tb, ti) =>
                    `<button type="button" class="m-tab-pill${ti === 0 ? ' is-active' : ''}" onclick="this.parentElement.querySelectorAll('.m-tab-pill').forEach(b=>b.classList.remove('is-active'));this.classList.add('is-active');">${esc(
                      tb
                    )}</button>`
                )
                .join('')}
            </div>
            <div class="m-carousel-nav m-nav-inline">
              <span class="m-nav-circle">‹</span>
              <span class="m-nav-circle">›</span>
            </div>
          </div>
          <div class="m-plan-split">
            <div class="m-plan-main">
              <div>
                <span class="m-plan-badge">${esc(plan.badge || (strict ? '' : '다이렉트 플랜'))}</span>
                <h3 class="m-plan-name">${esc(plan.name || (strict ? '' : '다이렉트5G 62'))}</h3>
                <p class="m-plan-data">${esc(plan.data || (strict ? '' : '데이터 무제한 + 추가 테더링 60GB'))}</p>
              </div>
              <div class="m-plan-bottom">
                ${strict && !plan.ctaText ? '' : `<a class="m-plan-link" href="#plan-detail">${esc(plan.ctaText || (strict ? '' : '자세히 보기'))} ›</a>`}
                <strong class="m-plan-price">${esc(plan.price || (strict ? '' : '월 62,000원'))}</strong>
              </div>
            </div>
            <div class="m-plan-perks">
              ${perks
                .map(
                  (pk, pi) => `
              <div class="m-perk-row">
                <span class="m-perk-icon">${perkIcons[pi % perkIcons.length]}</span>
                <span class="m-perk-text">${esc(typeof pk === 'string' ? pk : pk.title || pk.text || '')}</span>
              </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>`;
  }

  // 11) 자주 묻는 질문 Q/A 아코디언 (와이어프레임: FAQ)
  if (type === 'faq-accordion') {
    const faqs = Array.isArray(sec.faqs) ? sec.faqs : Array.isArray(sec.items) ? sec.items : [];
    return `
      <section class="m-sec m-bg-white" data-section="faq-${idx}">
        <div class="ev-inner">
          <div class="m-left-head">
            ${sec.eyebrow ? `<p class="m-left-eyebrow">${esc(sec.eyebrow)}</p>` : ''}
            <h2 class="m-left-title">${esc(sec.title || (strict ? '' : '자주 묻는 질문'))}</h2>
          </div>
          <div class="m-faq-list">
            ${faqs
              .map(
                (f, fi) => `
            <div class="m-faq-item${fi === 0 ? ' is-open' : ''}">
              <button type="button" class="m-faq-q" onclick="this.parentElement.classList.toggle('is-open')">
                <span class="m-faq-badge-q">Q.</span>
                <span class="m-faq-qtext">${esc(f.q || f.question || '')}</span>
                <span class="m-faq-arrow">⌄</span>
              </button>
              <div class="m-faq-a">
                <span class="m-faq-badge-a">A.</span>
                <p class="m-faq-atext">${esc(f.a || f.answer || (strict ? '' : '자세한 내용은 이벤트 상세 안내에서 확인하실 수 있습니다.'))}</p>
              </div>
            </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
  }

  // 12) 참여 방법 / 혜택 STEP 가이드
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

export function renderBlueprintToHtml(
  blueprint,
  {
    layoutMode = 'pc-full',
    images = {},
    kvPlacement = null,
    kvTextAlign = null,
    kvTextTone = 'auto',
    kvImgPos = 'center',
    kvImgFit = 'cover',
  } = {}
) {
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
    preserveCopy: Boolean(blueprint?.preserveCopy),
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

    /* === HERO VARIANTS (Samsung-style Seamless BG + Flexible Text Position) === */
    .m-hero-card-sec { width: 100%; background: ${t.bg}; padding: 36px 0 28px; }
    .m-hero-banner-card { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 44px; min-height: 410px; padding: 56px 68px; border-radius: 30px; background: ${t.heroBgGradient}; color: ${t.heroTextColor}; box-shadow: 0 22px 54px rgba(15,23,42,0.10); overflow: hidden; }
    .m-hero-banner-card.m-hero-pos-left { flex-direction: row-reverse; }
    .m-hero-banner-card.m-hero-banner-bottom { flex-direction: column; text-align: center; gap: 32px; padding: 52px 56px 44px; }
    .m-hero-banner-card.m-hero-banner-bottom .m-hero-banner-copy { text-align: center; max-width: 780px; }
    .m-hero-banner-copy { flex: 1; text-align: left; }
    .m-hero-banner-title { font-size: 46px; font-weight: 900; line-height: 1.2; letter-spacing: -0.03em; margin-bottom: 16px; word-break: keep-all; }
    .m-hb-t1 { display: block; font-size: 28px; font-weight: 700; opacity: 0.92; margin-bottom: 6px; }
    .m-hb-t2 { display: block; }
    .m-hero-banner-sub { font-size: 19px; opacity: 0.88; line-height: 1.5; margin-bottom: 24px; word-break: keep-all; }
    .m-hero-banner-visual { width: 380px; height: 290px; flex-shrink: 0; border-radius: 24px; overflow: hidden; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); }
    .m-hero-banner-visual-wide { width: 100%; height: 340px; }

    .m-hero { width: 100%; background: ${t.heroBgGradient}; color: ${t.heroTextColor}; position: relative; overflow: hidden; }
    .m-hero-split { padding: 88px 0 84px; }
    .m-hero-split-grid { display: flex; align-items: center; justify-content: space-between; gap: 44px; }
    .m-hero-split-grid.m-hero-pos-left { flex-direction: row-reverse; }
    .m-hero-copy { flex: 1; text-align: left; }
    .m-hero-art-box { width: 440px; height: 360px; flex-shrink: 0; border-radius: 30px; overflow: hidden; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.2); box-shadow: 0 28px 64px rgba(0,0,0,0.34); }
    .m-hero-visual-clean { background: transparent !important; border: none !important; box-shadow: none !important; }
    .m-hero-art-img { width: 100%; height: 100%; object-fit: cover; display: block; }

    /* Seamless Full-Bleed Background & Borderless Feather Blend */
    .m-hero-bg-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; display: block; }
    .m-hero-blend-layer { position: absolute; z-index: 0; overflow: hidden; pointer-events: none; }
    .m-hero-blend-img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .m-hero-float-svg { position: absolute; z-index: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; opacity: 0.94; }
    .m-blend-for-left { top: 0; right: 0; bottom: 0; width: 62%; -webkit-mask-image: linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 16%, #000 34%, #000 100%); mask-image: linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 16%, #000 34%, #000 100%); }
    .m-blend-for-right { top: 0; left: 0; bottom: 0; width: 62%; -webkit-mask-image: linear-gradient(to left, transparent 0%, rgba(0,0,0,0.45) 16%, #000 34%, #000 100%); mask-image: linear-gradient(to left, transparent 0%, rgba(0,0,0,0.45) 16%, #000 34%, #000 100%); }
    .m-blend-for-top { left: 0; right: 0; bottom: 0; height: 64%; -webkit-mask-image: linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 18%, #000 38%, #000 100%); mask-image: linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 18%, #000 38%, #000 100%); }
    .m-blend-for-center { inset: 0; opacity: 0.88; }

    /* Seamless Hero & Card Layout Alignment (좌측 / 우측 / 상단 / 중앙) */
    .m-hero.m-hero-seamless { min-height: 580px; display: flex; align-items: stretch; }
    .m-hero-seamless-inner { position: relative; z-index: 2; display: flex; width: ${isPcBoxed ? '100%' : '1180px'}; max-width: 1180px; min-height: 580px; padding: 72px 60px; }
    .m-hero-seamless-copy { position: relative; z-index: 2; flex: 0 1 auto; }

    .m-hero.m-kv-align-left .m-hero-seamless-inner { align-items: center; justify-content: flex-start; }
    .m-hero.m-kv-align-left .m-hero-seamless-copy { max-width: 540px; text-align: left; }
    .m-hero.m-kv-align-right .m-hero-seamless-inner { align-items: center; justify-content: flex-end; }
    .m-hero.m-kv-align-right .m-hero-seamless-copy { max-width: 540px; text-align: left; }
    .m-hero.m-kv-align-top .m-hero-seamless-inner { align-items: flex-start; justify-content: center; min-height: 620px; padding-top: 68px; }
    .m-hero.m-kv-align-top .m-hero-seamless-copy { max-width: 780px; text-align: center; }
    .m-hero.m-kv-align-center .m-hero-seamless-inner { align-items: center; justify-content: center; }
    .m-hero.m-kv-align-center .m-hero-seamless-copy { max-width: 780px; text-align: center; }

    .m-hero-banner-card.m-hero-seamless { min-height: 430px; padding: 60px 68px; }
    .m-hero-banner-card.m-kv-align-left { justify-content: flex-start; align-items: center; }
    .m-hero-banner-card.m-kv-align-left .m-hero-seamless-copy { max-width: 520px; text-align: left; }
    .m-hero-banner-card.m-kv-align-right { justify-content: flex-end; align-items: center; }
    .m-hero-banner-card.m-kv-align-right .m-hero-seamless-copy { max-width: 520px; text-align: left; }
    .m-hero-banner-card.m-kv-align-top { justify-content: center; align-items: flex-start; min-height: 500px; padding-top: 52px; }
    .m-hero-banner-card.m-kv-align-top .m-hero-seamless-copy { max-width: 760px; text-align: center; }
    .m-hero-banner-card.m-kv-align-center { justify-content: center; align-items: center; min-height: 450px; }
    .m-hero-banner-card.m-kv-align-center .m-hero-seamless-copy { max-width: 760px; text-align: center; }

    /* Subtle Directional Readability Fade (Zero Muddy Dark Box on Light Samsung KVs) */
    .m-hero-dir-scrim { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
    .m-kv-tone-dark.m-kv-align-left .m-hero-dir-scrim { background: linear-gradient(90deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.12) 42%, rgba(255,255,255,0) 66%); }
    .m-kv-tone-dark.m-kv-align-right .m-hero-dir-scrim { background: linear-gradient(270deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.12) 42%, rgba(255,255,255,0) 66%); }
    .m-kv-tone-dark.m-kv-align-top .m-hero-dir-scrim { background: linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.14) 44%, rgba(255,255,255,0) 68%); }
    .m-kv-tone-dark.m-kv-align-center .m-hero-dir-scrim { background: radial-gradient(ellipse at center, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0.14) 52%, rgba(255,255,255,0) 80%); }

    .m-kv-tone-light.m-kv-align-left .m-hero-dir-scrim { background: linear-gradient(90deg, rgba(10,12,28,0.56) 0%, rgba(10,12,28,0.18) 46%, rgba(10,12,28,0) 74%); }
    .m-kv-tone-light.m-kv-align-right .m-hero-dir-scrim { background: linear-gradient(270deg, rgba(10,12,28,0.56) 0%, rgba(10,12,28,0.18) 46%, rgba(10,12,28,0) 74%); }
    .m-kv-tone-light.m-kv-align-top .m-hero-dir-scrim { background: linear-gradient(180deg, rgba(10,12,28,0.56) 0%, rgba(10,12,28,0.18) 46%, rgba(10,12,28,0) 74%); }
    .m-kv-tone-light.m-kv-align-center .m-hero-dir-scrim { background: radial-gradient(ellipse at center, rgba(10,12,28,0.56) 0%, rgba(10,12,28,0.26) 56%, rgba(10,12,28,0.1) 100%); }

    /* Text Tone Overrides (Dark Text for Bright Samsung KVs vs White Text for Dark KVs) */
    .m-kv-tone-dark { color: #111111; }
    .m-kv-tone-dark .m-hero-sub, .m-kv-tone-dark .m-hero-banner-sub { color: #2F3440; opacity: 0.92; }
    .m-kv-tone-dark .m-hero-pill { background: rgba(255,255,255,0.72); border-color: rgba(17,17,17,0.14); color: #111111; }
    .m-kv-tone-dark .m-cta-primary { background: #111111; color: #FFFFFF; box-shadow: 0 12px 26px rgba(17,17,17,0.18); }

    .m-kv-tone-light { color: #FFFFFF; }
    .m-kv-tone-light .m-hero-sub, .m-kv-tone-light .m-hero-banner-sub { color: #FFFFFF; opacity: 0.92; }
    .m-kv-tone-light .m-hero-pill { background: rgba(255,255,255,0.16); border-color: rgba(255,255,255,0.32); color: #FFFFFF; }
    .m-kv-tone-light .m-cta-primary { background: #FFFFFF; color: #111111; box-shadow: 0 14px 32px rgba(0,0,0,0.26); }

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

    /* === WIREFRAME REAL-WORLD MODULES (7종) === */
    .m-sec-compact { padding: 32px 0 48px; }
    .m-left-head { margin-bottom: 28px; text-align: left; }
    .m-left-eyebrow { font-size: 14px; font-weight: 700; color: ${t.primary}; margin-bottom: 6px; }
    .m-left-title { font-size: 34px; font-weight: 900; letter-spacing: -0.03em; color: ${t.text}; word-break: keep-all; }

    /* Highlight Box */
    .m-hl-wrap { background: ${t.cardSurface}; border: 1px solid ${t.border}; border-radius: 24px; overflow: hidden; box-shadow: 0 10px 28px rgba(15,23,42,0.04); }
    .m-hl-head { width: 100%; background: transparent; border: 0; cursor: pointer; display: flex; align-items: center; justify-content: space-between; padding: 26px 34px; font-family: inherit; text-align: left; border-bottom: 1px solid ${t.border}; }
    .m-hl-title { font-size: 24px; font-weight: 800; color: ${t.text}; letter-spacing: -0.03em; }
    .m-hl-chev { font-size: 22px; color: ${t.muted}; transition: transform 0.18s; }
    .m-hl-wrap.is-closed .m-hl-chev { transform: rotate(180deg); }
    .m-hl-wrap.is-closed .m-hl-body { display: none; }
    .m-hl-body { padding: 26px 34px 30px; background: ${isDarkBg ? '#141724' : '#FAFBFD'}; }
    .m-hl-list { list-style: none; display: flex; flex-direction: column; gap: 16px; }
    .m-hl-list li { display: flex; align-items: center; gap: 14px; font-size: 17px; font-weight: 500; color: ${t.text}; line-height: 1.45; }
    .m-hl-dot { width: 7px; height: 7px; border-radius: 50%; background: ${t.primary}; flex-shrink: 0; }

    /* Carousel Nav & Tabs */
    .m-carousel-nav { display: flex; justify-content: flex-end; gap: 8px; margin-top: 22px; }
    .m-nav-inline { margin-top: 0; }
    .m-nav-circle { width: 40px; height: 40px; border-radius: 50%; border: 1px solid ${t.border}; background: ${t.cardSurface}; color: ${t.text}; font-size: 20px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(15,23,42,0.05); }
    .m-tab-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
    .m-tab-pills { display: flex; flex-wrap: wrap; gap: 10px; }
    .m-tab-pill { min-width: 112px; height: 44px; padding: 0 22px; border-radius: 999px; border: 1px solid ${t.border}; background: ${t.cardSurface}; color: ${t.muted}; font-family: inherit; font-size: 15px; font-weight: 700; cursor: pointer; }
    .m-tab-pill.is-active { background: ${t.primary}; border-color: ${t.primary}; color: #FFFFFF; box-shadow: 0 8px 18px rgba(54,23,206,0.2); }

    /* Showcase Split (Left Title + Right 2 Product Cards) */
    .m-showcase-grid { display: flex; align-items: center; gap: 36px; }
    .m-showcase-side { width: 250px; flex-shrink: 0; }
    .m-side-eyebrow { font-size: 14px; font-weight: 700; color: ${t.primary}; margin-bottom: 10px; }
    .m-side-title { font-size: 36px; font-weight: 900; line-height: 1.24; letter-spacing: -0.03em; color: ${t.text}; margin-bottom: 14px; word-break: keep-all; }
    .m-side-sub { font-size: 18px; font-weight: 600; color: ${t.muted}; word-break: keep-all; }
    .m-showcase-cards { flex: 1; display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
    .m-sc-card { background: ${t.cardSurface}; border: 1px solid ${t.border}; border-radius: 26px; padding: 26px 24px; box-shadow: 0 16px 38px rgba(15,23,42,0.06); display: flex; flex-direction: column; gap: 18px; }
    .m-sc-top-price { text-align: center; font-size: 20px; font-weight: 900; color: ${t.text}; letter-spacing: -0.02em; }
    .m-sc-main { display: flex; align-items: center; gap: 16px; flex: 1; }
    .m-sc-visual { width: 132px; height: 184px; flex-shrink: 0; border-radius: 18px; background: ${isDarkBg ? '#181C2B' : '#F4F6FB'}; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .m-sc-info { flex: 1; min-width: 0; }
    .m-sc-name { font-size: 19px; font-weight: 800; color: ${t.text}; margin-bottom: 6px; word-break: keep-all; }
    .m-sc-spec { font-size: 12px; color: ${t.muted}; margin-bottom: 10px; }
    .m-sc-dots { display: flex; gap: 6px; margin-bottom: 16px; }
    .m-color-dot { width: 12px; height: 12px; border-radius: 50%; border: 1px solid rgba(0,0,0,0.12); display: inline-block; }
    .m-sc-disc-box { padding-top: 10px; border-top: 1px solid ${t.border}; }
    .m-sc-disc-lbl { display: block; font-size: 12px; color: ${t.muted}; margin-bottom: 3px; }
    .m-sc-disc-val { font-size: 17px; font-weight: 900; color: ${t.accent}; }
    .m-sc-cta { display: block; width: 100%; text-align: center; background: ${isDarkBg ? t.primary : '#161A26'}; color: #FFFFFF; font-size: 15px; font-weight: 800; padding: 14px 16px; border-radius: 14px; text-decoration: none; }

    /* Tabbed Collection (Horizontal Split Product Cards) */
    .m-col-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 22px; }
    .m-col-card { background: ${t.cardSurface}; border: 1px solid ${t.border}; border-radius: 26px; padding: 28px 24px; display: flex; gap: 22px; box-shadow: 0 16px 38px rgba(15,23,42,0.05); }
    .m-col-left { width: 174px; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: space-between; text-align: center; gap: 12px; }
    .m-col-visual { width: 136px; height: 164px; border-radius: 18px; background: ${isDarkBg ? '#181C2B' : '#F4F6FB'}; display: flex; align-items: center; justify-content: center; }
    .m-col-name { font-size: 20px; font-weight: 900; color: ${t.text}; }
    .m-col-cta { display: block; width: 100%; background: ${isDarkBg ? t.primary : '#161A26'}; color: #FFFFFF; font-size: 14px; font-weight: 800; padding: 12px 14px; border-radius: 12px; text-decoration: none; }
    .m-col-right { flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 14px; min-width: 0; }
    .m-col-rows { display: flex; flex-direction: column; gap: 10px; }
    .m-col-row { background: ${isDarkBg ? '#161A2B' : '#F6F8FC'}; border-radius: 14px; padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .m-col-rk { font-size: 13px; font-weight: 700; color: ${t.text}; }
    .m-col-rsub { font-size: 11px; color: ${t.muted}; margin-top: 2px; }
    .m-col-rv { font-size: 15px; font-weight: 900; color: ${t.primary}; white-space: nowrap; }
    .m-col-total { display: flex; align-items: baseline; justify-content: space-between; padding: 12px 6px 0; border-top: 1px solid ${t.border}; }
    .m-col-tk { font-size: 15px; font-weight: 800; color: ${t.text}; }
    .m-col-tv { font-size: 24px; font-weight: 900; color: ${t.accent}; }

    /* Asymmetric 1+2 Benefit Hub */
    .m-hub-grid { display: grid; grid-template-columns: 1.28fr 1fr; gap: 22px; }
    .m-hub-main { background: linear-gradient(155deg, ${t.darkSurface} 0%, #232A4A 100%); color: #FFFFFF; border-radius: 28px; padding: 36px 34px 30px; display: flex; flex-direction: column; justify-content: space-between; gap: 22px; box-shadow: 0 22px 48px rgba(15,23,42,0.14); }
    .m-hub-main-title { font-size: 30px; font-weight: 900; line-height: 1.28; letter-spacing: -0.03em; margin-bottom: 8px; word-break: keep-all; }
    .m-hub-main-sub { font-size: 15px; opacity: 0.82; }
    .m-hub-main-visual { width: 100%; height: 230px; border-radius: 20px; overflow: hidden; background: rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; }
    .m-hub-main-foot { text-align: center; }
    .m-hub-cta { display: inline-flex; align-items: center; justify-content: center; min-width: 240px; background: #FFFFFF; color: #111111; font-size: 16px; font-weight: 800; padding: 14px 30px; border-radius: 999px; text-decoration: none; margin-bottom: 14px; }
    .m-hub-note { font-size: 12px; opacity: 0.72; word-break: keep-all; }
    .m-hub-side { display: flex; flex-direction: column; gap: 22px; }
    .m-hub-mini { flex: 1; background: ${t.cardSurface}; border: 1px solid ${t.border}; border-radius: 26px; padding: 28px 26px; display: flex; align-items: center; justify-content: space-between; gap: 18px; box-shadow: 0 14px 32px rgba(15,23,42,0.05); }
    .m-hub-mini-copy { flex: 1; display: flex; flex-direction: column; gap: 10px; }
    .m-hub-mini-eyebrow { font-size: 13px; font-weight: 700; color: ${t.primary}; }
    .m-hub-mini-title { font-size: 22px; font-weight: 900; line-height: 1.3; color: ${t.text}; word-break: keep-all; }
    .m-hub-mini-link { font-size: 14px; font-weight: 800; color: ${t.text}; text-decoration: none; margin-top: 6px; }
    .m-hub-mini-thumb { width: 126px; height: 126px; flex-shrink: 0; border-radius: 18px; background: ${isDarkBg ? '#181C2B' : '#F3F6FF'}; display: flex; align-items: center; justify-content: center; overflow: hidden; }

    /* Promo Card + 4-Product Shelf */
    .m-shelf-rows { display: flex; flex-direction: column; gap: 44px; }
    .m-shelf-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
    .m-shelf-sub { font-size: 24px; font-weight: 800; color: ${t.text}; }
    .m-shelf-grid { display: flex; gap: 20px; align-items: stretch; }
    .m-shelf-promo { width: 258px; flex-shrink: 0; border-radius: 26px; padding: 34px 26px; background: linear-gradient(155deg, ${t.darkSurface} 0%, ${t.primary} 100%); color: #FFFFFF; display: flex; flex-direction: column; justify-content: space-between; min-height: 310px; }
    .m-shelf-promo.is-alt { background: linear-gradient(155deg, #1E1B2E 0%, ${t.accent} 100%); }
    .m-sp-title { font-size: 26px; font-weight: 900; line-height: 1.25; margin-bottom: 12px; word-break: keep-all; }
    .m-sp-sub { font-size: 15px; opacity: 0.9; line-height: 1.48; word-break: keep-all; }
    .m-sp-period { font-size: 13px; font-weight: 700; opacity: 0.85; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.2); }
    .m-shelf-items { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
    .m-mini-prod { background: ${t.cardSurface}; border: 1px solid ${t.border}; border-radius: 22px; padding: 20px 14px; display: flex; flex-direction: column; align-items: center; text-align: center; justify-content: space-between; gap: 10px; }
    .m-mp-img { width: 100%; height: 148px; border-radius: 16px; background: ${isDarkBg ? '#181C2B' : '#F6F8FC'}; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .m-mp-name { font-size: 15px; font-weight: 800; color: ${t.text}; word-break: keep-all; }
    .m-mp-price { font-size: 16px; font-weight: 900; color: ${t.primary}; }
    .m-mp-link { font-size: 13px; font-weight: 600; color: ${t.muted}; }

    /* Plan Curation Split */
    .m-plan-split { display: grid; grid-template-columns: 1.35fr 1fr; gap: 22px; }
    .m-plan-main { background: linear-gradient(145deg, ${t.darkSurface} 0%, ${t.primary} 100%); color: #FFFFFF; border-radius: 28px; padding: 36px 38px; min-height: 310px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 20px 44px rgba(54,23,206,0.18); }
    .m-plan-badge { display: inline-block; background: rgba(255,255,255,0.2); color: #FFFFFF; font-size: 13px; font-weight: 800; padding: 6px 14px; border-radius: 999px; margin-bottom: 18px; }
    .m-plan-name { font-size: 34px; font-weight: 900; letter-spacing: -0.03em; margin-bottom: 10px; }
    .m-plan-data { font-size: 18px; opacity: 0.9; }
    .m-plan-bottom { display: flex; align-items: baseline; justify-content: space-between; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.2); }
    .m-plan-link { font-size: 16px; font-weight: 700; color: #FFFFFF; text-decoration: none; opacity: 0.92; }
    .m-plan-price { font-size: 32px; font-weight: 900; letter-spacing: -0.02em; }
    .m-plan-perks { background: ${t.cardSurface}; border: 1px solid ${t.border}; border-radius: 28px; padding: 30px 32px; display: flex; flex-direction: column; justify-content: center; gap: 18px; box-shadow: 0 14px 34px rgba(15,23,42,0.05); }
    .m-perk-row { display: flex; align-items: center; gap: 16px; }
    .m-perk-icon { width: 42px; height: 42px; border-radius: 12px; background: ${isDarkBg ? '#1C2236' : '#EFF4FF'}; display: inline-flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
    .m-perk-text { font-size: 16px; font-weight: 700; color: ${t.text}; line-height: 1.4; word-break: keep-all; }

    /* FAQ Accordion */
    .m-faq-list { border-top: 2px solid ${t.text}; }
    .m-faq-item { border-bottom: 1px solid ${t.border}; }
    .m-faq-q { width: 100%; background: transparent; border: 0; cursor: pointer; display: flex; align-items: center; gap: 16px; padding: 26px 20px; font-family: inherit; text-align: left; }
    .m-faq-badge-q { font-size: 24px; font-weight: 900; color: ${t.primary}; flex-shrink: 0; }
    .m-faq-qtext { flex: 1; font-size: 19px; font-weight: 700; color: ${t.text}; word-break: keep-all; }
    .m-faq-arrow { font-size: 22px; color: ${t.muted}; transition: transform 0.18s; }
    .m-faq-item.is-open .m-faq-arrow { transform: rotate(180deg); }
    .m-faq-a { display: none; padding: 24px 24px 28px 20px; background: ${isDarkBg ? '#151824' : '#F8F9FC'}; gap: 16px; align-items: flex-start; }
    .m-faq-item.is-open .m-faq-a { display: flex; }
    .m-faq-badge-a { font-size: 24px; font-weight: 900; color: ${t.accent}; flex-shrink: 0; }
    .m-faq-atext { font-size: 16px; color: ${t.muted}; line-height: 1.6; word-break: keep-all; }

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
      .m-hero-split-grid, .m-hero-split-grid.m-hero-pos-left { flex-direction: column; text-align: center; gap: 32px; }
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
      .m-hero-banner-card, .m-hero-banner-card.m-hero-pos-left { flex-direction: column; padding: 40px 32px; gap: 28px; text-align: center; }
      .m-hero-banner-card.m-hero-seamless { min-height: 460px; padding: 48px 32px; justify-content: flex-start; align-items: center; }
      .m-hero-banner-card.m-hero-seamless .m-hero-seamless-copy { max-width: 100%; text-align: center; }
      .m-hero.m-hero-seamless { min-height: 540px; }
      .m-hero-seamless-inner { min-height: 540px; padding: 56px 40px; align-items: flex-start !important; justify-content: center !important; }
      .m-hero.m-hero-seamless .m-hero-seamless-copy { max-width: 100%; text-align: center; }
      .m-blend-for-left, .m-blend-for-right { top: auto; left: 0; right: 0; bottom: 0; width: 100%; height: 56%; -webkit-mask-image: linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 20%, #000 42%, #000 100%); mask-image: linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 20%, #000 42%, #000 100%); }
      .m-kv-tone-dark .m-hero-dir-scrim { background: linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.22) 48%, rgba(255,255,255,0) 76%) !important; }
      .m-kv-tone-light .m-hero-dir-scrim { background: linear-gradient(180deg, rgba(10,12,28,0.62) 0%, rgba(10,12,28,0.26) 50%, rgba(10,12,28,0) 78%) !important; }
      .m-hero-banner-copy { text-align: center; }
      .m-hero-banner-title { font-size: 40px; }
      .m-hero-banner-visual, .m-hero-banner-visual-wide { width: 100%; height: 280px; }
      .m-left-title { font-size: 34px; }
      .m-showcase-grid, .m-shelf-grid { flex-direction: column; }
      .m-showcase-side, .m-shelf-promo { width: 100%; min-height: auto; }
      .m-showcase-cards, .m-col-grid, .m-hub-grid, .m-plan-split { grid-template-columns: 1fr; }
      .m-shelf-items { grid-template-columns: repeat(2, 1fr); }
      .m-col-card { flex-direction: column; }
      .m-col-left { width: 100%; }
      .m-faq-qtext { font-size: 21px; }
      .m-faq-atext { font-size: 18px; }
    }
  </style>
</head>
<body>
  <main class="ev-page">
    <div class="ev-boxed-wrap">
${renderHeroSection(hero, t, images, { kvPlacement, kvTextAlign, kvTextTone, kvImgPos, kvImgFit })}
${renderLineBanner(blueprint?.lineBanner, hero, t.preserveCopy)}
${sectionsHtml}
    </div>
  </main>
</body>
</html>`;
}
