import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import Icon from './Icon'
import { useTheme } from '../../hooks/useTheme'
import { shopIsLive } from '../../utils/confetti'

/**
 * Header light/dark toggle. Shows the icon of the theme you'd switch *to*.
 * `tone="dark"` styles the trigger for dark surfaces (the login screens),
 * matching LanguageSwitcher. `tone="bare"` drops the border/background/shadow
 * chip entirely — just the icon, for the public storefront header.
 */
export default function ThemeToggle({ tone = 'light' }) {
  const { theme, toggleTheme } = useTheme()
  const { t } = useTranslation()
  const isDark = theme === 'dark'

  // On the living storefront the other theme opens out of the button itself.
  const toggle = (event) => {
    if (!document.startViewTransition || !shopIsLive()) {
      toggleTheme()
      return
    }
    const box = event.currentTarget.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    document
      .startViewTransition(() => flushSync(toggleTheme))
      .ready.then(() =>
        document.documentElement.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          { duration: 620, easing: 'cubic-bezier(.5, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      )
      .catch(() => {})
  }

  const wrapperClass =
    tone === 'bare'
      ? 'p-1.5 text-slate-500 transition-all hover:scale-110 hover:text-slate-900 active:scale-95 dark:text-slate-300 dark:hover:text-white'
      : `rounded-xl border p-2 shadow-sm backdrop-blur transition-all hover:-translate-y-0.5 hover:shadow-md ${
          tone === 'dark'
            ? 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
            : 'border-slate-200/70 bg-white/60 text-slate-500 hover:bg-white hover:text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
        }`

  return (
    <button
      type="button"
      onClick={toggle}
      className={wrapperClass}
      aria-label={t('theme.toggle')}
      title={isDark ? t('theme.light') : t('theme.dark')}
    >
      <Icon name={isDark ? 'sun' : 'moon'} className="h-5 w-5" />
    </button>
  )
}
