import styles from '../../styles/site.module.css'

export function ThemeSwitchArt() {
  return (
    <svg aria-hidden="true" width="80" height="35.2" viewBox="0 0 80 35.2">
      <path className={styles.themeOutline} d="M3.2 0h73.6v3.2H80V32h-3.2v3.2H3.2V32H0V3.2h3.2z" />
      <path className={styles.themeTrack} d="M3.2 1.6h73.6v1.6h1.6V32h-1.6v1.6H3.2V32H1.6V3.2h1.6z" />
      <path className={styles.themeThumb} d="M5.6 4h28.8v2.4h2.4v22.4h-2.4v2.4H5.6v-2.4H3.2V6.4h2.4z" />
      <path className={styles.themeSun} stroke="black" strokeWidth=".8" d="M19.2 12H20.8V13.6H19.2V12ZM16 13.6H17.6V15.2H16V13.6ZM22.4 13.6H24V15.2H22.4V13.6ZM17.6 15.2H22.4V20H17.6V15.2ZM14.4 16.8H16V18.4H14.4V16.8ZM24 16.8H25.6V18.4H24V16.8ZM16 20H17.6V21.6H16V20ZM22.4 20H24V21.6H22.4V20ZM19.2 21.6H20.8V23.2H19.2V21.6Z" />
      <path className={styles.themeMoon} stroke="black" strokeWidth=".8" d="M57.6 12H62.4V13.6H59.2V15.2H57.6V20H59.2V21.6H62.4V20H64V18.4H65.6V21.6H64V23.2H57.6V21.6H56V20H54.4V15.2H56V13.6H57.6V12Z" />
    </svg>
  )
}
