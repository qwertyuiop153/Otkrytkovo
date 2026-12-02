/**
 * Вертикальная шкала прокрутки в стиле Atlassian Design.
 * Совмещает доступный Scrollspy (scroll-target-group + fallback) и плавный бегунок-пилюлю.
 */

let railRefreshHandler = () => {};

export function refreshScrollRail() {
  railRefreshHandler();
}

export function initScrollRail() {
  const railNav = document.querySelector('.scroll-rail__nav');
  const thumb = document.querySelector('.scroll-rail__thumb');
  const railLinks = [...document.querySelectorAll('.scroll-rail__link')];
  const headerLinks = [...document.querySelectorAll('.site-nav__link')];
  const allNavLinks = [...railLinks, ...headerLinks];

  if (!railNav || !thumb || !railLinks.length) return;

  const supportsScrollTargetGroup = CSS.supports('scroll-target-group: auto');
  let scrollIdleTimer = null;
  let rafId = null;

  function getTargets() {
    return railLinks
      .map((link) => {
        const id = link.getAttribute('data-rail-target');
        const el = id ? document.getElementById(id) : null;
        return el ? { id, el, link } : null;
      })
      .filter(Boolean);
  }

  function setActiveAnchor(activeId) {
    for (const link of allNavLinks) {
      const href = link.getAttribute('href');
      const isRailActive = href === `#${activeId}`;

      // Для верхнего меню объединяем вложенные якоря с родительским разделом
      let isHeaderActive = isRailActive;
      if (link.classList.contains('site-nav__link')) {
        if (href === '#brief' && (activeId === 'hero' || activeId === 'brief' || activeId === 'live-result')) {
          isHeaderActive = true;
        }
        if (href === '#color' && (activeId === 'color' || activeId === 'color-examples')) {
          isHeaderActive = true;
        }
      }

      const active = link.classList.contains('scroll-rail__link') ? isRailActive : isHeaderActive;
      if (!supportsScrollTargetGroup || link.classList.contains('site-nav__link')) {
        link.classList.toggle('target-current', active);
      }
      link.setAttribute('aria-current', active ? 'true' : 'false');
    }
  }

  function updateThumbAndActive() {
    const targets = getTargets();
    if (!targets.length) return;

    const scrollY = window.scrollY;
    const viewportMid = scrollY + window.innerHeight * 0.36;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    // Центры секций / точек для плавной интерполяции позиции пилюли
    const positions = targets.map(({ el }) => el.getBoundingClientRect().top + scrollY);

    let activeIndex = 0;
    for (let i = 0; i < positions.length; i += 1) {
      if (viewportMid >= positions[i] - 32) {
        activeIndex = i;
      }
    }

    if (scrollY >= maxScroll - 8) {
      activeIndex = targets.length - 1;
    }

    // Дробный прогресс между текущей и следующей точкой
    let fractionalIndex = activeIndex;
    if (activeIndex < positions.length - 1) {
      const start = positions[activeIndex];
      const end = Math.max(start + 1, positions[activeIndex + 1]);
      const ratio = Math.min(1, Math.max(0, (viewportMid - start) / (end - start)));
      fractionalIndex = activeIndex + ratio;
    }

    const firstLink = targets[0].link;
    const lastLink = targets[targets.length - 1].link;
    const firstCenter = firstLink.offsetTop + firstLink.offsetHeight / 2;
    const lastCenter = lastLink.offsetTop + lastLink.offsetHeight / 2;

    const thumbHeight = thumb.offsetHeight || 28;
    const stepRatio = targets.length > 1 ? fractionalIndex / (targets.length - 1) : 0;
    const centerY = firstCenter + (lastCenter - firstCenter) * stepRatio;
    const thumbY = Math.round(centerY - thumbHeight / 2);

    railNav.style.setProperty('--rail-thumb-y', `${thumbY}px`);
    setActiveAnchor(targets[activeIndex].id);
  }

  function onScroll() {
    railNav.classList.add('is-scrolling');
    clearTimeout(scrollIdleTimer);
    scrollIdleTimer = setTimeout(() => {
      railNav.classList.remove('is-scrolling');
    }, 180);

    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      updateThumbAndActive();
    });
  }

  // Плавный фокус на целевую секцию при активации якоря с клавиатуры или клика
  railLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const id = link.getAttribute('data-rail-target');
      const target = id ? document.getElementById(id) : null;
      if (target) {
        target.focus({ preventScroll: true });
      }
    });
  });

  if (supportsScrollTargetGroup) {
    document.addEventListener('scrollend', () => {
      const currentRailLink = railNav.querySelector('.scroll-rail__link:target-current');
      if (currentRailLink) {
        const targetId = currentRailLink.getAttribute('data-rail-target');
        if (targetId) setActiveAnchor(targetId);
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateThumbAndActive, { passive: true });

  railRefreshHandler = updateThumbAndActive;
  updateThumbAndActive();
}
