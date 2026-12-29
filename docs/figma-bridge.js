/**
 * DOM -> Figma Bridge (SVG Direct Paste & Native Figma Plugin JSON Serializer)
 *
 * 핵심 원리:
 * - Figma는 <foreignObject> SVG를 무시하지만, 표준 <g>, <rect>, <linearGradient>, <line>, <text>로
 *   구성된 SVG를 클립보드에 복사해 Cmd+V 하면 네이티브 편집 가능 레이어로 자동 변환합니다.
 * - 또한 동일한 씬 그래프(JSON)를 동봉된 Companion Figma Plugin에 붙여넣으면
 *   네이티브 FRAME, RECTANGLE, TEXT(폰트/정렬/취소선/그림자/그라데이션 포함)로 100% 재구성합니다.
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

  // 괄호 균형 맞춰 추출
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
  // rgb(...) 내부 쉼표 무시하고 최상위 쉼표로 분리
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
    offsetX: nums[0] || 0,
    offsetY: nums[1] || 0,
    blur: nums[2] || 0,
    spread: nums[3] || 0,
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
      width: widths[0],
      color: colors[0],
      dashed: styles[0] === 'dashed',
    };
  }

  const sideLines = [];
  sides.forEach((side, i) => {
    if (widths[i] > 0 && styles[i] !== 'none' && colors[i]) {
      sideLines.push({
        side: side.toLowerCase(),
        width: widths[i],
        color: colors[i],
        dashed: styles[i] === 'dashed',
      });
    }
  });

  return sideLines.length > 0 ? { uniform: false, sides: sideLines } : null;
}

function getLayerName(el) {
  if (el.dataset?.section) return `Section / ${el.dataset.section}`;
  const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/)[0] : '';
  if (cls) return cls.replace(/^ev-/, '').replace(/-/g, ' ');
  return el.tagName.toLowerCase();
}

function extractTextLines(doc, textNode, rootRect) {
  const text = textNode.textContent;
  if (!text || !text.trim()) return [];

  const range = doc.createRange();
  range.selectNodeContents(textNode);
  const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0.5 && r.height > 0.5);
  if (rects.length === 0) return [];

  // 단일 줄이면 바로 반환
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

  // 여러 줄일 경우 문자 단위로 줄 분리 (SVG 및 정확한 줄바꿈 재현용)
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

export function extractSceneGraph(iframe, frameName = 'AI Event Promotion Page') {
  const win = iframe?.contentWindow;
  const doc = iframe?.contentDocument;
  if (!win || !doc || !doc.body) {
    throw new Error('렌더링된 이벤트 페이지가 아직 준비되지 않았습니다.');
  }

  const evPage = doc.querySelector('.ev-page');
  const hasExternalTdsShell =
    evPage &&
    Array.from(doc.body.children).some(
      (c) => c !== evPage && /\btds-(pc|mo|notice)/.test(c.className || '')
    );
  const rootEl = hasExternalTdsShell ? doc.body : evPage || doc.querySelector('main') || doc.body;
  const rootRect = rootEl.getBoundingClientRect();
  const rootStyle = win.getComputedStyle(rootEl);
  const bodyStyle = win.getComputedStyle(doc.body);

  const width = Math.round(rootRect.width || 750);
  const height = Math.round(Math.max(rootRect.height, rootEl.scrollHeight) || 1200);
  const rootBg = parseRgba(rootStyle.backgroundColor) || parseRgba(bodyStyle.backgroundColor) || {
    r: 1,
    g: 1,
    b: 1,
    a: 1,
    hex: '#ffffff',
    css: '#ffffff',
  };

  const elements = [];

  function walk(el, sectionGroup) {
    if (!el || el.nodeType !== 1) return;
    const tag = el.tagName.toLowerCase();
    if (['script', 'style', 'meta', 'link', 'head', 'title', 'noscript'].includes(tag)) return;

    const style = win.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) return;

    const rect = el.getBoundingClientRect();
    if (rect.width < 0.5 || rect.height < 0.5) return;

    const nextGroup = el.dataset?.section || sectionGroup;
    const x = Math.round((rect.left - rootRect.left) * 10) / 10;
    const y = Math.round((rect.top - rootRect.top) * 10) / 10;
    const w = Math.round(rect.width * 10) / 10;
    const h = Math.round(rect.height * 10) / 10;

    const bgColor = parseRgba(style.backgroundColor);
    const gradient = parseLinearGradient(style.backgroundImage);
    const border = getBorderInfo(style);
    const shadow = parseBoxShadow(style.boxShadow);
    const radius = Math.min(parseFloat(style.borderTopLeftRadius) || 0, w / 2, h / 2);
    const opacity = parseFloat(style.opacity);

    // 배경, 그라데이션, 테두리, 그림자가 있는 박스는 RECTANGLE 노드로 기록 (루트 제외)
    if (el !== rootEl && (bgColor || gradient || border || shadow)) {
      elements.push({
        kind: 'RECT',
        group: nextGroup,
        name: getLayerName(el),
        x,
        y,
        width: w,
        height: h,
        radius: Math.round(radius * 10) / 10,
        opacity: isNaN(opacity) ? 1 : opacity,
        fill: bgColor,
        gradient,
        border,
        shadow,
      });
    }

    // 인라인 SVG 아이콘이 있으면 raw SVG로 보존
    if (tag === 'svg') {
      elements.push({
        kind: 'SVG',
        group: nextGroup,
        name: getLayerName(el),
        x,
        y,
        width: w,
        height: h,
        svgMarkup: el.outerHTML,
      });
      return;
    }

    // AI 생성 <img>(base64 data URL 등)를 이미지 레이어로 보존
    if (tag === 'img' && el.src && (el.src.startsWith('data:image/') || el.src.startsWith('http'))) {
      const parentRadius = el.parentElement
        ? parseFloat(win.getComputedStyle(el.parentElement).borderTopLeftRadius) || 0
        : 0;
      const effectiveRadius = Math.min(Math.max(radius, parentRadius), w / 2, h / 2);
      elements.push({
        kind: 'IMAGE',
        group: nextGroup,
        name: el.alt || getLayerName(el) || 'AI Image',
        x,
        y,
        width: w,
        height: h,
        radius: Math.round(effectiveRadius * 10) / 10,
        opacity: isNaN(opacity) ? 1 : opacity,
        src: el.src,
      });
      return;
    }

    // 자식 노드 순회 (텍스트 노드 + 하위 엘리먼트)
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

        // 전체 텍스트 블록 좌표
        const minX = Math.min(...lines.map((l) => l.x));
        const minY = Math.min(...lines.map((l) => l.y));
        const maxX = Math.max(...lines.map((l) => l.x + l.width));
        const maxY = Math.max(...lines.map((l) => l.y + l.height));

        elements.push({
          kind: 'TEXT',
          group: nextGroup,
          name: lines[0].text.slice(0, 28),
          text: lines.map((l) => l.text).join('\n'),
          lines,
          x: Math.round(minX * 10) / 10,
          y: Math.round(minY * 10) / 10,
          width: Math.round((maxX - minX) * 10) / 10,
          height: Math.round((maxY - minY) * 10) / 10,
          fontSize: Math.round(fontSize * 10) / 10,
          fontWeight,
          lineHeight: Math.round(lineHeightPx * 10) / 10,
          letterSpacing: Math.round(letterSpacing * 100) / 100,
          textAlign,
          color: textColor,
          strikethrough: strike,
          opacity: isNaN(opacity) ? 1 : opacity,
        });
      } else if (child.nodeType === 1) {
        walk(child, nextGroup);
      }
    }
  }

  walk(rootEl, 'root');

  return {
    version: '1.0',
    generator: 'figma-event-studio',
    name: frameName,
    width,
    height,
    background: rootBg,
    nodeCount: elements.length,
    nodes: elements,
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
 * Figma에 바로 Cmd+V 붙여넣기 가능한 클린 네이티브 SVG 생성
 */
function buildSceneInnerSvg(scene, idPrefix = '') {
  const defs = [];
  const body = [];
  let gradCounter = 0;
  let shadowCounter = 0;

  body.push(
    `    <rect id="${idPrefix}Canvas_Background" x="0" y="0" width="${scene.width}" height="${scene.height}" fill="${scene.background.hex}" fill-opacity="${scene.background.a}" />`
  );

  // 섹션별 <g> 그룹화
  const groups = new Map();
  for (const node of scene.nodes) {
    const gName = node.group || 'main';
    if (!groups.has(gName)) groups.set(gName, []);
    groups.get(gName).push(node);
  }

  for (const [groupName, nodes] of groups.entries()) {
    body.push(`    <g id="${escapeXml(idPrefix + groupName)}">`);

    for (const n of nodes) {
      if (n.kind === 'RECT') {
        let fillAttr = 'none';
        let fillOpacityAttr = '';

        if (n.gradient) {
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

        const rxAttr = n.radius > 0 ? ` rx="${n.radius}" ry="${n.radius}"` : '';
        const opAttr = n.opacity < 0.999 ? ` opacity="${n.opacity}"` : '';

        body.push(
          `      <rect id="${escapeXml(n.name)}" x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}"${rxAttr} fill="${fillAttr}"${fillOpacityAttr}${strokeAttrs}${filterAttr}${opAttr} />`
        );

        // 비균일 보더(예: 쿠폰 절취선 border-left: 2px dashed)는 <line>으로 표현
        if (n.border && !n.border.uniform && n.border.sides) {
          for (const s of n.border.sides) {
            let x1 = n.x;
            let y1 = n.y;
            let x2 = n.x;
            let y2 = n.y;
            if (s.side === 'left') {
              x2 = n.x;
              y2 = n.y + n.height;
            } else if (s.side === 'right') {
              x1 = n.x + n.width;
              x2 = n.x + n.width;
              y2 = n.y + n.height;
            } else if (s.side === 'top') {
              x2 = n.x + n.width;
              y2 = n.y;
            } else if (s.side === 'bottom') {
              y1 = n.y + n.height;
              x2 = n.x + n.width;
              y2 = n.y + n.height;
            }
            body.push(
              `      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s.color.hex}" stroke-width="${s.width}"${
                s.dashed ? ' stroke-dasharray="6 4"' : ''
              } />`
            );
          }
        }
      } else if (n.kind === 'TEXT') {
        const fontFamily = 'Pretendard, Apple SD Gothic Neo, Noto Sans KR, sans-serif';
        const opAttr = n.opacity < 0.999 ? ` opacity="${n.opacity}"` : '';
        const decoAttr = n.strikethrough ? ' text-decoration="line-through"' : '';
        const lsAttr = n.letterSpacing ? ` letter-spacing="${n.letterSpacing}"` : '';

        for (const line of n.lines) {
          const baselineY = Math.round((line.y + n.fontSize * 0.86) * 10) / 10;
          body.push(
            `      <text x="${Math.round(line.x * 10) / 10}" y="${baselineY}" fill="${n.color.hex}"${
              n.color.a < 0.999 ? ` fill-opacity="${n.color.a}"` : ''
            } font-family="${fontFamily}" font-size="${n.fontSize}" font-weight="${n.fontWeight}"${lsAttr}${decoAttr}${opAttr}>${escapeXml(
              line.text
            )}</text>`
          );
        }
      } else if (n.kind === 'IMAGE' && n.src) {
        const opAttr = n.opacity < 0.999 ? ` opacity="${n.opacity}"` : '';
        let clipAttr = '';
        if (n.radius > 0) {
          const cid = `${idPrefix}clip_${++gradCounter}`;
          defs.push(
            `    <clipPath id="${cid}"><rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" rx="${n.radius}" ry="${n.radius}" /></clipPath>`
          );
          clipAttr = ` clip-path="url(#${cid})"`;
        }
        body.push(
          `      <image id="${escapeXml(n.name)}" href="${escapeXml(n.src)}" x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" preserveAspectRatio="xMidYMid slice"${clipAttr}${opAttr} />`
        );
      } else if (n.kind === 'SVG' && n.svgMarkup) {
        // 인라인 SVG 일러스트(KV 그래픽, 제품 목업 등)도 피그마 편집 가능 벡터로 보존
        const cleanInnerSvg = n.svgMarkup.replace(/<svg\b([^>]*)>/i, (_, attrs) => {
          const cleaned = attrs
            .replace(/\b(?:x|y|width|height)\s*=\s*["'][^"']*["']/gi, '')
            .trim();
          return `<svg x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" ${cleaned}>`;
        });
        body.push(`      <g id="${escapeXml(n.name)}">${cleanInnerSvg}</g>`);
      }
    }

    body.push('    </g>');
  }

  return { defs, body };
}

export function buildFigmaSvg(scene) {
  const { defs, body } = buildSceneInnerSvg(scene, '');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${scene.width}" height="${scene.height}" viewBox="0 0 ${scene.width} ${scene.height}">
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

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">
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
