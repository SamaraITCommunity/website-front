import styles from '../../styles/site.module.css'

export function Arrow({ external = false }: { external?: boolean }) {
  return (
    <svg aria-hidden="true" className={external ? `${styles.arrow} ${styles.externalArrow}` : styles.arrow} width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d={external ? 'M3 9 9 3M5 3h4v4' : 'M1.5 6h8m-3-3 3 3-3 3'} />
    </svg>
  )
}
