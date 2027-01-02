import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';

type TransitionDocument = Document & {
  startViewTransition?: (update: () => Promise<void>) => unknown;
};

/**
 * Carries the clicked door from the showroom wall to its own page.
 * Browsers without view transitions follow the link normally.
 */
export const useDoorTransition = () => {
  const navigate = useNavigate();

  return (event: MouseEvent<HTMLAnchorElement>, to: string) => {
    const doc = document as TransitionDocument;
    const plainClick =
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!plainClick || still || !doc.startViewTransition) return;

    event.preventDefault();
    const door = event.currentTarget.querySelector<HTMLElement>('.door-photo');
    if (door) door.style.setProperty('view-transition-name', 'door');
    doc.startViewTransition(async () => {
      flushSync(() => navigate(to));
      // Product photos are large. Have this one ready, or the door blinks on arrival.
      const photo = document.querySelector<HTMLImageElement>('.product-wall .door-photo img');
      const limit = new Promise((resolve) => setTimeout(resolve, 600));
      await Promise.race([photo?.decode().catch(() => undefined), limit]);
    });
  };
};
