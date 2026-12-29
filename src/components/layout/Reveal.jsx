import { motion } from 'framer-motion';
import { useMobileRevealConfig } from './ScrollMotion';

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
  const mobileConfig = useMobileRevealConfig();
  const MotionTag = motion[as] || motion.div;

  if (mobileConfig.shouldReduceMotion) {
    const PlainTag = as;
    return (
      <PlainTag className={className} {...rest}>
        {children}
      </PlainTag>
    );
  }

  return (
    <MotionTag
      initial={{
        opacity: 0,
        y: mobileConfig.isMobile ? mobileConfig.y : y,
        x: mobileConfig.isMobile ? 0 : x,
      }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={mobileConfig.isMobile ? mobileConfig.viewport : { once: true, amount: 'some', margin }}
      transition={{
        duration: mobileConfig.isMobile ? mobileConfig.duration : duration,
        delay: mobileConfig.isMobile ? mobileConfig.delay : delay,
        ease: mobileConfig.isMobile ? mobileConfig.ease : [0.16, 1, 0.3, 1],
      }}
      className={className}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

export default Reveal;
