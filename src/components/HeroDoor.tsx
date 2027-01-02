import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Door from './Door';
import { CATEGORY_PHOTOS } from '../config/site';

const AJAR = 24;
const OPEN = 86;
// Past square, so the leaf leaves the view as the visitor walks through.
const PASSED = 116;

// Where to look in the room photo: the console table and painting while the
// door is opening (a whole scene that fits a doorway), the middle once inside.
const FIRST_LOOK = 0.31;
const INSIDE = 0.5;

// On phones the whole scene is handed to the browser as this many still poses.
const POSES = 96;

type ScrollTimelineClass = new (options: { subject: Element; axis: 'block' }) => AnimationTimeline;
const scrollTimeline = () =>
  (window as unknown as { ViewTimeline?: ScrollTimelineClass }).ViewTimeline;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const range = (p: number, from: number, to: number) => clamp((p - from) / (to - from));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/**
 * The opening scene. A door stands ajar in a plain wall; scrolling swings it
 * open and walks the visitor through the doorway into the room behind it.
 */
export default function HeroDoor() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const door = stage?.querySelector<HTMLElement>('.door');
    const leaf = stage?.querySelector<HTMLElement>('.door-leaf');
    const opening = stage?.querySelector<HTMLElement>('.hero-photo');
    const photo = opening?.querySelector('img');
    const copy = stage?.querySelector<HTMLElement>('.hero-copy');
    const spill = stage?.querySelector<HTMLElement>('.hero-spill');
    const cameras = stage?.querySelectorAll<HTMLElement>('.hero-camera');
    if (!section || !stage || !door || !leaf || !opening || !photo || !copy || !spill || !cameras) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Fingers already scroll smoothly; easing on top of them reads as lag.
    const touch = window.matchMedia('(pointer: coarse)');
    // A full-screen photo layer at phone resolution is larger than the photo
    // itself, so lay it out at half size and let the transform enlarge it.
    const density = touch.matches ? 0.5 : 1;
    let frame = 0;
    let restTimer = 0;
    let lastFrame = 0;
    let box = { x: 0, y: 0, w: 1, h: 1, vw: 1, vh: 1, start: 0, distance: 0, ratio: 1, coverH: 1 };
    let progress = -1;
    let handedOver: Animation[] = [];
    let hover = 0;
    let hoverTarget = 0;
    const startedAt = performance.now();

    const measure = () => {
      // offset* ignores transforms, so this is the doorway at rest.
      const vw = stage.clientWidth;
      const vh = stage.clientHeight;
      const ratio = (photo.naturalWidth || 1920) / (photo.naturalHeight || 1080);
      const coverH = Math.max(vh, vw / ratio);
      box = {
        x: door.offsetLeft,
        y: door.offsetTop,
        w: door.offsetWidth,
        h: door.offsetHeight,
        vw,
        vh,
        start: section.offsetTop,
        distance: section.offsetHeight - vh,
        ratio,
        coverH,
      };
      photo.style.width = `${coverH * ratio * density}px`;
      photo.style.height = `${coverH * density}px`;
      cameras.forEach((el) => {
        el.style.transformOrigin = `${box.x + box.w / 2}px ${box.y + box.h / 2}px`;
      });
    };

    const target = () =>
      still.matches || box.distance <= 0
        ? 0
        : clamp((window.scrollY - box.start) / box.distance);

    // The scene at one point of the scroll. Only transform and opacity change, so
    // the browser moves finished layers instead of painting the scene again.
    const pose = (at: number, intro: number) => {
      const swing = easeInOut(range(at, 0, 0.55));
      const walk = easeInOut(range(at, 0.2, 0.86));

      const { x, y, w, h, vw, vh, ratio, coverH } = box;
      const full = Math.max(vw / w, vh / h) * 1.03;
      const scale = Math.pow(full, walk);
      const travel = full > 1 ? (scale - 1) / (full - 1) : 1;
      const cx = lerp(x + w / 2, vw / 2, travel);
      const cy = lerp(y + h / 2, vh / 2, travel);
      const halfW = (w * scale) / 2;
      const halfH = (h * scale) / 2;

      // The visible opening, then a photo that always covers it.
      const left = Math.max(0, cx - halfW);
      const right = Math.min(vw, cx + halfW);
      const top = Math.max(0, cy - halfH);
      const bottom = Math.min(vh, cy + halfH);
      const grown = vh > h ? clamp((bottom - top - h) / (vh - h)) : 1;
      const photoH = Math.max(
        lerp(h * 1.02, coverH, grown),
        bottom - top,
        (right - left) / ratio,
      );
      const photoW = photoH * ratio;
      const between = (min: number, max: number, n: number) =>
        Math.max(min, Math.min(max, n));
      const photoX = between(
        right - photoW,
        left,
        cx - photoW * lerp(FIRST_LOOK, INSIDE, travel),
      );
      const photoY = between(bottom - photoH, top, (top + bottom - photoH) / 2);

      const angle = lerp(
        lerp(AJAR * intro + hover * 12, OPEN, swing),
        PASSED,
        range(at, 0.5, 0.85),
      );
      const camera = `translate(${cx - (x + w / 2)}px, ${cy - (y + h / 2)}px) scale(${scale})`;
      // The opening is a stretched clipping box; the photo inside undoes the stretch.
      const sx = (right - left) / vw;
      const sy = (bottom - top) / vh;
      const zoom = photoH / (coverH * density);

      return {
        camera,
        leaf: `rotateY(${angle}deg)`,
        opening: `translate(${left}px, ${top}px) scale(${sx}, ${sy})`,
        photo: `translate(${(photoX - left) / sx}px, ${(photoY - top) / sy}px) scale(${zoom / sx}, ${zoom / sy})`,
        copy: 1 - range(at, 0.08, 0.34),
        spill: lerp(0.35 * intro, 1, swing) * (1 - range(at, 0.6, 0.8)),
      };
    };

    const markInside = (at: number) => {
      const inside = String(at > 0.82);
      if (stage.dataset.inside !== inside) stage.dataset.inside = inside;
    };

    // Ties the scene to the scroll position inside the browser itself, so it keeps
    // up with the finger even while the page is busy. Older phones use draw().
    const handOver = () => {
      handedOver.forEach((animation) => animation.cancel());
      handedOver = [];
      const Timeline = scrollTimeline();
      if (!Timeline || !touch.matches || still.matches || box.distance <= 0) return false;

      const timeline = new Timeline({ subject: section, axis: 'block' });
      const poses = Array.from({ length: POSES + 1 }, (_, i) => pose(i / POSES, 1));
      const play = (el: HTMLElement, frames: Keyframe[]) => {
        handedOver.push(
          el.animate(frames, {
            timeline,
            rangeStart: 'contain 0%',
            rangeEnd: 'contain 100%',
            fill: 'both',
          } as KeyframeAnimationOptions),
        );
      };
      cameras.forEach((el) => play(el, poses.map(({ camera }) => ({ transform: camera }))));
      play(leaf, poses.map((p) => ({ transform: p.leaf })));
      play(opening, poses.map((p) => ({ transform: p.opening })));
      play(photo, poses.map((p) => ({ transform: p.photo })));
      play(copy, poses.map((p) => ({ opacity: p.copy })));
      play(spill, poses.map((p) => ({ opacity: p.spill })));
      return true;
    };

    const draw = (now: number) => {
      const goal = target();
      const elapsed = Math.max(0, Math.min(64, now - lastFrame));
      lastFrame = now;
      progress =
        progress < 0 || touch.matches
          ? goal
          : lerp(progress, goal, 1 - Math.exp(-elapsed / 80));
      if (Math.abs(goal - progress) < 0.0005) progress = goal;
      hover = lerp(hover, hoverTarget, 0.1);

      const intro = still.matches ? 1 : easeOut(clamp((now - startedAt - 350) / 1700));
      const scene = pose(progress, intro);
      cameras.forEach((el) => {
        el.style.transform = scene.camera;
      });
      leaf.style.transform = scene.leaf;
      opening.style.transform = scene.opening;
      photo.style.transform = scene.photo;
      copy.style.setProperty('--copy', `${scene.copy}`);
      spill.style.opacity = `${scene.spill}`;
      markInside(progress);

      const settled =
        progress === goal && intro === 1 && Math.abs(hover - hoverTarget) < 0.002;
      frame = settled ? 0 : requestAnimationFrame(draw);
      // Once still, let the browser redraw the scene at full sharpness. Phones
      // skip this: redrawing at every pause makes the next swipe start late.
      if (settled && !touch.matches) {
        window.clearTimeout(restTimer);
        restTimer = window.setTimeout(() => {
          stage.dataset.moving = 'false';
        }, 400);
      }
    };

    const wake = () => {
      if (frame) return;
      if (stage.dataset.moving !== 'true') stage.dataset.moving = 'true';
      window.clearTimeout(restTimer);
      lastFrame = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const onScroll = () => {
      if (handedOver.length) {
        markInside(target());
        return;
      }
      // Nothing to do while the visitor is reading further down the page.
      if (target() !== progress) wake();
    };
    const onResize = (event?: Event) => {
      // The address bar sliding away resizes the window but not the scene.
      const same = stage.clientWidth === box.vw && stage.clientHeight === box.vh;
      if (event?.type === 'resize' && same) return;
      measure();
      if (handOver()) markInside(target());
      else wake();
    };
    const onEnter = () => {
      hoverTarget = still.matches || touch.matches ? 0 : 1;
      wake();
    };
    const onLeave = () => {
      hoverTarget = 0;
      wake();
    };

    measure();
    stage.dataset.moving = 'true';
    if (handOver()) {
      markInside(target());
      // The door still swings ajar on arrival. That turn is on the leaf's face, as
      // two animations on one element would take the scene back from the browser.
      leaf.firstElementChild?.animate([{ transform: `rotateY(${-AJAR}deg)` }, { transform: 'rotateY(0deg)' }], {
        duration: 1700,
        delay: 350,
        fill: 'backwards',
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      });
    } else draw(performance.now());
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    still.addEventListener('change', onResize);
    photo.addEventListener('load', onResize);
    door.addEventListener('pointerenter', onEnter);
    door.addEventListener('pointerleave', onLeave);
    return () => {
      handedOver.forEach((animation) => animation.cancel());
      cancelAnimationFrame(frame);
      window.clearTimeout(restTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      still.removeEventListener('change', onResize);
      photo.removeEventListener('load', onResize);
      door.removeEventListener('pointerenter', onEnter);
      door.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <section ref={sectionRef} className="hero">
      <div ref={stageRef} className="hero-stage">
        <div className="hero-wall hero-camera" aria-hidden="true">
          <div className="hero-floor" />
          <div className="hero-spill" />
        </div>

        <div className="hero-photo">
          <img src={CATEGORY_PHOTOS.interior} alt="" decoding="async" />
        </div>

        <div className="hero-camera">
          <Door finish="anthracite" className="hero-door" />
        </div>

        <div className="hero-copy">
          <h1 className="font-display">{t('home.hero.title')}</h1>
          <p>{t('home.hero.subtitle')}</p>
          <Link to="/catalog?cat=interior" className="btn btn-brand">
            {t('home.hero.button')}
          </Link>
        </div>

        <div className="hero-inside">
          <h2 className="font-display">{t('catalog.categories.interior')}</h2>
          <p>{t('home.products.interiorDesc')}</p>
          <Link to="/catalog?cat=interior" className="text-link">
            {t('home.products.view')}
          </Link>
        </div>
      </div>
    </section>
  );
}
