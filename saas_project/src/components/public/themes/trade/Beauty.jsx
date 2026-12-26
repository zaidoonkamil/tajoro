import { Choices, Crest, makeTrade, Window } from './TradeKit'
import './beauty.css'

/** Cosmetics: a compact opens, its mirror shows a product and its pans choose which. */

/** A stroke of product across the page: a full edge, then a dry, streaky tail. */
function Smear({ className = '', ...mark }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 600 120" preserveAspectRatio="none" className={`bt-smear ${className}`} {...mark}>
      <path d="M16 36C40 10 150 20 292 13S498 5 566 15l28 8-40 5 44 12-50 3 46 15-58 3 44 14-64 3 26 12c-110 14-250 4-374 14C96 114 34 108 14 92 0 78 0 54 16 36Z" fill="currentColor" />
      <path d="M40 34c130-14 290-8 470-14M26 62c170-10 330 2 520-10M44 90c150-8 280-2 440-12" fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="5" strokeLinecap="round" />
      <path d="M30 48c190-12 330-2 500-14M36 78c150-6 330 0 470-10" fill="none" stroke="#000" strokeOpacity=".09" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

function Compact({ onPick, logo, name, ...shown }) {
  return (
    <>
      <Smear className="bt-stroke" data-tr-mark="" />
      <div className="bt-compact">
        <div className="bt-lid">
          <span aria-hidden="true" className="bt-lid-top">
            <Crest logo={logo} name={name} />
          </span>
          <Window {...shown} />
        </div>
        <Choices {...shown} onPick={onPick} className="bt-base" />
      </div>
    </>
  )
}

const art = {
  lipstick: {
    box: '0 0 102 262',
    draw: (
    <>
      <g className="tr-move" style={{ '--travel': '82px' }}>
        <path d="M31 150V74C31 46 52 26 68 24q3 0 3 4v122Z" className="c-tone" />
        <path d="M31 74C31 46 52 26 68 24c-3 22-14 40-37 50Z" className="c-light" />
        <path d="M61 60v90" className="c-shine" strokeWidth="4" />
      </g>
      <path d="M26 118h50v52H26z" className="c-gold" />
      <path d="M36 118v52" className="c-shine" strokeWidth="6" />
      <path d="M18 164h66v88q0 6-6 6H24q-6 0-6-6z" className="c-case" />
      <path d="M31 172v78" className="c-shine" strokeWidth="5" />
      <path d="M18 164h66v8H18z" className="c-gold" />
    </>
    ),
  },
  polish: {
    box: '0 0 102 262',
    draw: (
    <>
      <g className="tr-move" style={{ '--travel': '58px' }}>
        <path d="M48 104h6v66h-6z" className="c-case" />
        <path d="M45 166h12l-1 28q-5 7-10 0z" className="c-tone" />
        <path d="M35 14q16-6 32 0l3 92H32z" className="c-case" />
        <path d="M43 24l-1 74" className="c-shine" strokeWidth="5" />
      </g>
      <path d="M34 144h34v24H34z" className="c-tone" />
      <path d="M22 162h58q14 0 14 16v64q0 16-16 16H24q-16 0-16-16v-64q0-16 14-16z" className="c-tone" />
      <path d="M8 178q0-16 14-16h58q14 0 14 16-42 18-86 0z" className="c-light" />
      <path d="M22 186v54" className="c-shine" strokeWidth="7" />
    </>
    ),
  },
  brush: {
    box: '0 0 102 262',
    draw: (
    <g className="tr-sway">
      <path d="M14 66C10 34 32 8 51 6c19 2 41 28 37 60-4 22-14 34-20 42H34C28 100 18 88 14 66Z" className="c-tone" />
      <path d="M14 66C10 34 32 8 51 6c19 2 41 28 37 60-24-12-50-12-74 0Z" className="c-light" />
      <path d="M34 104q2-44 8-72M51 104V28M68 104q-2-44-8-72" className="c-shine" strokeWidth="3" />
      <path d="M33 106h36l-4 46H37z" className="c-gold" />
      <path d="M43 108l1 42" className="c-shine" strokeWidth="5" />
      <path d="M37 150h28l3 92q-1 16-17 16t-17-16z" className="c-case" />
      <path d="M45 160v80" className="c-shine" strokeWidth="4" />
    </g>
    ),
  },
  mascara: {
    box: '0 0 102 262',
    draw: (
    <>
      <g className="tr-move" style={{ '--travel': '76px' }}>
        <path d="M48 96h5v36h-5z" className="c-gold" />
        <path d="M42 124h17l3 44-11 20-12-20z" className="c-case" />
        <path d="M36 130h30M35 140h32M35 150h32M36 160h30M39 170h24" className="c-line" strokeWidth="3" />
        <path d="M34 8q16-6 33 0v92H34z" className="c-tone" />
        <path d="M43 16v78" className="c-shine" strokeWidth="5" />
      </g>
      <path d="M38 142h25v18H38z" className="c-gold" />
      <path d="M31 156h39v96q0 6-6 6H37q-6 0-6-6z" className="c-tone" />
      <path d="M31 156h39v8H31z" className="c-gold" />
      <path d="M41 172v76" className="c-shine" strokeWidth="5" />
    </>
    ),
  },
  dropper: {
    box: '0 0 102 262',
    draw: (
    <>
      <g className="tr-move" style={{ '--travel': '52px' }}>
        <path d="M46 92h10v72l-5 12-5-12z" className="c-glass" />
        <path d="M48 124h6v38l-3 8-3-8z" className="c-tone" />
        <path d="M38 10q13-10 26 0v50H38z" className="c-case" />
        <path d="M31 56h40v38H31z" className="c-gold" />
        <path d="M41 60v30" className="c-shine" strokeWidth="5" />
      </g>
      <circle cx="51" cy="184" r="5" className="c-tone bt-drop" />
      <path d="M34 126h34v20q24 8 24 30v66q0 16-16 16H26q-16 0-16-16v-66q0-22 24-30z" className="c-glass" />
      <path d="M10 192q41 14 82 0v50q0 16-16 16H26q-16 0-16-16z" className="c-tone" />
      <path d="M23 172v68" className="c-shine" strokeWidth="6" />
    </>
    ),
  },
}

export default makeTrade({
  Stage: Compact,
  Mark: () => <Smear data-tr-mark="" />,
  Bought: () => <Smear className="tr-bought" />,
  art,
  stands: ['lipstick', 'polish'],
  props: ['lipstick', 'polish', 'brush', 'mascara', 'dropper'],
  runner: art.lipstick,
  layouts: ['sides'],
})
