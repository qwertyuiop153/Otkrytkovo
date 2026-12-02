/**
 * 6-точечный анимированный скролл-индикатор (по 1 точке на каждый реальный раздел брендбука):
 * 1) при скролле нижний край «червяка» вытягивается к следующей точке,
 *    затем верхний край подтягивается к ней;
 * 2) цвет плавно морфится от секции к секции;
 * 3) учитывает prefers-reduced-motion.
 */

const DOT_DIAMETER = 10;

// 5 гармоничных цветов на каждый реальный раздел брендбука
const SECTION_COLORS = [
  [254, 167, 167], // 1. О бренде и бриф (#FEA7A7)
  [244, 143, 177], // 2. Палитры цвета (#F48FB1)
  [129, 199, 132], // 3. Примеры цвета (#81C784)
  [100, 181, 246], // 4. Типографика (#64B5F6)
  [254, 167, 167]  // 5. Итог и печать (#FEA7A7)
];

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function lerpRgb(c1, c2, t) {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

export function initScrollRail() {
  const nav = document.querySelector('.scroll-rail__nav');
  const thumb = document.querySelector('.scroll-rail__thumb');
  const links = Array.from(document.querySelectorAll('.scroll-rail__link'));
  const sideLinks = Array.from(document.querySelectorAll('.sidebar__link[data-rail-target]'));

  if (!nav || !thumb || !links.length) return () => {};

  const items = links
    .map((link) => {
      const id = link.getAttribute('data-rail-target');
      const section = id ? document.getElementById(id) : null;
      const dot = link.querySelector('.scroll-rail__dot');
      return { id, link, section, dot };
    })
    .filter((item) => item.section && item.dot);

  if (!items.length) return () => {};

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = null;

  function computeAnchors() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const navRect = nav.getBoundingClientRect();

    const scrollStops = items.map((item, idx) => {
      if (idx === 0) return 0;
      const top = item.section.getBoundingClientRect().top + window.scrollY - 24;
      return clamp(top, 0, maxScroll);
    });

    for (let i = 1; i < scrollStops.length; i += 1) {
      if (scrollStops[i] <= scrollStops[i - 1]) {
        scrollStops[i] = Math.min(maxScroll, scrollStops[i - 1] + 24);
      }
    }
    if (scrollStops.length > 1) {
      scrollStops[scrollStops.length - 1] = Math.max(
        scrollStops[scrollStops.length - 2] + 24,
        maxScroll - 16
      );
      scrollStops[scrollStops.length - 1] = Math.min(maxScroll, scrollStops[scrollStops.length - 1]);
    }

    const dotCenters = items.map((item) => {
      const dotRect = item.dot.getBoundingClientRect();
      return dotRect.top - navRect.top + dotRect.height / 2;
    });

    return { scrollStops, dotCenters, maxScroll };
  }

  function updateRail() {
    rafId = null;
    const { scrollStops, dotCenters, maxScroll } = computeAnchors();
    const y = clamp(window.scrollY, 0, maxScroll);

    let p = 0;
    const lastIdx = scrollStops.length - 1;
    if (y >= scrollStops[lastIdx]) {
      p = lastIdx;
    } else {
      for (let i = 0; i < lastIdx; i += 1) {
        if (y >= scrollStops[i] && y <= scrollStops[i + 1]) {
          const span = Math.max(1, scrollStops[i + 1] - scrollStops[i]);
          p = i + (y - scrollStops[i]) / span;
          break;
        }
      }
    }

    const activeIdx = clamp(Math.round(p), 0, lastIdx);
    const segIdx = clamp(Math.floor(p), 0, Math.max(0, lastIdx - 1));
    const localT = clamp(p - segIdx, 0, 1);

    const cStart = dotCenters[segIdx] ?? dotCenters[0];
    const cEnd = dotCenters[Math.min(lastIdx, segIdx + 1)] ?? cStart;

    let topCenter;
    let bottomCenter;

    if (reducedMotionQuery.matches) {
      topCenter = dotCenters[activeIdx];
      bottomCenter = topCenter;
    } else {
      const leadProgress = smoothstep(localT / 0.56);
      const trailProgress = smoothstep((localT - 0.44) / 0.56);
      bottomCenter = lerp(cStart, cEnd, leadProgress);
      topCenter = lerp(cStart, cEnd, trailProgress);
    }

    const topPx = topCenter - DOT_DIAMETER / 2;
    const heightPx = Math.max(DOT_DIAMETER, bottomCenter - topCenter + DOT_DIAMETER);

    const colorA = SECTION_COLORS[segIdx] || SECTION_COLORS[0];
    const colorB = SECTION_COLORS[Math.min(SECTION_COLORS.length - 1, segIdx + 1)] || colorA;
    const fillColor = reducedMotionQuery.matches
      ? `rgb(${(SECTION_COLORS[activeIdx] || colorA).join(', ')})`
      : lerpRgb(colorA, colorB, smoothstep(localT));

    thumb.style.transform = `translate(-50%, ${topPx.toFixed(2)}px)`;
    thumb.style.height = `${heightPx.toFixed(2)}px`;
    thumb.style.backgroundColor = fillColor;

    const activeId = items[activeIdx]?.id;
    items.forEach((item, idx) => {
      const isCurrent = idx === activeIdx;
      item.link.classList.toggle('target-current', isCurrent);
      if (isCurrent) {
        item.link.setAttribute('aria-current', 'true');
      } else {
        item.link.removeAttribute('aria-current');
      }
    });

    sideLinks.forEach((link) => {
      const target = link.getAttribute('data-rail-target');
      const isCurrent = target === activeId;
      link.classList.toggle('is-active', isCurrent);
      if (isCurrent) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function scheduleUpdate() {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(updateRail);
  }

  function bindClickFocus(linkElement) {
    linkElement.addEventListener('click', (event) => {
      const targetId = linkElement.getAttribute('data-rail-target');
      const targetSection = targetId ? document.getElementById(targetId) : null;
      if (!targetSection) return;

      event.preventDefault();
      targetSection.scrollIntoView({
        behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
        block: 'start'
      });
      if (history.replaceState) {
        history.replaceState(null, '', `#${targetId}`);
      }
      targetSection.focus({ preventScroll: true });
    });
  }

  items.forEach((item) => bindClickFocus(item.link));
  sideLinks.forEach((link) => bindClickFocus(link));

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  window.addEventListener('scrollrail:refresh', scheduleUpdate);
  reducedMotionQuery.addEventListener?.('change', scheduleUpdate);

  updateRail();

  return () => {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    window.removeEventListener('scroll', scheduleUpdate);
    window.removeEventListener('resize', scheduleUpdate);
    window.removeEventListener('scrollrail:refresh', scheduleUpdate);
  };
}

export function refreshScrollRail() {
  window.dispatchEvent(new CustomEvent('scrollrail:refresh'));
}
