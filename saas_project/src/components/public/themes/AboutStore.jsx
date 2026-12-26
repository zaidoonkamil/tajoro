import Icon from '../../ui/Icon'
import SocialLinks from '../SocialLinks'
import { contactLinks } from '../../../utils/storefrontContact'

/** The store in its own words, with its rating, contacts and social links. */
export default function AboutStore({ profile, reviewsEnabled, reviewCount, avgRating, onAbout }) {
  const links = contactLinks(profile)
  const hasSocial = Object.values(profile.socialLinks || {}).some(Boolean)
  const rated = reviewsEnabled && reviewCount > 0
  if (!profile.description && !links.length && !hasSocial && !rated) return null

  return (
    <div className="v-about">
      {profile.description && (
        <button type="button" onClick={onAbout} dir="auto" className="v-about-text line-clamp-3">
          {profile.description}
        </button>
      )}
      <div className="v-about-links">
        {rated && (
          <span className="v-link">
            <Icon name="star" className="h-4 w-4" />
            <b>{avgRating.toFixed(1)}</b> ({reviewCount})
          </span>
        )}
        {links.map((link) => {
          const content = (
            <>
              <Icon name={link.icon} className="h-4 w-4 shrink-0" />
              <span dir={link.ltr ? 'ltr' : undefined}>{link.label}</span>
            </>
          )
          return link.href ? (
            <a key={link.key} href={link.href} target="_blank" rel="noopener noreferrer" className="v-link">
              {content}
            </a>
          ) : (
            <span key={link.key} className="v-link">
              {content}
            </span>
          )
        })}
        {hasSocial && <SocialLinks links={profile.socialLinks} />}
      </div>
    </div>
  )
}
