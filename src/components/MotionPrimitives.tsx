import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

export const CINEMA_EASE = [0.16, 1, 0.3, 1] as const;

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Restrained scroll-triggered section reveal using compositor-only transform/opacity.
 */
export function Reveal({ children, className = '', delay = 0, y = 18 }: RevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.6, delay, ease: CINEMA_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  trigger?: 'mount' | 'view';
  staggerDelay?: number;
}

/**
 * Staggered entrance container for film cards, genre cards, and editorial grids.
 */
export function StaggerGroup({
  children,
  className = '',
  trigger = 'mount',
  staggerDelay = 0.085,
}: StaggerGroupProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: 0.04,
      },
    },
  };

  if (trigger === 'view') {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.12 }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
}

export function StaggerItem({ children, className = '' }: StaggerItemProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20, scale: 0.985 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.55, ease: CINEMA_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface PageTransitionProps {
  routeKey: string;
  children: React.ReactNode;
}

export function PageTransition({ routeKey, children }: PageTransitionProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: CINEMA_EASE }}
    >
      {children}
    </motion.div>
  );
}

interface BrandMarqueeProps {
  items: readonly string[];
}

/**
 * Restrained continuous studio marquee ribbon; pauses on hover and respects reduced motion.
 */
export function BrandMarquee({ items }: BrandMarqueeProps) {
  const repeated = [...items, ...items];

  return (
    <div
      aria-label="Aevyra Films studio ethos and genres"
      className="cinema-marquee overflow-hidden border-b border-white/[0.08] bg-[#101014] py-4 select-none"
    >
      <div className="cinema-marquee-track items-center">
        {repeated.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            aria-hidden={idx >= items.length}
            className="inline-flex items-center whitespace-nowrap"
          >
            <span className="px-6 font-serif text-sm tracking-[0.22em] text-[#A7A19A] uppercase sm:text-base">
              {item}
            </span>
            <span
              aria-hidden="true"
              className="text-xs text-[#B99A62]/70"
            >
              ·
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

interface HeroParallaxBackdropProps {
  children: React.ReactNode;
}

/**
 * Subtle vertical parallax backdrop on desktop; disabled on mobile and reduced-motion.
 */
export function HeroParallaxBackdrop({ children }: HeroParallaxBackdropProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [enableParallax, setEnableParallax] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setEnableParallax(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.02, 1.08]);

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden">
      {prefersReduced || !enableParallax ? (
        <div className="h-full w-full">{children}</div>
      ) : (
        <motion.div
          style={{ y, scale }}
          className="h-full w-full will-change-transform"
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}
