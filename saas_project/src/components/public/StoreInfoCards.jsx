import Icon from '../ui/Icon'
import StarRating from '../reviews/StarRating'
import { useVerticalT } from '../../hooks/useVerticalT'
import { ratingShares, storeNow, weekOf } from '../../utils/storeHours'

/** One letter for a day, past Arabic's "ال", which every name there starts with. */
const dayInitial = (name) => name.replace(/^ال/, '').charAt(0).toUpperCase()

function Head({ icon, title, children }) {
  return (
    <span className="store-info-head">
      <Icon name={icon} className="h-[1.15rem] w-[1.15rem] shrink-0" />
      <span className="store-info-title">{title}</span>
      {children}
      <Icon name="chevronDown" className="store-info-go h-4 w-4 shrink-0 -rotate-90 rtl:rotate-90" />
    </span>
  )
}

function HoursCard({ workingHours, isOpen, onOpen }) {
  const { t } = useVerticalT()
  const now = storeNow()
  const week = weekOf(workingHours, now.day)
  const today = week.find((day) => day.today)
  return (
    <button type="button" onClick={onOpen} className="store-info luxury-glass">
      <Head icon="clock" title={t('public.openingHours')}>
        <span className={`store-info-status ${isOpen ? 'is-open' : ''}`}>{isOpen ? t('public.openNow') : t('public.closed')}</span>
      </Head>
      <span className="store-info-body">
        <span>
          <span className="store-info-figure">
            {today.closed ? t('public.closed') : <bdi dir="ltr">{today.open} – {today.close}</bdi>}
          </span>
          <span className="store-info-note">{t('public.today')} · {t(`days.${today.day}`)}</span>
        </span>
        {/* The week at a glance: each column is a day, filled where it is open. */}
        <span aria-hidden="true" className="store-week">
          {week.map((day) => (
            <span key={day.day} className={`store-day ${day.today ? 'is-today' : ''}`}>
              <span className="store-day-bar">
                {day.spans.map(([from, to]) => (
                  <i key={from} style={{ top: `${from * 100}%`, height: `${(to - from) * 100}%` }} />
                ))}
                {day.today && <b style={{ top: `${now.at * 100}%` }} />}
              </span>
              {dayInitial(t(`days.${day.day}`))}
            </span>
          ))}
        </span>
      </span>
    </button>
  )
}

function ReviewsCard({ reviews, avgRating, onOpen }) {
  const { t } = useVerticalT()
  const quote = reviews.find((review) => review.comment?.trim())
  return (
    <button type="button" onClick={onOpen} className="store-info luxury-glass">
      <Head icon="star" title={t('public.customerReviews')} />
      {reviews.length ? (
        <span className="store-info-body">
          <span className="shrink-0">
            <span className="store-info-figure">{avgRating.toFixed(1)}</span>
            <StarRating value={avgRating} size="sm" />
            <span className="store-info-note">{t('public.reviewCount', { count: reviews.length })}</span>
          </span>
          <span aria-hidden="true" className="store-shares">
            {ratingShares(reviews).map((row) => (
              <span key={row.stars}>
                {row.stars}
                <span className="store-share-bar">
                  <i style={{ width: `${row.share * 100}%` }} />
                </span>
              </span>
            ))}
          </span>
        </span>
      ) : (
        <span className="store-info-body">
          <span>
            <span className="store-info-figure is-words">{t('public.noReviewsYet')}</span>
            <span className="store-info-note">{t('public.beTheFirst')}</span>
          </span>
        </span>
      )}
      {quote && (
        <span className="store-quote">
          <span dir="auto" className="line-clamp-1">{quote.comment}</span>
          <span className="shrink-0">{quote.customerName}</span>
        </span>
      )}
    </button>
  )
}

/**
 * The storefront's closing section: when the store is open and what customers
 * say. Each card answers its question by itself and opens the full panel.
 */
export default function StoreInfoCards({ workingHours, isOpen, reviewsEnabled, reviews, avgRating, onOpen }) {
  const hasHours = workingHours?.length > 0
  if (!hasHours && !reviewsEnabled) return null
  return (
    <section className={`mt-14 grid gap-4 ${hasHours && reviewsEnabled ? 'md:grid-cols-2' : ''}`}>
      {hasHours && <HoursCard workingHours={workingHours} isOpen={isOpen} onOpen={() => onOpen('hours')} />}
      {reviewsEnabled && <ReviewsCard reviews={reviews} avgRating={avgRating} onOpen={() => onOpen('reviews')} />}
    </section>
  )
}
