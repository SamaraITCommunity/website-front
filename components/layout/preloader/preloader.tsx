import type { CSSProperties } from 'react'
import { pieces } from './preloader-pieces'
import styles from './preloader.module.css'

const holdDuration = 250
const fadeDuration = 260
const returnSpeed = 1.25
const returnGap = 160
const fallEasing = 'cubic-bezier(0.25, 0.25, 0.65, 1)'
const returnEasing = 'cubic-bezier(0.35, 0, 0.75, 0.75)'

const timings = pieces.map(({ start, end, arrivalOrder }) => ({
  delay: arrivalOrder * 10,
  duration: 600 + Math.hypot(end[0] - start[0], end[1] - start[1]) * 5,
}))
const assemblyDuration = Math.max(...timings.map(({ delay, duration }) => delay + duration))
const returnStart = assemblyDuration + holdDuration
const returnEnd = returnStart + assemblyDuration / returnSpeed
const cycleDuration = returnEnd + returnGap

function pieceTransform([x, y]: readonly [number, number]) {
  return `translate(${x}px, ${y}px)`
}

function sequenceFrames(property: 'transform' | 'opacity', start: string | number, end: string | number, delay: number, duration: number, initial = start) {
  const fallEnd = delay + duration
  // Mirror the stagger so the last piece to land is the first to lift away.
  const liftStart = returnStart + (assemblyDuration - fallEnd) / returnSpeed
  const liftEnd = returnStart + (assemblyDuration - delay) / returnSpeed
  const frame = (time: number, value: string | number, easing = 'linear') =>
    `${100 * time / cycleDuration}% {${property}: ${value}; animation-timing-function: ${easing};}`
  const movement = property === 'transform'

  return [
    frame(0, initial),
    frame(delay, initial, movement ? fallEasing : 'linear'),
    frame(fallEnd, end),
    frame(liftStart, end, movement ? returnEasing : 'linear'),
    frame(liftEnd, start),
    frame(cycleDuration, start),
  ]
}

const keyframes = pieces.map(({ start, end, initiallyVisible }, index) => {
  const { delay, duration } = timings[index]
  const motion = sequenceFrames('transform', pieceTransform(start), pieceTransform(end), delay, duration)
  const visibility = sequenceFrames('opacity', 0, 1, delay, 170, Number(initiallyVisible))

  return `@keyframes sitc-preloader-motion-${index} {${motion.join('')}}
`
    + `@keyframes sitc-preloader-visibility-${index} {${visibility.join('')}}`
}).join('\n')

export const preloaderBootstrap = `
(() => {
  if (document.readyState !== 'loading') return;

  const navigation = performance.getEntriesByType('navigation')[0];
  if (navigation?.type === 'back_forward') return;
  const fromThisSite = document.referrer && new URL(document.referrer).origin === location.origin;
  if (fromThisSite && navigation?.type !== 'reload') return;

  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const finish = () => {
    document.removeEventListener('animationiteration', onCycle);
    window.removeEventListener('pagehide', finish);
    clearTimeout(deadline);
    delete root.dataset.preloader;
  };
  const onCycle = (event) => {
    if (event.animationName !== 'sitc-preloader-motion-0' || !document.querySelector('.container')) return;
    root.dataset.preloader = 'leaving';
    document.removeEventListener('animationiteration', onCycle);
    clearTimeout(deadline);
    setTimeout(finish, ${fadeDuration});
  };

  root.dataset.preloader = 'active';
  const deadline = setTimeout(finish, motion.matches ? ${holdDuration} : 2200);
  if (!motion.matches) document.addEventListener('animationiteration', onCycle);
  window.addEventListener('pagehide', finish, { once: true });
})();
`

export function Preloader() {
  return (
    <div className={styles.overlay} role="status" aria-label="Загрузка сайта">
      <style>{keyframes}</style>
      <svg className={styles.logo} style={{ '--cycle-duration': `${cycleDuration}ms` } as CSSProperties} aria-hidden="true" viewBox="-210 -210 420 230">
        {pieces.map(({ shape, color, cells, start, end, initiallyVisible }, index) => (
          <g key={index} data-shape={shape} className={styles.piece} style={{
            '--piece-motion': `sitc-preloader-motion-${index}`,
            '--piece-visibility': `sitc-preloader-visibility-${index}`,
            '--start-transform': pieceTransform(start),
            '--start-opacity': Number(initiallyVisible),
            '--final-transform': pieceTransform(end),
          } as CSSProperties}>
            {cells.map(([x, y]) => (
              <rect key={`${x},${y}`} x={x} y={y} width="10.25" height="10.005" fill={color} />
            ))}
          </g>
        ))}
      </svg>
    </div>
  )
}
