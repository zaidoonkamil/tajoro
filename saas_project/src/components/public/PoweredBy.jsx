import { useTranslation } from 'react-i18next'

/**
 * Platform attribution shown on every storefront. Rendered from platform code
 * (PublicMenu), never from merchant-supplied data - restaurants control their
 * profile and menu, not this page's markup, so there is no setting that hides
 * it. That's what makes the branding permanent.
 *
 * Words only, no logo: the footer names the platform, and the only mark on the
 * page is the store's own.
 */
const PLATFORM_NAME = 'Tajoro'

export default function PoweredBy({ branding }) {
  const { t } = useTranslation()
  const poweredBy = branding?.poweredByText || t('public.poweredBy')
  const platformName = branding?.name || PLATFORM_NAME
  // Super Admin-chosen text colours (hex). Unset -> the original slate tones,
  // so a platform that hasn't touched these fields looks exactly as before.
  const poweredByColor = branding?.poweredByColor || undefined
  const nameColor = branding?.nameColor || undefined
  return (
    <footer className="mt-12 flex items-center justify-center gap-2 border-t border-slate-200 py-8 text-slate-400 dark:border-white/10">
      <span className="text-xs font-medium" style={{ color: poweredByColor }}>{poweredBy}</span>
      <span className="text-sm font-semibold text-slate-500 dark:text-slate-300" style={{ color: nameColor }}>
        {platformName}
      </span>
    </footer>
  )
}
