import { motion, useReducedMotion } from 'framer-motion';

/**
 * Scroll-triggered reveal wrapper with direction options and reduced-motion fallback.
 */
export function Reveal({
  children,
  delay = 0.14,
  duration = 1.05,
  y = 32,
  x = 0,
  margin = '0px 0px -120px 0px',
  className = '',
  as = 'div',
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();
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
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: 'some', margin }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

export default Reveal;
