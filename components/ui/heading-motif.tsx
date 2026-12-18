'use client'

import { useEffect, useState } from 'react'
import styles from '../../styles/site.module.css'

// The brandbook's zero-degree forms. Digits are the palette indices.
const shapes = [
  ['1324'],        // I
  ['31', '42'],    // O
  ['241', '.3.'],  // T
  ['.42', '31.'],  // S
  ['21.', '.43'],  // Z
  ['3..', '412'],  // J
  ['..1', '432'],  // L
]

const variants = shapes.flatMap(rows => {
  const pixels = rows.flatMap((row, y) => Array.from(row).flatMap((color, x) =>
    color === '.' ? [] : [{ x, y, color }],
  ))
  return [0, 90, 180, 270].map(angle => ({
    angle,
    pixels,
    width: rows[0].length,
    height: rows.length,
  }))
})

const minute = 60_000
const frameDuration = 110
const animatedFrames = 5

function pickVariant(excluded: Set<number>) {
  const available = variants.map((_, index) => index).filter(index => !excluded.has(index))
  return available[Math.floor(Math.random() * available.length)]
}

export function HeadingMotif() {
  const [index, setIndex] = useState(8)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let current = pickVariant(new Set())
    let frameTimer: number | undefined
    setIndex(current)

    const minuteTimer = window.setInterval(() => {
      const shown = new Set([current])
      let remaining = reducedMotion.matches ? 1 : animatedFrames

      function showNext() {
        current = pickVariant(shown)
        shown.add(current)
        setIndex(current)
        remaining -= 1
        if (remaining > 0 && !reducedMotion.matches) {
          frameTimer = window.setTimeout(showNext, frameDuration)
        }
      }

      showNext()
    }, minute)

    return () => {
      window.clearInterval(minuteTimer)
      window.clearTimeout(frameTimer)
    }
  }, [])

  const { angle, pixels, width, height } = variants[index]

  return (
    <span className={styles.headingMotif} aria-hidden="true">
      <svg viewBox="-16 -16 32 32" width="24" height="24">
        <g transform={`rotate(${angle}) translate(${-width * 4 + 0.5} ${-height * 4 + 0.5})`}>
          {pixels.map(({ x, y, color }) => (
            <rect key={`${x}-${y}`} x={x * 8} y={y * 8} width="7" height="7" fill={`var(--motif-${color})`} />
          ))}
        </g>
      </svg>
    </span>
  )
}
