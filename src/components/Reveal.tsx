import { useEffect, useRef } from 'react';
import type { CSSProperties, ElementType, ReactNode } from 'react';

interface RevealProps {
  as?: ElementType;
  /** rise: text and blocks. wipe: photos. light: showroom bays. draw: line art. */
  kind?: 'rise' | 'wipe' | 'light' | 'draw';
  delay?: number;
  className?: string;
  children: ReactNode;
}

/** Plays its entrance once, the first time it scrolls into view. */
export default function Reveal({
  as: Tag = 'div',
  kind = 'rise',
  delay = 0,
  className = '',
  children,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      el.dataset.shown = '';
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.shown = '';
        observer.disconnect();
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      data-reveal={kind}
      className={className}
      style={{ '--delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
