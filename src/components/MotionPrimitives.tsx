'use client'

import React, { useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'

interface SpotlightSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  variant?: 'light' | 'sand' | 'dark'
  spotlightColor?: string
}

/**
 * 21st.dev + Obsidian UI inspired pointer-tracking spotlight surface
 * tuned to BexPhone's Aurelia warm bronze / ivory / espresso palette.
 */
export const SpotlightSurface: React.FC<SpotlightSurfaceProps> = ({
  children,
  className = '',
  variant = 'light',
  spotlightColor,
  ...props
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [opacity, setOpacity] = useState(0)

  const resolvedSpot =
    spotlightColor ??
    (variant === 'dark'
      ? 'rgba(230, 201, 158, 0.14)'
      : variant === 'sand'
        ? 'rgba(142, 110, 70, 0.12)'
        : 'rgba(142, 110, 70, 0.09)')

  const topHighlight =
    variant === 'dark'
      ? 'via-[#E6C99E]/35'
      : 'via-white/90'

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden ${className}`}
      {...props}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent ${topHighlight} to-transparent`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px z-0 transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, ${resolvedSpot}, transparent 45%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}

/**
 * GetLayers 3D + Motion.dev gentle perspective tilt container
 * for hardware showcase stages (automatically flat when reduced-motion is enabled).
 */
export const SpatialTiltFrame: React.FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className = '' }) => {
  const prefersReduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const sx = useSpring(x, { stiffness: 160, damping: 24 })
  const sy = useSpring(y, { stiffness: 160, damping: 24 })

  const rotateX = useTransform(sy, [-0.5, 0.5], ['3.5deg', '-3.5deg'])
  const rotateY = useTransform(sx, [-0.5, 0.5], ['-3.5deg', '3.5deg'])

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    x.set((e.clientX - rect.left) / rect.width - 0.5)
    y.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  const handleLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <div style={{ perspective: '1300px' }} className={className}>
      <motion.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={prefersReduced ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
      >
        {children}
      </motion.div>
    </div>
  )
}

/**
 * Motion.dev subtle scroll reveal respecting prefers-reduced-motion.
 */
export const RevealBlock: React.FC<{
  children: React.ReactNode
  className?: string
  delay?: number
}> = ({ children, className = '', delay = 0 }) => {
  const prefersReduced = useReducedMotion()
  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
