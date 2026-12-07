// PR a: light / dark theme. The choice lives in localStorage ('light' | 'dark'). With no choice saved
// (or "system"), the panel opens in light (a new Creator or Estratega lands on the light theme); the operating
// system preference is not followed.
// THEME_SCRIPT runs in <head> before the first paint, so there is no flash of the light theme.

export const THEME_KEY = 'theme'
export type ThemeMode = 'system' | 'light' | 'dark'

export const THEME_SCRIPT = `(function(){try{var t=null;try{t=localStorage.getItem('${THEME_KEY}')}catch(e){}document.documentElement.setAttribute('data-theme',t==='dark'?'dark':'light')}catch(e){}})()`

export function readThemeMode(storage: Pick<Storage, 'getItem'> | null): ThemeMode {
  try {
    const v = storage?.getItem(THEME_KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch { return 'system' }
}

/** Saves the choice (system removes it and falls back to light) and applies it to <html> now. */
export function applyThemeMode(mode: ThemeMode, doc: Document, win: Window): void {
  try {
    if (mode === 'system') win.localStorage.removeItem(THEME_KEY)
    else win.localStorage.setItem(THEME_KEY, mode)
  } catch { /* storage blocked: the theme still applies for this visit */ }
  doc.documentElement.setAttribute('data-theme', mode === 'dark' ? 'dark' : 'light')
}
