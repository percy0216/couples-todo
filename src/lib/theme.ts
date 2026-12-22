import { createContext, useContext } from 'react'
import { themeForEmail, type Theme } from '../config/people'

const LAST_THEME_KEY = 'last-theme'

export const ThemeContext = createContext<Theme>('lacre')
export const useTheme = () => useContext(ThemeContext)

/** Con ?girasoles en la dirección se puede ver el tema de Liz desde cualquier cuenta. */
export const previewSunflowers = new URLSearchParams(window.location.search).has('girasoles')

/** Tema de quien inició sesión; en el login, el de la última persona que entró en este celular. */
export function resolveTheme(email: string | undefined): Theme {
  if (previewSunflowers) return 'girasoles'
  if (email) return themeForEmail(email)
  return localStorage.getItem(LAST_THEME_KEY) === 'girasoles' ? 'girasoles' : 'lacre'
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'girasoles' ? '#fbeec2' : '#efe3cc')
  if (!previewSunflowers) localStorage.setItem(LAST_THEME_KEY, theme)
}
