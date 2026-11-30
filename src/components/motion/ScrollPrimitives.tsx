import React, { useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';

const ARCH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  tiltMaxAngle?: number;
  scaleHover?: number;
}

/**
 * Subtle 3D perspective interactive card with spring physics on hover.
 */
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  tiltMaxAngle = 4,
  scaleHover = 1.015,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 24 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 24 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], [`${tiltMaxAngle}deg`, `-${tiltMaxAngle}deg`]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], [`-${tiltMaxAngle}deg`, `${tiltMaxAngle}deg`]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    x.set(mouseX / rect.width - 0.5);
    y.set(mouseY / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: 1000 }} className="h-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        whileHover={{ scale: scaleHover }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        className={`will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
};

/**
 * Hairline scroll-progress indicator directly beneath the glass header.
 */
export const ScrollProgressRule: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="h-[2px] w-full bg-[#DF551E] origin-left"
      style={{ scaleX }}
    />
  );
};

interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Smooth GPU-composited scroll reveal for major sections and containers.
 */
export const RevealSection: React.FC<RevealSectionProps> = ({
  children,
  className = '',
  delay = 0,
  yOffset = 18,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.48, delay, ease: ARCH_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Apple-style scale-settle depth reveal (subtle zoom settle + rise).
 */
export const DepthReveal: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, y: 14 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.54, delay, ease: ARCH_EASE }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
};

/**
 * Lateral directional drift reveal for Rule-of-Thirds & symmetrical split sections.
 */
export const HorizontalDrift: React.FC<{
  children: React.ReactNode;
  direction?: 'left' | 'right';
  className?: string;
  delay?: number;
}> = ({ children, direction = 'left', className = '', delay = 0 }) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const offset = direction === 'left' ? -20 : 20;

  return (
    <motion.div
      initial={{ opacity: 0, x: offset }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, delay, ease: ARCH_EASE }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
};

/**
 * Scroll-scrubbed media depth frame for editorial photography.
 */
export const ParallaxMediaFrame: React.FC<{
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}> = ({ src, alt, className = '', imgClassName = '' }) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <div ref={frameRef} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        style={shouldReduceMotion ? undefined : { y, scale: 1.08 }}
        className={`w-full h-full object-cover will-change-transform ${imgClassName}`}
      />
    </div>
  );
};

interface StaggerGridProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}

export const StaggerGrid: React.FC<StaggerGridProps> = ({
  children,
  className = '',
  staggerDelay = 0.05,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.06 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14, scale: 0.985 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.42, ease: ARCH_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export interface AtmosphericSubHeroMetric {
  label: string;
  value: string;
  hint?: string;
  accent?: 'orange' | 'emerald' | 'white';
}

interface AtmosphericSubHeroProps {
  kicker: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  metrics?: AtmosphericSubHeroMetric[];
  actions?: React.ReactNode;
  rightSlot?: React.ReactNode;
  compact?: boolean;
}

/**
 * Shared atmospheric basalt header with scroll parallax depth & symmetric layout.
 */
export const AtmosphericSubHero: React.FC<AtmosphericSubHeroProps> = ({
  kicker,
  title,
  subtitle,
  imageSrc,
  imageAlt,
  metrics,
  actions,
  rightSlot,
  compact = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.07]);

  return (
    <section
      ref={containerRef}
      className="relative surface-basalt-gradient text-white overflow-hidden border-b border-white/10"
    >
      {/* Parallax Photo Layer */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={shouldReduceMotion ? undefined : { y: bgY, scale: bgScale }}
      >
        <img
          src={imageSrc}
          alt={imageAlt}
          className="w-full h-full object-cover object-center opacity-32"
        />
      </motion.div>

      {/* Directional Architectural Scrim */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#16191E] via-[#16191E]/88 to-[#16191E]/55 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#16191E] via-transparent to-[#16191E]/40 pointer-events-none" />

      {/* Content */}
      <div
        className={`relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${
          compact ? 'py-5 sm:py-7' : 'py-7 sm:py-9 lg:py-11'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-8">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: ARCH_EASE }}
            className="max-w-2xl space-y-2.5"
          >
            <span className="inline-block text-xs font-semibold text-[#DF551E]">
              {kicker}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-tight leading-[1.1] text-white">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed max-w-xl">
              {subtitle}
            </p>
            {actions && <div className="pt-1.5 flex flex-wrap items-center gap-2.5">{actions}</div>}
          </motion.div>

          {/* Right: Custom glass slot or Frosted KPI Strip */}
          {rightSlot ? (
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: ARCH_EASE }}
              className="lg:max-w-sm w-full lg:w-auto shrink-0"
            >
              {rightSlot}
            </motion.div>
          ) : (
            metrics &&
            metrics.length > 0 && (
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.06, ease: ARCH_EASE }}
                className={`grid gap-2.5 shrink-0 w-full lg:w-auto ${
                  metrics.length <= 2
                    ? 'grid-cols-2 sm:min-w-[300px]'
                    : 'grid-cols-2 sm:grid-cols-3 lg:min-w-[400px]'
                }`}
              >
                {metrics.map((m) => {
                  const valColor =
                    m.accent === 'orange'
                      ? 'text-[#DF551E]'
                      : m.accent === 'emerald'
                      ? 'text-[#4ADE80]'
                      : 'text-white';
                  return (
                    <div
                      key={m.label}
                      className="glass-panel-dark rounded-xl px-3.5 py-2.5 space-y-0.5"
                    >
                      <span className="text-[11px] text-gray-300 block">{m.label}</span>
                      <span className={`font-display text-base sm:text-lg font-bold block tabular-nums ${valColor}`}>
                        {m.value}
                      </span>
                      {m.hint && (
                        <span className="text-[11px] text-gray-400 block truncate">
                          {m.hint}
                        </span>
                      )}
                    </div>
                  );
                })}
              </motion.div>
            )
          )}
        </div>
      </div>
    </section>
  );
};
