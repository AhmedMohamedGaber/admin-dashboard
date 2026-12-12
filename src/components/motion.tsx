import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';

export const EASE = [0.22, 0.8, 0.3, 1] as const;

/** Quick, confident entrance: small rise + fade. */
export function FadeUp({
  children,
  delay = 0,
  duration = 0.5,
  y = 14,
  className,
  style,
}: {
  children: ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Numbers tick from their previous value to the new one instead of snapping. */
export function CountUp({
  value,
  format = (n: number) => Math.round(n).toLocaleString('en-US'),
  duration = 0.8,
  delay = 0,
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  delay?: number;
}) {
  const [text, setText] = useState(() => format(0));
  const current = useRef(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) {
      current.current = value;
      setText(format(value));
      return;
    }
    const controls = animate(current.current, value, {
      duration,
      delay,
      ease: EASE,
      onUpdate: (v) => {
        current.current = v;
        setText(format(v));
      },
      onComplete: () => {
        current.current = value;
        setText(format(value));
      },
    });
    return () => controls.stop();
    // format is a pure formatter per page, not a dependency we want to retrigger on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration, delay]);

  return <>{text}</>;
}
