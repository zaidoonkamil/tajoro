import { Choices, makeTrade, Window } from './TradeKit'
import './women.css'

/** Women's clothes: a fitting room. The curtains draw back from a tall mirror. */
function FittingRoom({ onPick, ...shown }) {
  return (
    <>
      <span aria-hidden="true" className="wm-rod" />
      <span aria-hidden="true" className="wm-curtain is-left" />
      <span aria-hidden="true" className="wm-curtain is-right" />
      <div className="wm-room">
        <Window {...shown} className="wm-mirror" />
        <span aria-hidden="true" className="wm-floor" />
        <Choices {...shown} onPick={onPick} className="wm-hangers" />
      </div>
    </>
  )
}

const HANGER = 'M100 30q0-16-12-16-10 0-10 9M100 30 34 64q-8 6 2 8h128q10-2 2-8Z'

const art = {
  dress: {
    box: '0 0 200 260',
    draw: (
      <g className="tr-sway" style={{ '--pivot': '92px 14px', '--swing': '30deg' }}>
        <path d={HANGER} className="c-line" strokeWidth="7" />
        <path d="M72 58q28 26 56 0l10 6-8 56q34 60 44 128-74 20-148 0 10-68 44-128l-8-56Z" className="c-tone" />
        <path d="M70 120h60l4 12H66Z" className="c-deep" />
        <path d="M82 140q-22 54-28 112M118 140q22 54 28 112M100 136v118" className="c-shine" strokeWidth="5" />
      </g>
    ),
  },
  heel: {
    box: '0 0 220 170',
    wide: true,
    draw: (
      <g className="tr-sway" style={{ '--pivot': '196px 160px', '--swing': '-26deg' }}>
        <path d="M22 22q30 20 52 58t104 54q26 4 24 26H128q-38-2-62-40L44 86l-8 74H24Q26 90 14 44q-2-18 8-22Z" className="c-tone" />
        <path d="M22 22q30 20 52 58t104 54q-52 14-96-26T22 22Z" className="c-light" />
        <path d="M128 160q-38-2-62-40l-10-16 6-6q26 48 72 50h66q2 6 0 12Z" className="c-case" />
      </g>
    ),
  },
  bag: {
    box: '0 0 190 210',
    wide: true,
    draw: (
      <>
        <path d="M54 92Q52 14 95 14t41 78" className="c-line tr-move" strokeWidth="9" style={{ '--travel': '34px', stroke: '#d9b27c' }} />
        <path d="M26 82h138l18 108q2 14-14 14H22q-16 0-14-14Z" className="c-tone" />
        <path d="M26 82h138l6 40q-74 40-150 0Z" className="c-light" />
        <path d="M84 126h22v28H84z" className="c-gold" />
        <path d="M34 160v28" className="c-shine" strokeWidth="7" />
      </>
    ),
  },
}

export default makeTrade({
  Stage: FittingRoom,
  Mark: () => <i aria-hidden="true" data-tr-mark="" className="wm-label" />,
  art,
  stands: ['bag', 'heel'],
  props: ['dress', 'bag', 'heel'],
  runner: {
    box: '0 0 40 120',
    draw: (
      <>
        <path d="M20 116 11 34q-1-30 9-30t9 30Z" fill="#c9ccd4" />
        <path d="M20 116 20 4q9 0 9 30Z" fill="#979ba6" />
        <path d="M20 14v20" stroke="var(--t-bg)" strokeWidth="6" strokeLinecap="round" />
      </>
    ),
  },
  layouts: ['rail', 'sides'],
})
