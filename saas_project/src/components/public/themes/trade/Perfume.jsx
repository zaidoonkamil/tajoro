import { Choices, makeTrade, Window } from './TradeKit'
import './perfume.css'

/** Perfume: a bottle with the product behind its glass. Each change is sprayed. */
function Bottle({ onPick, onStep, ...shown }) {
  return (
    <div className="pf-scene">
      <div className="pf-bottle">
        <span aria-hidden="true" className="pf-mist">
          {[0, 1, 2, 3, 4, 5].map((puff) => (
            <i key={puff} style={{ '--n': puff }} />
          ))}
        </span>
        {/* Pressing the atomiser is one more way to the next product. */}
        <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => onStep(1)} className="pf-pump" />
        <span aria-hidden="true" className="pf-cap" />
        <span aria-hidden="true" className="pf-collar" />
        <Window {...shown} onStep={onStep} className="pf-glass" />
      </div>
      {/* Tester strips, the way a counter hands them out. */}
      <Choices {...shown} onPick={onPick} className="pf-strips" />
    </div>
  )
}

const art = {
  flacon: {
    box: '0 0 120 220',
    draw: (
      <>
        <g className="tr-move" style={{ '--travel': '44px' }}>
          <path d="M60 4 86 30 60 58 34 30Z" className="c-pale" />
          <path d="M60 4 86 30H34Z" className="c-white" fillOpacity=".7" />
          <path d="M54 54h12v34H54z" className="c-glass" />
        </g>
        <path d="M44 84h32v16H44z" className="c-gold" />
        <circle cx="60" cy="158" r="58" className="c-glass" />
        <path d="M4 158a56 56 0 0 0 112 0q-56 18-112 0Z" className="c-tone" />
        <path d="M22 140q8-26 28-32" className="c-shine" strokeWidth="7" />
      </>
    ),
  },
  atomiser: {
    box: '0 0 170 210',
    wide: true,
    draw: (
      <>
        <path d="M70 50q-34 2-38 34" className="c-line" strokeWidth="7" />
        <ellipse cx="32" cy="108" rx="28" ry="32" className="c-deep tr-grow" style={{ '--pivot': '32px 84px' }} />
        <path d="M18 98q4-14 14-16" className="c-shine" strokeWidth="5" />
        <path d="M66 36h50v26H66z" className="c-gold" />
        <path d="M112 42h18v14h-18z" className="c-gold" />
        <path d="M78 62h28v22H78z" className="c-gold" />
        <path d="M66 82h52l34 60-22 62H54l-22-62Z" className="c-glass" />
        <path d="M37 154h110l-17 50H54Z" className="c-tone" />
        <path d="M74 96 54 140M92 82v122" className="c-shine" strokeWidth="5" />
      </>
    ),
  },
  bloom: {
    box: '0 0 160 210',
    draw: (
      <>
        <path d="M80 92q-6 60 4 116M82 160q30-6 40-34-34 0-40 34Z" className="c-line" strokeWidth="6" style={{ stroke: '#4f7a55', fill: '#6d9a70' }} />
        <g className="tr-grow" style={{ '--pivot': '80px 76px' }}>
          {[0, 60, 120, 180, 240, 300].map((turn) => (
            <path key={turn} d="M80 76C56 58 58 22 80 8c22 14 24 50 0 68Z" className={turn % 120 ? 'c-light' : 'c-tone'} transform={`rotate(${turn} 80 76)`} />
          ))}
          <circle cx="80" cy="76" r="13" className="c-gold" />
        </g>
      </>
    ),
  },
}

export default makeTrade({
  Stage: Bottle,
  Mark: () => <i aria-hidden="true" data-tr-mark="" className="pf-cloud" />,
  art,
  stands: ['bloom', 'atomiser'],
  props: ['atomiser', 'flacon', 'bloom'],
  runner: {
    box: '0 0 60 84',
    draw: (
      <>
        <path d="M30 4C44 28 54 42 54 56a24 24 0 0 1-48 0C6 42 16 28 30 4Z" className="c-tone" />
        <path d="M17 56q1 10 10 13" className="c-shine" strokeWidth="6" />
      </>
    ),
  },
  layouts: ['sides', 'rail'],
})
