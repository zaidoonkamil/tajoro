import { Choices, makeTrade, Window } from './TradeKit'
import './gifts.css'

/** Gifts and flowers: the wrapping comes off and the gift rises among flowers. */
function GiftBox({ onPick, ...shown }) {
  return (
    <>
      <span aria-hidden="true" className="gf-petals">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((petal) => (
          <i key={petal} style={{ '--n': petal }} />
        ))}
      </span>
      <div className="gf-scene">
        <span aria-hidden="true" className="gf-bouquet">
          {[-68, -45, 45, 68].map((turn, index) => (
            <svg key={turn} viewBox="0 0 100 100" style={{ '--turn': `${turn}deg`, '--n': index }}>
              <Rose />
            </svg>
          ))}
        </span>
        <Window {...shown} className="gf-card" />
        <div className="gf-box">
          <Choices {...shown} onPick={onPick} />
        </div>
        <span aria-hidden="true" className="gf-lid">
          <svg viewBox="0 0 160 80">
            <Bow />
          </svg>
        </span>
      </div>
    </>
  )
}

function Bow() {
  return (
    <>
      <path d="M80 56Q20 92 10 48T80 50Q140-6 150 44T80 56Z" className="c-pale" />
      <path d="M80 54Q26 78 26 50t54 2Q134 24 134 48T80 54Z" className="c-white" fillOpacity=".55" />
      <path d="M72 54 50 80M88 54l22 26" className="c-shine" strokeWidth="10" style={{ strokeOpacity: 1, stroke: 'color-mix(in srgb, var(--tone) 24%, white)' }} />
      <circle cx="80" cy="52" r="13" className="c-white" />
    </>
  )
}

function Rose() {
  return (
    <>
      <circle cx="50" cy="50" r="44" className="c-tone" />
      <path d="M8 40q20-34 52-30 34 6 34 42-20 40-54 40-34-8-32-52Z" className="c-light" />
      <path d="M22 44q14-26 38-22 24 6 22 32-14 28-38 26-24-8-22-36Z" className="c-tone" />
      <path d="M36 48q8-14 20-12 12 4 10 18-8 14-20 12-12-4-10-18Z" className="c-deep" />
      <path d="M20 40q16-24 38-20M78 58Q64 80 44 78" className="c-shine" strokeWidth="4" />
    </>
  )
}

const art = {
  rose: {
    box: '0 0 110 250',
    draw: (
      <>
        <path d="M55 80q-8 80 4 166" className="c-line" strokeWidth="7" style={{ stroke: '#4f7a55' }} />
        <path d="M56 170Q20 168 12 130q38 4 44 40ZM58 200q34-4 42-40-36 6-42 40Z" fill="#6d9a70" />
        <g className="tr-grow" style={{ '--pivot': '55px 62px' }}>
          <g transform="translate(-1 4) scale(1.12)">
            <Rose />
          </g>
        </g>
      </>
    ),
  },
  present: {
    box: '0 -50 170 230',
    wide: true,
    draw: (
      <>
        <path d="M18 72h134v104H18z" className="c-tone" />
        <path d="M72 72h26v104H72z" className="c-pale" />
        <g className="tr-move" style={{ '--travel': '-30px' }}>
          <g className="tr-sway" style={{ '--pivot': '160px 70px', '--swing': '22deg' }}>
            <path d="M8 44h154v30H8z" className="c-deep" />
            <path d="M72 44h26v30H72z" className="c-pale" />
            <g transform="translate(5 -32)">
              <Bow />
            </g>
          </g>
        </g>
      </>
    ),
  },
  balloon: {
    box: '0 0 130 260',
    draw: (
      <g className="tr-move" style={{ '--travel': '90px' }}>
        <path d="M65 142q-22 40 0 66t-8 50" fill="none" stroke="var(--t-muted)" strokeWidth="3" />
        <path d="M65 128 54 146h22Z" className="c-deep" />
        <path d="M65 132Q8 100 10 58a55 54 0 0 1 110 0q2 42-55 74Z" className="c-tone" />
        <path d="M28 56q4-26 28-32" className="c-shine" strokeWidth="9" />
      </g>
    ),
  },
}

export default makeTrade({
  Stage: GiftBox,
  Mark: () => <i aria-hidden="true" data-tr-mark="" className="gf-ribbon" />,
  art,
  stands: ['balloon', 'rose'],
  props: ['rose', 'present', 'balloon'],
  runner: art.present,
  layouts: ['sides', 'rail'],
})
