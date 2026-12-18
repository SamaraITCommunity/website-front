import type { CSSProperties } from 'react'
import { pieces } from './preloader/preloader-pieces'
import styles from '../../styles/site.module.css'

export function HeaderLogo() {
  return (
    <span className={styles.logo} aria-hidden="true">
      <svg className={styles.logoPieces} width="92" height="25" viewBox="-180 -80 360 95">
        {pieces.map(({ color, cells, end, arrivalOrder }, index) => {
          const angle = index * Math.PI * (3 - Math.sqrt(5))
          const distance = 1.5 + index % 4 * .5

          return (
            <g key={index} transform={`translate(${end[0]} ${end[1]})`}>
              <g className={styles.logoPiece} style={{
                '--piece-x': `${Math.cos(angle) * distance}px`,
                '--piece-y': `${Math.sin(angle) * distance * .85}px`,
                '--piece-delay': `${arrivalOrder * 2}ms`,
              } as CSSProperties}>
                {cells.map(([x, y]) => (
                  <rect key={`${x},${y}`} x={x} y={y} width="10.25" height="10.005" fill={color} />
                ))}
              </g>
            </g>
          )
        })}
      </svg>
    </span>
  )
}
