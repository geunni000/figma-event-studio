/**
 * DOM -> Figma Bridge v2.0 (Hierarchical Auto Layout Tree + Nested Group SVG)
 *
 * 핵심 기능:
 * 1. DOM의 실제 Flex / Grid / Padding / Gap / 정렬 구조를 분석해 계층형 씬 트리(scene.tree)로 추출
 *    - 각 컨테이너마다 Figma Auto Layout 메타데이터(VERTICAL / HORIZONTAL / Grid Row 분해 / Padding / Gap / Alignment) 자동 추론
 *    - 인라인 강조 텍스트(<h2>... <span class="m-accent">...</span></h2>)를 쪼개지 않고 단일 Rich Text 노드로 병합
 * 2. Figma Cmd+V 붙여넣기용 SVG 생성 시 중첩 <g> 계층 구조 보존 (섹션 → 1180 컨테이너 → 그리드 → 카드 → 버튼)
 * 3. Companion Figma Plugin(figma-plugin/code.js)에 전달하면 진짜 Figma 네이티브 Auto Layout 프레임으로 100% 재구성
 */

function parseRgba(colorStr) {
  if (!colorStr || colorStr === 'transparent' || colorStr === 'none') return null;
  const rgbaMatch = colorStr.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/i);
  if (rgbaMatch) {
    const a = rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1;
    if (a <= 0.001) return null;
    return {
      r: Number(rgbaMatch[1]) / 255,
      g: Number(rgbaMatch[2]) / 255,
      b: Number(rgbaMatch[3]) / 255,
      a,
      css: `rgba(${Math.round(Number(rgbaMatch[1]))}, ${Math.round(Number(rgbaMatch[2]))}, ${Math.round(Number(rgbaMatch[3]))}, ${a})`,
      hex: rgbToHex(Number(rgbaMatch[1]), Number(rgbaMatch[2]), Number(rgbaMatch[3])),
    };
  }
  const hexMatch = colorStr.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return { r: r / 255, g: g / 255, b: b / 255, a: 1, css: `#${hex}`, hex: `#${hex}` };
  }
  return null;
}

function rgbToHex(r, g, b) {
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function parseLinearGradient(bgImage) {
  if (!bgImage || !bgImage.includes('linear-gradient(')) return null;
  const start = bgImage.indexOf('linear-gradient(');
  if (start === -1) return null;

  let depth = 0;
  let end = -1;
  for (let i = start + 'linear-gradient('.length; i < bgImage.length; i++) {
    if (bgImage[i] === '(') depth++;
    else if (bgImage[i] === ')') {
      if (depth === 0) {
        end = i;
        break;
      }
      depth--;
    }
  }
  if (end === -1) return null;

  const inner = bgImage.slice(start + 'linear-gradient('.length, end);
  const parts = [];
  let buf = '';
  let pDepth = 0;
  for (const ch of inner) {
    if (ch === '(') pDepth++;
    else if (ch === ')') pDepth--;
    if (ch === ',' && pDepth === 0) {
      parts.push(buf.trim());
      buf = '';
    } else {
      buf += ch;
    }
  }
  if (buf.trim()) parts.push(buf.trim());
  if (parts.length < 2) return null;

  let angleDeg = 180;
  let stopStartIdx = 0;
  const first = parts[0].toLowerCase();
  if (first.endsWith('deg')) {
    angleDeg = parseFloat(first) || 180;
    stopStartIdx = 1;
  } else if (first.startsWith('to ')) {
    if (first.includes('right') && first.includes('bottom')) angleDeg = 135;
    else if (first.includes('right')) angleDeg = 90;
    else if (first.includes('left')) angleDeg = 270;
    else if (first.includes('top')) angleDeg = 0;
    else angleDeg = 180;
    stopStartIdx = 1;
  }

  const rawStops = parts.slice(stopStartIdx);
  const stops = [];
  rawStops.forEach((raw, idx) => {
    const colorMatch = raw.match(/(rgba?\([^)]+\)|#[0-9a-f]{3,6})/i);
    if (!colorMatch) return;
    const color = parseRgba(colorMatch[1]);
    if (!color) return;
    const pctMatch = raw.slice(colorMatch.index + colorMatch[0].length).match(/([\d.]+)%/);
    const position = pctMatch
      ? Math.max(0, Math.min(1, Number(pctMatch[1]) / 100))
      : rawStops.length > 1
      ? idx / (rawStops.length - 1)
      : 0;
    stops.push({ position, color });
  });

  if (stops.length < 2) return null;
  return { angleDeg, stops };
}

function parseBoxShadow(shadowStr) {
  if (!shadowStr || shadowStr === 'none') return null;
  const colorMatch = shadowStr.match(/rgba?\([^)]+\)|#[0-9a-f]{3,6}/i);
  const color = colorMatch ? parseRgba(colorMatch[0]) : { r: 0, g: 0, b: 0, a: 0.16, hex: '#000000' };
  const cleaned = colorMatch ? shadowStr.replace(colorMatch[0], '') : shadowStr;
  const nums = cleaned.match(/-?[\d.]+px/g)?.map((n) => parseFloat(n)) || [];
  if (nums.length < 2) return null;
  return {
    offsetX: Math.round(nums[0] || 0),
    offsetY: Math.round(nums[1] || 0),
    blur: Math.round(nums[2] || 0),
    spread: Math.round(nums[3] || 0),
    color,
  };
}

function getBorderInfo(style) {
  const sides = ['Top', 'Right', 'Bottom', 'Left'];
  const widths = sides.map((s) => parseFloat(style[`border${s}Width`]) || 0);
  const colors = sides.map((s) => parseRgba(style[`border${s}Color`]));
  const styles = sides.map((s) => style[`border${s}Style`]);

  const uniform =
    widths[0] > 0 &&
    widths.every((w) => Math.abs(w - widths[0]) < 0.5) &&
    styles.every((s) => s && s !== 'none') &&
    colors[0];

  if (uniform) {
    return {
      uniform: true,
      width: Math.max(1, Math.round(widths[0])),
      color: colors[0],
      dashed: styles[0] === 'dashed',
    };
  }

  const sideLines = [];
  sides.forEach((side, i) => {
    if (widths[i] > 0 && styles[i] !== 'none' && colors[i]) {
      sideLines.push({
        side: side.toLowerCase(),
        width: Math.max(1, Math.round(widths[i])),
        color: colors[i],
        dashed: styles[i] === 'dashed',
      });
    }
  });

  return sideLines.length > 0 ? { uniform: false, sides: sideLines } : null;
}

function getSemanticLayerName(el, canvasWidth = 1920) {
  const sec = el.dataset?.section;
  if (sec) {
    const secMap = {
      'tds-gnb': 'GNB',
      'tds-event-title': 'Event Title',
      hero: 'Section / 01. Hero KV',
      'line-banner': 'Section / Line Banner',
      'tds-notice': 'Section / Notice (꼭 확인하세요)',
      'tds-sticky': 'Sticky CTA Bar',
      'tds-floating': 'Floating Quick Buttons',
      'tds-bottom-nav': 'Prev / Next Events',
      'tds-footer': 'Footer',
    };
    if (secMap[sec]) return secMap[sec];
    if (sec.startsWith('highlight')) return 'Section / Highlight';
    if (sec.startsWith('showcase')) return 'Section / Showcase';
    if (sec.startsWith('collection')) return 'Section / Collection';
    if (sec.startsWith('hub')) return 'Section / Benefit Hub';
    if (sec.startsWith('shelf')) return 'Section / Promo Shelf';
    if (sec.startsWith('plan')) return 'Section / Plan Curation';
    if (sec.startsWith('faq')) return 'Section / FAQ';
    if (sec.startsWith('bento')) return 'Section / Bento Benefits';
    if (sec.startsWith('products')) return 'Section / Products';
    if (sec.startsWith('coupons')) return 'Section / Coupons';
    if (sec.startsWith('event-bn') || sec.startsWith('event-banner')) return 'Section / Event Banner';
    if (sec.startsWith('steps')) return 'Section / Steps Guide';
    return `Section / ${sec}`;
  }

  const clsStr = typeof el.className === 'string' ? el.className.trim() : '';
  const classes = clsStr ? clsStr.split(/\s+/) : [];
  const first = classes[0] || '';

  const exactMap = {
    'tds-event-stage': canvasWidth < 1000 ? 'Event Body (MO 720)' : 'Event Body',
    'ev-boxed-wrap': 'Content Box',
    'ev-inner': canvasWidth < 1000 ? 'Inner (640)' : 'Inner (1180)',
    'm-hero-split-grid': 'Hero Split Grid',
    'm-hero-copy': 'Hero Copy',
    'm-hero-art-box': 'KV Artwork Frame',
    'm-hero-poster-frame': 'KV Poster Frame',
    'm-hero-center': 'Hero Copy',
    'm-hero-pills': 'Hero Pills',
    'm-hero-badge': 'Hero Badge',
    'm-cta-primary': 'CTA Button',
    'm-cta-solid': 'CTA Button',
    'm-card-cta': 'CTA Button',
    'm-eb-btn': 'Banner CTA Button',
    'ev-cta-btn': 'CTA Button',
    'm-timebar': 'D-Day Timeline',
    'm-line-banner': 'Line Banner Card',
    'm-sec-head': 'Section Header',
    'm-callout': 'Condition Callout',
    'm-bento-grid': 'Bento Grid',
    'm-bento-card': 'Benefit Card',
    'm-product-grid': 'Product Grid',
    'm-product-card': 'Product Card',
    'm-product-stage': 'Product Visual',
    'm-receipt': 'Price Receipt',
    'm-receipt-row': 'Receipt Row',
    'm-receipt-total': 'Final Price Row',
    'm-coupon-grid': 'Coupon Grid',
    'm-coupon-ticket': 'Coupon Ticket',
    'm-coupon-body': 'Coupon Body',
    'm-coupon-stub': 'Coupon Stub',
    'm-event-bn': 'Event Banner Card',
    'm-event-bn-copy': 'Banner Copy',
    'm-event-bn-visual': 'Banner Visual',
    'm-step-grid': 'Steps Grid',
    'm-step-card': 'Step Card',
    'ev-bento-grid': 'Bento Grid',
    'ev-bento-card': 'Benefit Card',
    'ev-product-grid': 'Product Grid',
    'ev-product-card': 'Product Card',
    'ev-coupon-grid': 'Coupon Grid',
    'ev-coupon-card': 'Coupon Card',
    'ev-step-list': 'Steps Grid',
    'ev-step-card': 'Step Card',
    'tds-notice-card': 'Notice Card',
    'tds-notice-head': 'Notice Header',
    'tds-notice-group': 'Notice Group',
    'tds-notice-items': 'Notice List',
  };

  for (const c of classes) {
    if (exactMap[c]) return exactMap[c];
  }

  if (first) {
    return first
      .replace(/^(ev|m|tds-pc|tds-mo|tds)-/, '')
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (m) => m.toUpperCase());
  }
  return el.tagName.toLowerCase();
}

function isNamedStructuralContainer(el) {
  if (el.dataset?.section) return true;
  const cls = typeof el.className === 'string' ? el.className : '';
  return /\b(ev-inner|m-sec-head|m-hero-copy|m-hero-split-grid|m-hero-banner-card|m-bento-grid|m-product-grid|m-coupon-grid|m-step-grid|m-bento-card|m-product-card|m-coupon-ticket|m-step-card|m-receipt|m-line-banner|m-event-bn|m-hl-wrap|m-showcase-grid|m-sc-card|m-col-grid|m-col-card|m-hub-grid|m-hub-main|m-hub-mini|m-shelf-grid|m-shelf-promo|m-mini-prod|m-plan-split|m-plan-main|m-plan-perks|m-faq-item|ev-bento-grid|ev-product-grid|ev-coupon-grid|ev-step-list)\b/.test(
    cls
  );
}

function isPureLayoutWrapper(el) {
  const cls = typeof el.className === 'string' ? el.className : '';
  return /\b(tds-event-stage|ev-boxed-wrap)\b/.test(cls);
}

function extractTextLines(doc, textNode, rootRect) {
  const text = textNode.textContent;
  if (!text || !text.trim()) return [];

  const range = doc.createRange();
  range.selectNodeContents(textNode);
  const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0.5 && r.height > 0.5);
  if (rects.length === 0) return [];

  if (rects.length === 1) {
    return [
      {
        text: text.replace(/\s+/g, ' ').trim(),
        x: rects[0].left - rootRect.left,
        y: rects[0].top - rootRect.top,
        width: rects[0].width,
        height: rects[0].height,
      },
    ];
  }

  const lines = [];
  let currentLineText = '';
  let currentTop = null;
  let lineLeft = Infinity;
  let lineRight = -Infinity;
  let lineBottom = -Infinity;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    range.setStart(textNode, i);
    range.setEnd(textNode, i + 1);
    const charRect = range.getBoundingClientRect();
    if (charRect.width === 0 && charRect.height === 0) {
      if (ch === ' ' || ch === '\n') currentLineText += ' ';
      continue;
    }

    if (currentTop !== null && Math.abs(charRect.top - currentTop) > Math.max(4, charRect.height * 0.45)) {
      const cleaned = currentLineText.replace(/\s+/g, ' ').trim();
      if (cleaned) {
        lines.push({
          text: cleaned,
          x: lineLeft - rootRect.left,
          y: currentTop - rootRect.top,
          width: Math.max(1, lineRight - lineLeft),
          height: Math.max(1, lineBottom - currentTop),
        });
      }
      currentLineText = ch;
      currentTop = charRect.top;
      lineLeft = charRect.left;
      lineRight = charRect.right;
      lineBottom = charRect.bottom;
    } else {
      if (currentTop === null) currentTop = charRect.top;
      currentLineText += ch;
      lineLeft = Math.min(lineLeft, charRect.left);
      lineRight = Math.max(lineRight, charRect.right);
      lineBottom = Math.max(lineBottom, charRect.bottom);
    }
  }

  const lastCleaned = currentLineText.replace(/\s+/g, ' ').trim();
  if (lastCleaned && currentTop !== null) {
    lines.push({
      text: lastCleaned,
      x: lineLeft - rootRect.left,
      y: currentTop - rootRect.top,
      width: Math.max(1, lineRight - lineLeft),
      height: Math.max(1, lineBottom - currentTop),
    });
  }

  return lines;
}

/**
 * <h2>놓치면 아까운 <span class="m-accent">4대 핵심 혜택</span></h2> 처럼
 * 배경/보더 없는 인라인 강조 태그가 섞인 텍스트 블록을 하나의 Rich Text 노드로 병합
 */
function canMergeInlineTextContainer(el, win) {
  const childEls = Array.from(el.children);
  if (childEls.length === 0) return false;
  const tag = el.tagName.toLowerCase();
  if (!['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'li', 'a', 'span'].includes(tag)) return false;

  let hasInlineTextEl = false;
  for (const child of childEls) {
    const cTag = child.tagName.toLowerCase();
    if (cTag === 'br') continue;
    if (!['span', 'strong', 'b', 'em', 'i', 'mark', 'small'].includes(cTag)) return false;
    if (child.children.length > 0) return false;
    const cs = win.getComputedStyle(child);
    if (cs.display !== 'inline') return false;
    const hasBox =
      parseRgba(cs.backgroundColor) ||
      parseLinearGradient(cs.backgroundImage) ||
      getBorderInfo(cs) ||
      (parseFloat(cs.paddingLeft) || 0) > 6 ||
      (parseFloat(cs.paddingRight) || 0) > 6;
    if (hasBox) return false;
    hasInlineTextEl = true;
  }
  return hasInlineTextEl && (el.textContent || '').trim().length > 0;
}

function buildRichTextNode(el, style, rootRect, doc, win, sectionGroup) {
  const segments = [];
  const allLines = [];
  let cursor = 0;

  for (const child of el.childNodes) {
    if (child.nodeType === 3) {
      const raw = child.textContent || '';
      const normalized = raw.replace(/\s+/g, ' ');
      if (!normalized.trim() && segments.length === 0) continue;
      if (!normalized) continue;
      const color = parseRgba(style.color) || { r: 0.1, g: 0.1, b: 0.1, a: 1, hex: '#1a1a1a' };
      const fontSize = Math.round((parseFloat(style.fontSize) || 14) * 10) / 10;
      const fontWeight = parseInt(style.fontWeight, 10) || 400;
      const lines = extractTextLines(doc, child, rootRect).map((l) => ({
        ...l,
        color,
        fontSize,
        fontWeight,
      }));
      allLines.push(...lines);
      segments.push({
        start: cursor,
        end: cursor + normalized.length,
        text: normalized,
        color,
        fontSize,
        fontWeight,
      });
      cursor += normalized.length;
    } else if (child.nodeType === 1) {
      if (child.tagName.toLowerCase() === 'br') {
        segments.push({
          start: cursor,
          end: cursor + 1,
          text: '\n',
          color: parseRgba(style.color) || { r: 0.1, g: 0.1, b: 0.1, a: 1, hex: '#1a1a1a' },
          fontSize: Math.round((parseFloat(style.fontSize) || 14) * 10) / 10,
          fontWeight: parseInt(style.fontWeight, 10) || 400,
        });
        cursor += 1;
        continue;
      }
      const cs = win.getComputedStyle(child);
      const color = parseRgba(cs.color) || parseRgba(style.color) || { r: 0.1, g: 0.1, b: 0.1, a: 1, hex: '#1a1a1a' };
      const fontSize = Math.round(parseFloat(cs.fontSize) || parseFloat(style.fontSize) || 14);
      const fontWeight = parseInt(cs.fontWeight, 10) || parseInt(style.fontWeight, 10) || 400;
      const raw = (child.textContent || '').replace(/\s+/g, ' ');
      if (!raw) continue;
      for (const tc of child.childNodes) {
        if (tc.nodeType === 3) {
          const lines = extractTextLines(doc, tc, rootRect).map((l) => ({
            ...l,
            color,
            fontSize,
            fontWeight,
          }));
          allLines.push(...lines);
        }
      }
      segments.push({
        start: cursor,
        end: cursor + raw.length,
        text: raw,
        color,
        fontSize,
        fontWeight,
      });
      cursor += raw.length;
    }
  }

  const fullText = segments.map((s) => s.text).join('').trim();
  if (!fullText || allLines.length === 0) return null;

  // 앞뒤 공백 트림에 맞춰 segment 오프셋 보정
  const rawFull = segments.map((s) => s.text).join('');
  const leadTrim = rawFull.length - rawFull.trimStart().length;
  const trimmedSegments = [];
  for (const s of segments) {
    const ns = Math.max(0, s.start - leadTrim);
    const ne = Math.min(fullText.length, s.end - leadTrim);
    if (ne > ns) {
      trimmedSegments.push({ ...s, start: ns, end: ne });
    }
  }

  const minX = Math.min(...allLines.map((l) => l.x));
  const minY = Math.min(...allLines.map((l) => l.y));
  const maxX = Math.max(...allLines.map((l) => l.x + l.width));
  const maxY = Math.max(...allLines.map((l) => l.y + l.height));
  const fontSize = parseFloat(style.fontSize) || 14;
  const fontWeight = parseInt(style.fontWeight, 10) || 400;
  const lineHeightPx = parseFloat(style.lineHeight) || fontSize * 1.4;
  const letterSpacing = style.letterSpacing === 'normal' ? 0 : parseFloat(style.letterSpacing) || 0;
  const textColor = parseRgba(style.color) || { r: 0.1, g: 0.1, b: 0.1, a: 1, hex: '#1a1a1a' };
  const strike = (style.textDecorationLine || style.textDecoration || '').includes('line-through');
  const opacity = parseFloat(style.opacity);

  return {
    kind: 'TEXT',
    group: sectionGroup,
    name: fullText.slice(0, 30),
    text: fullText,
    lines: allLines,
    segments: trimmedSegments,
    x: Math.round(minX),
    y: Math.round(minY),
    width: Math.max(1, Math.round(maxX - minX)),
    height: Math.max(1, Math.round(maxY - minY)),
    fontSize: Math.max(10, Math.round(fontSize)),
    fontWeight,
    lineHeight: Math.max(12, Math.round(lineHeightPx)),
    letterSpacing: Math.round(letterSpacing),
    textAlign: style.textAlign || 'left',
    color: textColor,
    strikethrough: strike,
    opacity: isNaN(opacity) ? 1 : opacity,
    isAbsolute: style.position === 'absolute' || style.position === 'fixed',
  };
}

function hasVisualBox(node) {
  return Boolean(node.fill || node.gradient || node.border || node.shadow);
}

/**
 * 불필요한 투명 래퍼 div 및 tds-event-stage / ev-boxed-wrap 중간 포장 제거
 * -> 모든 Section이 루트 Frame 바로 아래에 깔끔하게 정렬됨
 */
function pruneTree(node, isRoot = false) {
  if (!node || node.kind !== 'FRAME') return node;

  const nextChildren = [];
  for (const child of node.children || []) {
    const pruned = pruneTree(child, false);
    if (!pruned) continue;
    if (Array.isArray(pruned)) {
      nextChildren.push(...pruned);
    } else {
      nextChildren.push(pruned);
    }
  }
  node.children = nextChildren;

  // tds-event-stage / ev-boxed-wrap 같은 순수 레이아웃 래퍼는 자식 섹션들을 바로 상위로 승격
  if (!isRoot && node.isPureWrapper && node.children.length > 0) {
    return node.children;
  }

  if (!isRoot && !hasVisualBox(node) && !node.keepContainer) {
    if (node.children.length === 0) return null;
    if (node.children.length === 1) {
      const only = node.children[0];
      if (node.isAbsolute) only.isAbsolute = true;
      return only;
    }
  }

  return node;
}

/**
 * 자식들의 실제 렌더링 좌표 + CSS 속성을 바탕으로 Figma Auto Layout 속성을 정확히 추론
 * - 2차원 Grid(여러 행 x 여러 열)는 자동으로 Row 프레임으로 묶어 Vertical -> Horizontal Auto Layout으로 변환
 */
function inferAutoLayout(node) {
  if (!node || node.kind !== 'FRAME') return node;

  // 자식 먼저 재귀 추론
  node.children = (node.children || []).map((c) => inferAutoLayout(c));

  const flow = node.children.filter((c) => !c.isAbsolute);
  if (flow.length === 0) {
    node.autoLayout = { mode: 'NONE' };
    return node;
  }

  const css = node.layout || {};
  const cssPad = css.padding || { top: 0, right: 0, bottom: 0, left: 0 };

  const calcPadding = (items) => {
    const minX = Math.min(...items.map((c) => c.x));
    const minY = Math.min(...items.map((c) => c.y));
    const maxR = Math.max(...items.map((c) => c.x + c.width));
    const maxB = Math.max(...items.map((c) => c.y + c.height));
    return {
      top: Math.max(0, Math.round(minY - node.y)),
      bottom: Math.max(0, Math.round(node.y + node.height - maxB)),
      left: Math.max(0, Math.round(minX - node.x)),
      right: Math.max(0, Math.round(node.x + node.width - maxR)),
    };
  };

  // 단일 자식: 버튼/배지/단일 컨테이너는 깔끔한 Auto Layout(패딩 유지)으로 변환
  if (flow.length === 1) {
    const only = flow[0];
    const pad = calcPadding(flow);
    const isRow = css.display?.includes('flex') && (!css.flexDirection || css.flexDirection.startsWith('row'));
    const childCenterX = only.x + only.width / 2;
    const nodeCenterX = node.x + node.width / 2;
    const isCenteredX = Math.abs(childCenterX - nodeCenterX) <= 6 || css.justifyContent === 'center' || css.alignItems === 'center';
    const childCenterY = only.y + only.height / 2;
    const nodeCenterY = node.y + node.height / 2;
    const isCenteredY = Math.abs(childCenterY - nodeCenterY) <= 6 || css.alignItems === 'center';

    node.autoLayout = {
      mode: isRow ? 'HORIZONTAL' : 'VERTICAL',
      itemSpacing: 0,
      paddingTop: pad.top,
      paddingRight: pad.right,
      paddingBottom: pad.bottom,
      paddingLeft: pad.left,
      primaryAxisAlignItems: isRow ? (isCenteredX ? 'CENTER' : 'MIN') : isCenteredY ? 'CENTER' : 'MIN',
      counterAxisAlignItems: isRow ? (isCenteredY ? 'CENTER' : 'MIN') : isCenteredX ? 'CENTER' : 'MIN',
    };
    return node;
  }

  // 2개 이상 자식: 1) 순수 수직 스택인지 확인
  const byY = [...flow].sort((a, b) => a.y - b.y || a.x - b.x);
  let isVertical = true;
  const vGaps = [];
  for (let i = 1; i < byY.length; i++) {
    const prevBottom = byY[i - 1].y + byY[i - 1].height;
    const gap = byY[i].y - prevBottom;
    if (gap < -6) {
      isVertical = false;
      break;
    }
    vGaps.push(Math.max(0, gap));
  }

  if (isVertical) {
    const pad = calcPadding(byY);
    const avgGap =
      css.rowGap > 0
        ? Math.round(css.rowGap)
        : Math.round(vGaps.reduce((s, g) => s + g, 0) / Math.max(1, vGaps.length));
    const nodeCenterX = node.x + node.width / 2;
    const allCenteredX = byY.every((c) => Math.abs(c.x + c.width / 2 - nodeCenterX) <= 10);
    const allRightX = byY.every((c) => Math.abs(node.x + node.width - (c.x + c.width) - pad.right) <= 8 && c.width < node.width * 0.8);

    const spaceBetween =
      css.justifyContent === 'space-between' &&
      byY.length >= 2 &&
      Math.max(...vGaps) > Math.max(24, avgGap * 1.4);

    // children 순서를 Y축 정렬 순서로 맞춰 Auto Layout 순서 보장 (absolute 노드는 기존 상대 순서 유지)
    const abs = node.children.filter((c) => c.isAbsolute);
    node.children = [...abs, ...byY];
    node.autoLayout = {
      mode: 'VERTICAL',
      itemSpacing: spaceBetween ? 0 : avgGap,
      paddingTop: pad.top,
      paddingRight: pad.right,
      paddingBottom: pad.bottom,
      paddingLeft: pad.left,
      primaryAxisAlignItems: spaceBetween ? 'SPACE_BETWEEN' : css.justifyContent === 'center' ? 'CENTER' : 'MIN',
      counterAxisAlignItems: allCenteredX ? 'CENTER' : allRightX ? 'MAX' : 'MIN',
    };
    return node;
  }

  // 2) 순수 수평 스택인지 확인
  const byX = [...flow].sort((a, b) => a.x - b.x || a.y - b.y);
  let isHorizontal = true;
  const hGaps = [];
  for (let i = 1; i < byX.length; i++) {
    const prevRight = byX[i - 1].x + byX[i - 1].width;
    const gap = byX[i].x - prevRight;
    if (gap < -6) {
      isHorizontal = false;
      break;
    }
    hGaps.push(Math.max(0, gap));
  }

  if (isHorizontal) {
    const pad = calcPadding(byX);
    const avgGap =
      css.columnGap > 0
        ? Math.round(css.columnGap)
        : Math.round(hGaps.reduce((s, g) => s + g, 0) / Math.max(1, hGaps.length));
    const nodeCenterY = node.y + node.height / 2;
    const allCenteredY = byX.every((c) => Math.abs(c.y + c.height / 2 - nodeCenterY) <= 10);
    const spaceBetween =
      css.justifyContent === 'space-between' ||
      (byX.length === 2 && hGaps[0] > 28 && pad.left <= 64 && pad.right <= 64 && Math.abs(pad.left - cssPad.left) <= 16);

    const primaryAlign = spaceBetween
      ? 'SPACE_BETWEEN'
      : css.justifyContent === 'center'
      ? 'CENTER'
      : css.justifyContent === 'flex-end'
      ? 'MAX'
      : 'MIN';

    const abs = node.children.filter((c) => c.isAbsolute);
    node.children = [...abs, ...byX];
    node.autoLayout = {
      mode: 'HORIZONTAL',
      itemSpacing: spaceBetween ? Math.min(avgGap, 16) : avgGap,
      paddingTop: pad.top,
      paddingRight: pad.right,
      paddingBottom: pad.bottom,
      paddingLeft: pad.left,
      primaryAxisAlignItems: primaryAlign,
      counterAxisAlignItems: allCenteredY || css.alignItems === 'center' ? 'CENTER' : css.alignItems === 'flex-end' ? 'MAX' : 'MIN',
    };
    return node;
  }

  // 3) 다중 행 Grid / Wrap (예: 2열 x 2행 벤토 카드, 3열 쿠폰/상품 그리드) -> 행별 HORIZONTAL Auto Layout으로 분해!
  const rows = [];
  for (const item of byY) {
    const targetRow = rows.find((r) => {
      const rowTop = Math.min(...r.map((c) => c.y));
      const rowBottom = Math.max(...r.map((c) => c.y + c.height));
      return item.y < rowBottom - 6 && item.y + item.height > rowTop + 6;
    });
    if (targetRow) targetRow.push(item);
    else rows.push([item]);
  }

  if (rows.length >= 2) {
    let validGrid = true;
    const rowFrames = rows.map((rowItems, rIdx) => {
      const sorted = [...rowItems].sort((a, b) => a.x - b.x);
      const rGaps = [];
      for (let i = 1; i < sorted.length; i++) {
        const g = sorted[i].x - (sorted[i - 1].x + sorted[i - 1].width);
        if (g < -6) validGrid = false;
        rGaps.push(Math.max(0, g));
      }
      const rx = Math.min(...sorted.map((c) => c.x));
      const ry = Math.min(...sorted.map((c) => c.y));
      const rRight = Math.max(...sorted.map((c) => c.x + c.width));
      const rBottom = Math.max(...sorted.map((c) => c.y + c.height));
      const colGap =
        css.columnGap > 0
          ? Math.round(css.columnGap)
          : rGaps.length
          ? Math.round(rGaps.reduce((s, g) => s + g, 0) / rGaps.length)
          : 0;
      const rowCenterY = (ry + rBottom) / 2;
      const centeredY = sorted.every((c) => Math.abs(c.y + c.height / 2 - rowCenterY) <= 10);

      return {
        kind: 'FRAME',
        group: node.group,
        name: `Row ${rIdx + 1}`,
        x: Math.round(rx),
        y: Math.round(ry),
        width: Math.max(1, Math.round(rRight - rx)),
        height: Math.max(1, Math.round(rBottom - ry)),
        radius: 0,
        opacity: 1,
        clipsContent: false,
        isAbsolute: false,
        children: sorted,
        autoLayout: {
          mode: 'HORIZONTAL',
          itemSpacing: colGap,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          primaryAxisAlignItems: css.justifyContent === 'center' ? 'CENTER' : 'MIN',
          counterAxisAlignItems: centeredY ? 'CENTER' : 'MIN',
        },
      };
    });

    if (validGrid) {
      const rowVGaps = [];
      for (let i = 1; i < rowFrames.length; i++) {
        rowVGaps.push(Math.max(0, rowFrames[i].y - (rowFrames[i - 1].y + rowFrames[i - 1].height)));
      }
      const pad = calcPadding(rowFrames);
      const rGap =
        css.rowGap > 0
          ? Math.round(css.rowGap)
          : Math.round(rowVGaps.reduce((s, g) => s + g, 0) / Math.max(1, rowVGaps.length));
      const nodeCenterX = node.x + node.width / 2;
      const rowsCentered = rowFrames.every((rf) => Math.abs(rf.x + rf.width / 2 - nodeCenterX) <= 10);
      const abs = node.children.filter((c) => c.isAbsolute);
      node.children = [...abs, ...rowFrames];
      node.autoLayout = {
        mode: 'VERTICAL',
        itemSpacing: rGap,
        paddingTop: pad.top,
        paddingRight: pad.right,
        paddingBottom: pad.bottom,
        paddingLeft: pad.left,
        primaryAxisAlignItems: 'MIN',
        counterAxisAlignItems: rowsCentered ? 'CENTER' : 'MIN',
      };
      return node;
    }
  }

  // 겹치는 자유 배치 요소는 깨지지 않도록 일반 Frame(절대 좌표) 유지
  node.autoLayout = { mode: 'NONE' };
  return node;
}

function countTreeStats(node, stats = { frames: 0, autoLayouts: 0, texts: 0, images: 0, svgs: 0 }) {
  if (!node) return stats;
  if (node.kind === 'FRAME') {
    stats.frames++;
    if (node.autoLayout && node.autoLayout.mode && node.autoLayout.mode !== 'NONE') {
      stats.autoLayouts++;
    }
    for (const c of node.children || []) countTreeStats(c, stats);
  } else if (node.kind === 'TEXT') {
    stats.texts++;
  } else if (node.kind === 'IMAGE') {
    stats.images++;
  } else if (node.kind === 'SVG') {
    stats.svgs++;
  }
  return stats;
}

export function extractSceneGraph(iframe, frameName = 'AI Event Promotion Page') {
  const win = iframe?.contentWindow;
  const doc = iframe?.contentDocument;
  if (!win || !doc || !doc.body) {
    throw new Error('렌더링된 이벤트 페이지가 아직 준비되지 않았습니다.');
  }

  const evPage = doc.querySelector('.ev-page');
  const hasExternalTdsShell =
    evPage &&
    Array.from(doc.body.children).some((c) => c !== evPage && /\btds-(pc|mo|notice)/.test(c.className || ''));
  const rootEl = hasExternalTdsShell ? doc.body : evPage || doc.querySelector('main') || doc.body;
  const rootRect = rootEl.getBoundingClientRect();
  const rootStyle = win.getComputedStyle(rootEl);
  const bodyStyle = win.getComputedStyle(doc.body);

  const width = Math.round(rootRect.width || 720);
  const height = Math.round(Math.max(rootRect.height, rootEl.scrollHeight) || 1200);
  const rootBg = parseRgba(rootStyle.backgroundColor) ||
    parseRgba(bodyStyle.backgroundColor) || {
      r: 1,
      g: 1,
      b: 1,
      a: 1,
      hex: '#ffffff',
      css: '#ffffff',
    };

  const flatNodes = [];

  function buildTreeNode(el, sectionGroup, isRoot = false) {
    if (!el || el.nodeType !== 1) return null;
    if (el.dataset?.studioUi) return null;
    const tag = el.tagName.toLowerCase();
    if (['script', 'style', 'meta', 'link', 'head', 'title', 'noscript'].includes(tag)) return null;

    const style = win.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) return null;

    const rect = el.getBoundingClientRect();
    if (rect.width < 0.5 || rect.height < 0.5) return null;

    const nextGroup = el.dataset?.section || sectionGroup;
    const x = Math.round(rect.left - rootRect.left);
    const y = Math.round(rect.top - rootRect.top);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const opacity = parseFloat(style.opacity);
    const safeOpacity = isNaN(opacity) ? 1 : opacity;
    const radius = Math.round(Math.min(parseFloat(style.borderTopLeftRadius) || 0, w / 2, h / 2));
    const isAbsolute = !isRoot && (style.position === 'absolute' || style.position === 'fixed');

    // 인라인 SVG 일러스트/아이콘
    if (tag === 'svg') {
      const computedHex = parseRgba(style.color)?.hex || '#111111';
      const resolvedSvgMarkup = el.outerHTML.replace(/currentColor/gi, computedHex);
      const svgNode = {
        kind: 'SVG',
        group: nextGroup,
        name: getSemanticLayerName(el, width),
        x,
        y,
        width: w,
        height: h,
        opacity: safeOpacity,
        isAbsolute,
        svgMarkup: resolvedSvgMarkup,
      };
      flatNodes.push(svgNode);
      return svgNode;
    }

    // AI 생성 <img>(base64 data URL 등)
    if (tag === 'img' && el.src && (el.src.startsWith('data:image/') || el.src.startsWith('http'))) {
      const parentRadius = el.parentElement
        ? parseFloat(win.getComputedStyle(el.parentElement).borderTopLeftRadius) || 0
        : 0;
      const effectiveRadius = Math.min(Math.max(radius, parentRadius), w / 2, h / 2);
      const imgNode = {
        kind: 'IMAGE',
        group: nextGroup,
        name: el.alt || getSemanticLayerName(el, width) || 'AI Image',
        x,
        y,
        width: w,
        height: h,
        radius: Math.round(effectiveRadius),
        opacity: safeOpacity,
        isAbsolute,
        src: el.src,
      };
      flatNodes.push(imgNode);
      return imgNode;
    }

    const bgColor = parseRgba(style.backgroundColor);
    const gradient = parseLinearGradient(style.backgroundImage);
    const border = getBorderInfo(style);
    const shadow = parseBoxShadow(style.boxShadow);

    // 박스 스타일이 없고 인라인 강조 텍스트(span/strong)만 섞인 제목/문장은 단일 Rich Text 노드로 병합
    if (!isRoot && !bgColor && !gradient && !border && !shadow && canMergeInlineTextContainer(el, win)) {
      const mergedText = buildRichTextNode(el, style, rootRect, doc, win, nextGroup);
      if (mergedText) {
        flatNodes.push(mergedText);
        return mergedText;
      }
    }

    if (!isRoot && (bgColor || gradient || border || shadow)) {
      flatNodes.push({
        kind: 'RECT',
        group: nextGroup,
        name: getSemanticLayerName(el, width),
        x,
        y,
        width: w,
        height: h,
        radius,
        opacity: safeOpacity,
        fill: bgColor,
        gradient,
        border,
        shadow,
      });
    }

    const children = [];

    // 인라인 강조 텍스트가 배경/패딩이 있는 박스 안에 바로 들어있는 경우
    if (!isRoot && (bgColor || gradient || border || shadow) && canMergeInlineTextContainer(el, win)) {
      const mergedText = buildRichTextNode(el, style, rootRect, doc, win, nextGroup);
      if (mergedText) {
        mergedText.isAbsolute = false;
        flatNodes.push(mergedText);
        children.push(mergedText);
      }
    } else {
      for (const child of el.childNodes) {
        if (child.nodeType === 3) {
          const lines = extractTextLines(doc, child, rootRect);
          if (lines.length === 0) continue;

          const textColor = parseRgba(style.color) || { r: 0.1, g: 0.1, b: 0.1, a: 1, hex: '#1a1a1a', css: '#1a1a1a' };
          const fontSize = parseFloat(style.fontSize) || 14;
          const fontWeight = parseInt(style.fontWeight, 10) || 400;
          const lineHeightPx = parseFloat(style.lineHeight) || fontSize * 1.4;
          const letterSpacing = style.letterSpacing === 'normal' ? 0 : parseFloat(style.letterSpacing) || 0;
          const textAlign = style.textAlign || 'left';
          const strike = (style.textDecorationLine || style.textDecoration || '').includes('line-through');

          const minX = Math.min(...lines.map((l) => l.x));
          const minY = Math.min(...lines.map((l) => l.y));
          const maxX = Math.max(...lines.map((l) => l.x + l.width));
          const maxY = Math.max(...lines.map((l) => l.y + l.height));

          const textNode = {
            kind: 'TEXT',
            group: nextGroup,
            name: lines[0].text.slice(0, 28),
            text: lines.map((l) => l.text).join('\n'),
            lines,
            x: Math.round(minX),
            y: Math.round(minY),
            width: Math.max(1, Math.round(maxX - minX)),
            height: Math.max(1, Math.round(maxY - minY)),
            fontSize: Math.max(10, Math.round(fontSize)),
            fontWeight,
            lineHeight: Math.max(12, Math.round(lineHeightPx)),
            letterSpacing: Math.round(letterSpacing),
            textAlign,
            color: textColor,
            strikethrough: strike,
            opacity: safeOpacity,
            isAbsolute: false,
          };
          flatNodes.push(textNode);
          children.push(textNode);
        } else if (child.nodeType === 1) {
          const childNode = buildTreeNode(child, nextGroup, false);
          if (childNode) children.push(childNode);
        }
      }
    }

    const overflowHidden =
      style.overflow === 'hidden' || style.overflowX === 'hidden' || style.overflowY === 'hidden' || radius > 0;

    return {
      kind: 'FRAME',
      group: nextGroup,
      name: isRoot ? frameName : getSemanticLayerName(el, width),
      keepContainer: isRoot || isNamedStructuralContainer(el),
      isPureWrapper: !isRoot && isPureLayoutWrapper(el),
      x: isRoot ? 0 : x,
      y: isRoot ? 0 : y,
      width: isRoot ? width : w,
      height: isRoot ? height : h,
      radius,
      opacity: safeOpacity,
      clipsContent: isRoot ? true : overflowHidden,
      isAbsolute,
      fill: isRoot ? rootBg : bgColor,
      gradient: isRoot ? null : gradient,
      border: isRoot ? null : border,
      shadow: isRoot ? null : shadow,
      layout: {
        display: style.display,
        flexDirection: style.flexDirection,
        flexWrap: style.flexWrap,
        justifyContent: style.justifyContent,
        alignItems: style.alignItems,
        rowGap: parseFloat(style.rowGap) || 0,
        columnGap: parseFloat(style.columnGap) || 0,
        padding: {
          top: Math.round(parseFloat(style.paddingTop) || 0),
          right: Math.round(parseFloat(style.paddingRight) || 0),
          bottom: Math.round(parseFloat(style.paddingBottom) || 0),
          left: Math.round(parseFloat(style.paddingLeft) || 0),
        },
      },
      children,
    };
  }

  let tree = buildTreeNode(rootEl, 'root', true);
  tree = pruneTree(tree, true);
  tree = inferAutoLayout(tree);
  // 루트 페이지는 항상 세로 Auto Layout으로 고정 (섹션 추가/삭제 시 자동 리플로우)
  if (tree && tree.kind === 'FRAME') {
    tree.autoLayout = {
      ...(tree.autoLayout || {}),
      mode: 'VERTICAL',
      itemSpacing: 0,
      paddingTop: 0,
      paddingRight: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      primaryAxisAlignItems: 'MIN',
      counterAxisAlignItems: 'CENTER',
    };
  }

  const stats = countTreeStats(tree);

  return {
    version: '2.0',
    generator: 'figma-event-studio',
    name: frameName,
    width,
    height,
    background: rootBg,
    nodeCount: flatNodes.length,
    stats,
    tree,
    nodes: flatNodes,
  };
}

/**
 * PC + MO 동시 Figma 플러그인 JSON 페이로드 생성
 */
export function buildCombinedPcMoPluginPayload(pcScene, moScene) {
  return {
    version: '2.0',
    generator: 'figma-event-studio',
    combined: true,
    gap: 120,
    frames: [pcScene, moScene],
  };
}

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function gradientAngleToCoords(deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  const x1 = 50 - Math.cos(rad) * 50;
  const y1 = 50 - Math.sin(rad) * 50;
  const x2 = 50 + Math.cos(rad) * 50;
  const y2 = 50 + Math.sin(rad) * 50;
  return {
    x1: `${Math.round(x1)}%`,
    y1: `${Math.round(y1)}%`,
    x2: `${Math.round(x2)}%`,
    y2: `${Math.round(y2)}%`,
  };
}

/**
 * Figma에 바로 Cmd+V 붙여넣기 가능한 중첩 그룹(<g>) 네이티브 SVG 생성
 * - scene.tree가 있으면 DOM 계층(Section -> Inner -> Grid -> Card -> Button) 그대로 중첩 <g>로 정리
 * - 기존 flat scene(scene.nodes만 있는 경우)도 하위 호환 지원
 */
function buildSceneInnerSvg(scene, idPrefix = '') {
  const defs = [];
  const body = [];
  let gradCounter = 0;
  let shadowCounter = 0;

  const emitRectBox = (n, indent, idOverride = null) => {
    let fillAttr = 'none';
    let fillOpacityAttr = '';

    if (n.gradient && n.gradient.stops?.length >= 2) {
      const gid = `${idPrefix}grad_${++gradCounter}`;
      const coords = gradientAngleToCoords(n.gradient.angleDeg);
      const stopsXml = n.gradient.stops
        .map(
          (s) =>
            `<stop offset="${Math.round(s.position * 100)}%" stop-color="${s.color.hex}" stop-opacity="${s.color.a}" />`
        )
        .join('');
      defs.push(
        `    <linearGradient id="${gid}" x1="${coords.x1}" y1="${coords.y1}" x2="${coords.x2}" y2="${coords.y2}">${stopsXml}</linearGradient>`
      );
      fillAttr = `url(#${gid})`;
    } else if (n.fill) {
      fillAttr = n.fill.hex;
      if (n.fill.a < 0.999) fillOpacityAttr = ` fill-opacity="${n.fill.a}"`;
    }

    let strokeAttrs = '';
    if (n.border?.uniform) {
      strokeAttrs = ` stroke="${n.border.color.hex}" stroke-width="${n.border.width}"${
        n.border.color.a < 0.999 ? ` stroke-opacity="${n.border.color.a}"` : ''
      }${n.border.dashed ? ' stroke-dasharray="6 4"' : ''}`;
    }

    let filterAttr = '';
    if (n.shadow) {
      const fid = `${idPrefix}shadow_${++shadowCounter}`;
      defs.push(
        `    <filter id="${fid}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="${n.shadow.offsetX}" dy="${n.shadow.offsetY}" stdDeviation="${Math.max(
          0,
          n.shadow.blur / 2
        )}" flood-color="${n.shadow.color.hex}" flood-opacity="${n.shadow.color.a}" /></filter>`
      );
      filterAttr = ` filter="url(#${fid})"`;
    }

    const rx = Math.round(n.radius || 0);
    const rxAttr = rx > 0 ? ` rx="${rx}" ry="${rx}"` : '';
    const opAttr = n.opacity !== undefined && n.opacity < 0.999 ? ` opacity="${Math.round(n.opacity * 100) / 100}"` : '';

    body.push(
      `${indent}<rect id="${escapeXml(idOverride || n.name)}" x="${Math.round(n.x)}" y="${Math.round(n.y)}" width="${Math.max(1, Math.round(n.width))}" height="${Math.max(1, Math.round(n.height))}"${rxAttr} fill="${fillAttr}"${fillOpacityAttr}${strokeAttrs}${filterAttr}${opAttr} />`
    );

    if (n.border && !n.border.uniform && n.border.sides) {
      for (const s of n.border.sides) {
        let x1 = n.x;
        let y1 = n.y;
        let x2 = n.x;
        let y2 = n.y;
        if (s.side === 'left') {
          y2 = n.y + n.height;
        } else if (s.side === 'right') {
          x1 = n.x + n.width;
          x2 = n.x + n.width;
          y2 = n.y + n.height;
        } else if (s.side === 'top') {
          x2 = n.x + n.width;
        } else if (s.side === 'bottom') {
          y1 = n.y + n.height;
          x2 = n.x + n.width;
          y2 = n.y + n.height;
        }
        body.push(
          `${indent}<line x1="${Math.round(x1)}" y1="${Math.round(y1)}" x2="${Math.round(x2)}" y2="${Math.round(y2)}" stroke="${s.color.hex}" stroke-width="${s.width}"${
            s.dashed ? ' stroke-dasharray="6 4"' : ''
          } />`
        );
      }
    }
  };

  const emitLeaf = (n, indent) => {
    if (n.kind === 'RECT') {
      emitRectBox(n, indent);
    } else if (n.kind === 'TEXT') {
      const fontFamily = 'Pretendard, Apple SD Gothic Neo, Noto Sans KR, sans-serif';
      const opAttr = n.opacity !== undefined && n.opacity < 0.999 ? ` opacity="${Math.round(n.opacity * 100) / 100}"` : '';
      const decoAttr = n.strikethrough ? ' text-decoration="line-through"' : '';
      const lsVal = Math.round(n.letterSpacing || 0);
      const lsAttr = lsVal ? ` letter-spacing="${lsVal}"` : '';

      // 같은 줄(Y좌표 동일)의 투톤 텍스트 조각들을 <tspan>으로 1개의 <text> 레이어로 통합 (소수점 없는 정수 좌표)
      const groupedRows = [];
      for (const line of n.lines || []) {
        const lineFs = Math.max(10, Math.round(line.fontSize || n.fontSize));
        const row = groupedRows.find((r) => Math.abs(r.y - line.y) <= Math.max(6, lineFs * 0.45));
        if (row) {
          row.items.push(line);
        } else {
          groupedRows.push({ y: line.y, fs: lineFs, items: [line] });
        }
      }

      if (groupedRows.length === 1) {
        const row = groupedRows[0];
        row.items.sort((a, b) => a.x - b.x);
        const startX = Math.round(row.items[0].x);
        const baselineY = Math.round(row.y + row.fs * 0.86);
        const baseColor = row.items[0].color || n.color;
        if (row.items.length === 1) {
          const it = row.items[0];
          const fw = it.fontWeight || n.fontWeight;
          body.push(
            `${indent}<text id="${escapeXml(n.name)}" x="${startX}" y="${baselineY}" fill="${baseColor.hex}"${
              baseColor.a < 0.999 ? ` fill-opacity="${Math.round(baseColor.a * 100) / 100}"` : ''
            } font-family="${fontFamily}" font-size="${row.fs}" font-weight="${fw}"${lsAttr}${decoAttr}${opAttr}>${escapeXml(
              it.text
            )}</text>`
          );
        } else {
          const spans = row.items
            .map((it, idx) => {
              const c = it.color || n.color;
              const fw = it.fontWeight || n.fontWeight;
              const fs = Math.max(10, Math.round(it.fontSize || n.fontSize));
              const prefixSpace = idx > 0 && !it.text.startsWith(' ') ? ' ' : '';
              return `<tspan fill="${c.hex}" font-size="${fs}" font-weight="${fw}">${escapeXml(prefixSpace + it.text)}</tspan>`;
            })
            .join('');
          body.push(
            `${indent}<text id="${escapeXml(n.name)}" x="${startX}" y="${baselineY}" font-family="${fontFamily}" font-size="${row.fs}" font-weight="${n.fontWeight}"${lsAttr}${decoAttr}${opAttr}>${spans}</text>`
          );
        }
      } else if (groupedRows.length > 1) {
        // 여러 줄 텍스트도 하나의 <text> 안에 <tspan x="..." dy="...">로 묶어 단일 텍스트 레이어 유지!
        groupedRows.sort((a, b) => a.y - b.y);
        const baseX = Math.round(Math.min(...groupedRows.map((r) => Math.min(...r.items.map((i) => i.x)))));
        const firstY = Math.round(groupedRows[0].y + groupedRows[0].fs * 0.86);
        const tspans = groupedRows
          .map((row, rIdx) => {
            row.items.sort((a, b) => a.x - b.x);
            const rowX = Math.round(row.items[0].x);
            const rowY = Math.round(row.y + row.fs * 0.86);
            return row.items
              .map((it, iIdx) => {
                const c = it.color || n.color;
                const fw = it.fontWeight || n.fontWeight;
                const fs = Math.max(10, Math.round(it.fontSize || n.fontSize));
                const posAttrs = iIdx === 0 ? ` x="${rowX}"${rIdx > 0 ? ` y="${rowY}"` : ''}` : '';
                const sp = iIdx > 0 && !it.text.startsWith(' ') ? ' ' : '';
                return `<tspan${posAttrs} fill="${c.hex}" font-size="${fs}" font-weight="${fw}">${escapeXml(sp + it.text)}</tspan>`;
              })
              .join('');
          })
          .join('');
        body.push(
          `${indent}<text id="${escapeXml(n.name)}" x="${baseX}" y="${firstY}" font-family="${fontFamily}" font-size="${Math.max(
            10,
            Math.round(n.fontSize)
          )}" font-weight="${n.fontWeight}"${lsAttr}${decoAttr}${opAttr}>${tspans}</text>`
        );
      }
    } else if (n.kind === 'IMAGE' && n.src) {
      const opAttr = n.opacity !== undefined && n.opacity < 0.999 ? ` opacity="${Math.round(n.opacity * 100) / 100}"` : '';
      const ix = Math.round(n.x);
      const iy = Math.round(n.y);
      const iw = Math.max(1, Math.round(n.width));
      const ih = Math.max(1, Math.round(n.height));
      const ir = Math.round(n.radius || 0);
      let clipAttr = '';
      if (ir > 0) {
        const cid = `${idPrefix}clip_${++gradCounter}`;
        defs.push(
          `    <clipPath id="${cid}"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="${ir}" ry="${ir}" /></clipPath>`
        );
        clipAttr = ` clip-path="url(#${cid})"`;
      }
      body.push(
        `${indent}<image id="${escapeXml(n.name)}" href="${escapeXml(n.src)}" xlink:href="${escapeXml(n.src)}" x="${ix}" y="${iy}" width="${iw}" height="${ih}" preserveAspectRatio="xMidYMid slice"${clipAttr}${opAttr} />`
      );
    } else if (n.kind === 'SVG' && n.svgMarkup) {
      const cleanInnerSvg = n.svgMarkup.replace(/<svg\b([^>]*)>/i, (_, attrs) => {
        const cleaned = attrs
          .replace(/(^|\s)(?:x|y|width|height|class|aria-hidden|aria-label|onclick)\s*=\s*["'][^"']*["']/gi, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        return `<svg x="${Math.round(n.x)}" y="${Math.round(n.y)}" width="${Math.max(1, Math.round(n.width))}" height="${Math.max(1, Math.round(n.height))}"${cleaned ? ` ${cleaned}` : ''}>`;
      });
      body.push(`${indent}<g id="${escapeXml(n.name)}">${cleanInnerSvg}</g>`);
    }
  };

  if (scene.tree && scene.tree.kind === 'FRAME') {
    body.push(
      `    <rect id="${idPrefix}Canvas_Background" x="0" y="0" width="${scene.width}" height="${scene.height}" fill="${scene.background.hex}" fill-opacity="${scene.background.a}" />`
    );

    const walkTreeSvg = (node, depth = 2) => {
      const indent = '  '.repeat(depth);
      if (node.kind !== 'FRAME') {
        emitLeaf(node, indent);
        return;
      }

      const hasBox = hasVisualBox(node);
      const kids = node.children || [];
      if (!hasBox && kids.length === 0) return;

      // 시각적 박스만 있고 자식이 없으면 단일 rect로 출력
      if (hasBox && kids.length === 0) {
        emitRectBox(node, indent);
        return;
      }

      body.push(`${indent}<g id="${escapeXml(node.name)}">`);
      const isRedundantCanvasWhiteBg =
        hasBox &&
        !node.gradient &&
        !node.border &&
        !node.shadow &&
        !node.radius &&
        node.fill &&
        node.fill.a >= 0.99 &&
        node.fill.hex?.toLowerCase() === scene.background?.hex?.toLowerCase();
      if (hasBox && !isRedundantCanvasWhiteBg) {
        emitRectBox(node, `${indent}  `, `${node.name} / BG`);
      }
      for (const child of kids) {
        walkTreeSvg(child, depth + 1);
      }
      body.push(`${indent}</g>`);
    };

    for (const topChild of scene.tree.children || []) {
      walkTreeSvg(topChild, 2);
    }

    return { defs, body };
  }

  // Fallback: flat scene.nodes 지원
  body.push(
    `    <rect id="${idPrefix}Canvas_Background" x="0" y="0" width="${scene.width}" height="${scene.height}" fill="${scene.background.hex}" fill-opacity="${scene.background.a}" />`
  );
  const groups = new Map();
  for (const node of scene.nodes || []) {
    const gName = node.group || 'main';
    if (!groups.has(gName)) groups.set(gName, []);
    groups.get(gName).push(node);
  }
  for (const [groupName, nodes] of groups.entries()) {
    body.push(`    <g id="${escapeXml(idPrefix + groupName)}">`);
    for (const n of nodes) emitLeaf(n, '      ');
    body.push('    </g>');
  }

  return { defs, body };
}

export function buildFigmaSvg(scene) {
  const { defs, body } = buildSceneInnerSvg(scene, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${scene.width}" height="${scene.height}" viewBox="0 0 ${scene.width} ${scene.height}">
  <defs>
${defs.join('\n')}
  </defs>
${body.join('\n')}
</svg>`;
}

/**
 * PC(1920)와 MO(720) 두 프레임을 나란히 묶어 한 번의 Cmd+V로 Figma에 동시 생성
 */
export function buildCombinedPcMoFigmaSvg(pcScene, moScene, gap = 120) {
  const pcPart = buildSceneInnerSvg(pcScene, 'pc_');
  const moPart = buildSceneInnerSvg(moScene, 'mo_');
  const totalW = pcScene.width + gap + moScene.width;
  const totalH = Math.max(pcScene.height, moScene.height);
  const moOffsetX = pcScene.width + gap;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">
  <defs>
${[...pcPart.defs, ...moPart.defs].join('\n')}
  </defs>
  <g id="PC_1920">
${pcPart.body.join('\n')}
  </g>
  <g id="MO_720" transform="translate(${moOffsetX}, 0)">
${moPart.body.join('\n')}
  </g>
</svg>`;
}

/**
 * 생성된 SVG를 2x 해상도 PNG Blob으로 변환 (클라이언트 다운로드용)
 */
export async function renderSceneToPngBlob(scene, scale = 2) {
  const svgStr = buildFigmaSvg(scene);
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('PNG 렌더링에 실패했습니다.'));
      img.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(scene.width * scale);
    canvas.height = Math.round(scene.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, scene.width, scene.height);

    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}
