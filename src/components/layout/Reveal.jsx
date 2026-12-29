import { motion, useReducedMotion } from 'framer-motion';
import { useIsMobileViewport } from './ScrollMotion';

/**
 * Scroll-triggered reveal wrapper with direction options and reduced-motion fallback.
 */
export function Reveal({
  children,
  delay = 0.04,
  duration = 0.58,
  y = 20,
  x = 0,
  margin = '0px 0px -40px 0px',
  className = '',
  as = 'div',
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const MotionTag = motion[as] || motion.div;

  if (shouldReduceMotion) {
    const PlainTag = as;
    return (
      <PlainTag className={className} {...rest}>
        {children}
      </PlainTag>
    );
  }

  return (
    <MotionTag
      initial={{ opacity: 0, y: isMobile ? Math.min(12, Math.abs(y)) : y, x: isMobile ? 0 : x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: 'some', margin: isMobile ? '0px 0px -20px 0px' : margin }}
      transition={{
        duration: isMobile ? 0.25 : duration,
        delay: isMobile ? 0 : delay,
        ease: isMobile ? [0.22, 1, 0.36, 1] : [0.16, 1, 0.3, 1],
      }}
      className={className}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

export default Reveal;
