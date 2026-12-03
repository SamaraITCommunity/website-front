export const themeStorageKey = 'sitc-theme'

export const themeBootstrap = `
try {
  const saved = localStorage.getItem(${JSON.stringify(themeStorageKey)});
  if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
} catch {}
`
