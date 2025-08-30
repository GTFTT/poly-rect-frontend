import React, {useEffect, useMemo, useRef} from 'react';
import * as anime from 'animejs';
import styles from './VibeGauge.module.css';

interface VibeGaugeProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
}

export const VibeGauge: React.FC<VibeGaugeProps> = ({ label, value, min = 0, max = 100 }) => {
  const needleRef = useRef<SVGLineElement>(null);
  const displayRef = useRef<HTMLDivElement>(null);

  const centerX = 100;
  const centerY = 100;
  const innerR = 80;
  const outerR = 90;

  const angle = useMemo(() => {
    const clamped = Math.min(max, Math.max(min, value));
    const ratio = (clamped - min) / (max - min);
    return -180 + ratio * 180;
  }, [value, min, max]);

  useEffect(() => {
    anime.animate('.needle', {
      rotate: angle,
      duration: 1200,
      easing: 'easeInOutCubic',
    });

    if (displayRef.current) {
      displayRef.current.textContent = `${Math.round(value)}`;
    }
  }, [value, angle]);

  // generate ticks at 0%, 25%, 50%, 75%, 100%
  const ticks = [0, 25, 50, 75, 100].map((pct) => {
    const angle = -180 + (pct / 100) * 180;
    const rad = (angle * Math.PI) / 180;
    const x1 = centerX + innerR * Math.cos(rad);
    const y1 = centerY + innerR * Math.sin(rad);
    const x2 = centerX + outerR * Math.cos(rad);
    const y2 = centerY + outerR * Math.sin(rad);
    return (
      <line
        key={pct}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="white"
        strokeWidth="2"
      />
    );
  });

  return (
    <div className={styles.container}>
      <div>{label}</div>
      <svg viewBox="0 0 200 120" className={styles.gauge}>
        <path d="M10,100 A90,90 0 0,1 190,100" fill="#1e1e1e" stroke="#000" strokeWidth="4" />
        {ticks}
        <line
          ref={needleRef}
          className={'needle'}
          x1="100"
          y1="100"
          x2="180"
          y2="100"
          stroke="white"
          strokeWidth="2"
          transform-origin="100px 100px"
        />
        <circle cx="100" cy="100" r="6" fill="black" />
      </svg>
      <div ref={displayRef} className={styles.display}>{value}</div>
    </div>
  );
};
