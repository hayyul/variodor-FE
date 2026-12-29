import type { CSSProperties, ReactNode } from 'react';
import type { FinishKey } from '../store';

/** Door finishes from the catalogue, each with the groove pattern it is sold in. */
export const FINISHES: Record<
  FinishKey,
  { color: string; wall: string; grooves: string }
> = {
  anthracite: {
    color: '#4b4d50',
    wall: '#dcddd9',
    grooves:
      'M0 40Q230 50 400 170M250 0Q170 190 212 385M0 250Q190 400 400 392M400 560Q220 420 0 470M230 540Q200 700 60 880M0 760Q230 740 400 880M400 610Q250 640 150 880',
  },
  beige: {
    color: '#d8ccbb',
    wall: '#e9e6e0',
    grooves: 'M0 176H400M0 352H400M0 528H400M0 704H400',
  },
  silk: {
    color: '#aaa69d',
    wall: '#e2e2df',
    grooves: 'M286 0V880M296 0V880M306 0V880M316 0V880',
  },
  pearl: {
    color: '#e6e8e6',
    wall: '#bfc4c4',
    grooves: 'M286 0V880M296 0V880M306 0V880M316 0V880',
  },
  white: {
    color: '#f7f7f5',
    wall: '#c9c6c0',
    grooves:
      'M110 110H290V770H110ZM0 130H80M320 130H400M0 285H80M320 285H400M0 440H80M320 440H400M0 595H80M320 595H400M0 750H80M320 750H400',
  },
};

function DoorLeaf({ finish }: { finish: FinishKey }) {
  const { grooves } = FINISHES[finish];
  return (
    <svg
      className="door-leaf-face"
      viewBox="0 0 400 880"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sheen-${finish}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".16" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".14" />
        </linearGradient>
      </defs>
      <rect width="400" height="880" fill="var(--finish)" />
      <rect width="400" height="880" fill={`url(#sheen-${finish})`} />
      <g fill="none" strokeWidth="2">
        <path d={grooves} pathLength={1} className="groove" stroke="#000" strokeOpacity=".3" />
        <path d={grooves} pathLength={1} className="groove" stroke="#fff" strokeOpacity=".3" transform="translate(1.6 1.6)" />
      </g>
      <g className="door-handle">
        <rect x="352" y="446" width="24" height="24" rx="2" />
        <rect x="296" y="453" width="70" height="9" rx="3" />
        <rect x="352" y="486" width="24" height="24" rx="2" />
      </g>
    </svg>
  );
}

interface DoorProps {
  finish: FinishKey;
  className?: string;
  style?: CSSProperties;
  /** What is seen through the doorway, behind the leaf. */
  children?: ReactNode;
}

/** A framed door. The leaf's angle is the --angle custom property, in degrees. */
export default function Door({ finish, className = '', style, children }: DoorProps) {
  return (
    <div
      className={`door ${className}`}
      style={{ '--finish': FINISHES[finish].color, ...style } as CSSProperties}
    >
      <div className="door-frame" />
      <div className="door-opening">
        {children}
        <div className="door-leaf" key={finish}>
          <DoorLeaf finish={finish} />
        </div>
      </div>
    </div>
  );
}
