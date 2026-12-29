import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { useMobileRevealConfig } from './ScrollMotion';

function parseCounterValue(rawValue) {
  const str = String(rawValue ?? '');
  const tokens = [];
  const regex = /\d[\d,]*/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(str)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: str.slice(lastIndex, match.index) });
    }
    const rawNumber = match[0];
    tokens.push({
      type: 'number',
      raw: rawNumber,
      target: Number(rawNumber.replace(/,/g, '')),
      hasComma: rawNumber.includes(','),
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < str.length) {
    tokens.push({ type: 'text', value: str.slice(lastIndex) });
  }

  return { str, tokens };
}

function formatTokenNumber(value, hasComma) {
  const rounded = Math.round(value);
  return hasComma ? rounded.toLocaleString('en-US') : String(rounded);
}

/**
 * Scroll-triggered numeric counter supporting plain years ('2020'),
 * suffixed values ('27 Years'), and formatted ranges ('900–1,000').
 */
export function AnimatedCounter({ value, children, duration = 1800, className = '' }) {
  const sourceValue = value ?? children ?? '';
  const { str, tokens } = useMemo(() => parseCounterValue(sourceValue), [sourceValue]);
  const ref = useRef(null);
  const mobileConfig = useMobileRevealConfig();
  const isInView = useInView(
    ref,
    mobileConfig.isMobile
      ? mobileConfig.viewport
      : { once: true, amount: 0.25, margin: '0px 0px -100px 0px' }
  );
  const shouldReduceMotion = mobileConfig.shouldReduceMotion;
  const effectiveDuration = mobileConfig.isMobile ? mobileConfig.durationMs : duration;
  const effectiveDelay = mobileConfig.isMobile ? mobileConfig.delayMs : 180;
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setProgress(1);
      return;
    }

    if (!isInView) {
      return;
    }

    let rafId = 0;
    let startTime = null;

    const timerId = window.setTimeout(() => {
      const step = (timestamp) => {
        if (startTime === null) {
          startTime = timestamp;
        }
        const elapsed = timestamp - startTime;
        const linear = Math.min(elapsed / effectiveDuration, 1);
        const eased = 1 - Math.pow(1 - linear, 3);
        setProgress(eased);

        if (linear < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setProgress(1);
        }
      };

      rafId = window.requestAnimationFrame(step);
    }, effectiveDelay);

    return () => {
      window.clearTimeout(timerId);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isInView, effectiveDuration, effectiveDelay, shouldReduceMotion]);

  const renderedText = useMemo(() => {
    if (shouldReduceMotion || progress >= 1) {
      return str;
    }

    return tokens
      .map((token) => {
        if (token.type === 'text') {
          return token.value;
        }
        return formatTokenNumber(token.target * progress, token.hasComma);
      })
      .join('');
  }, [progress, shouldReduceMotion, str, tokens]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`.trim()} aria-label={str}>
      <span aria-hidden="true">{renderedText}</span>
    </span>
  );
}

export default AnimatedCounter;
