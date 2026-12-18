import React, { useEffect } from 'react';

interface MotionControllerProps {
  currentPath: string;
}

declare global {
  interface Window {
    Lenis?: new (options?: Record<string, unknown>) => {
      raf: (time: number) => void;
      destroy: () => void;
      scrollTo: (target: number | string | HTMLElement, options?: Record<string, unknown>) => void;
    };
  }
}

const REVEAL_GROUPS = [
  '.section-head',
  '.projects .project',
  '.service-list > a',
  '.service-list article',
  '.about-mark',
  '.about-copy',
  '.values span',
  '.team-grid article',
  '.quote .shell',
  '.contact',
  '.capability-grid > a',
  '.blog-grid > a',
  '.detail-hero',
  '.detail-image',
  '.detail-body',
  '.detail-next',
  '.listing-hero',
  '.article-hero',
  '.article-body',
  '.service-detail-hero',
  '.service-intro',
  '.service-block',
  '.process-section h2',
  '.process-grid article',
  '.sectors',
  'footer.shell',
];

export const MotionController: React.FC<MotionControllerProps> = ({ currentPath }) => {
  // 1. Lenis inertial smooth scrolling (gracefully falls back to native smooth scroll)
  useEffect(() => {
    let lenis: InstanceType<NonNullable<Window['Lenis']>> | null = null;
    let rafId = 0;

    const startLenis = () => {
      if (lenis || typeof window.Lenis !== 'function') return;
      lenis = new window.Lenis({
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
      });
      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    };

    startLenis();
    // Retry briefly if defer script finishes loading slightly after hydration
    const retry = window.setTimeout(startLenis, 400);

    return () => {
      window.clearTimeout(retry);
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, []);

  // 2. Sticky morphing glass pill navbar on scroll
  useEffect(() => {
    let ticking = false;
    const update = () => {
      const nav = document.getElementById('site-nav');
      if (nav) {
        nav.classList.toggle('is-scrolled', (window.scrollY || window.pageYOffset) > 28);
      }
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPath]);

  // 3. Staggered IntersectionObserver scroll reveals (also catches async Firebase content)
  useEffect(() => {
    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  entry.target.classList.add('is-shown');
                  observer?.unobserve(entry.target);
                }
              });
            },
            { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
          )
        : null;

    const scan = () => {
      REVEAL_GROUPS.forEach((selector) => {
        const els = document.querySelectorAll<HTMLElement>(selector);
        els.forEach((el, idx) => {
          if (el.hasAttribute('data-pure-reveal')) return;
          el.setAttribute('data-pure-reveal', '');
          if (els.length > 1) {
            el.style.setProperty('--pure-delay', `${Math.min(idx * 65, 320)}ms`);
          }
          if (!observer || el.getBoundingClientRect().top < window.innerHeight * 0.94) {
            el.classList.add('is-shown');
          } else {
            observer.observe(el);
          }
        });
      });
    };

    const rafId = requestAnimationFrame(scan);
    const lateScan = window.setTimeout(scan, 600);
    const mutObs = new MutationObserver(() => scan());
    mutObs.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(lateScan);
      mutObs.disconnect();
      observer?.disconnect();
    };
  }, [currentPath]);

  return null;
};
