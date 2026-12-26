import { Choices, makeTrade, Window } from './TradeKit'
import './men.css'

/** Men's clothes: the first screen is a zipped jacket. It opens on the products. */
function Jacket({ onPick, ...shown }) {
  return (
    <>
      <div className="mn-chest">
        <Window {...shown} className="mn-window" />
      </div>
      <span aria-hidden="true" className="mn-front is-left" />
      <span aria-hidden="true" className="mn-front is-right" />
      <span aria-hidden="true" className="mn-teeth" />
      <span aria-hidden="true" className="mn-pull" />
      <Choices {...shown} onPick={onPick} className="mn-buttons" />
    </>
  )
}

const art = {
  tie: {
    box: '0 0 100 250',
    draw: (
      <g className="tr-sway" style={{ '--pivot': '50px 10px', '--swing': '34deg' }}>
        <path d="M32 8h36l-8 34H40Z" className="c-deep" />
        <path d="M40 42h20l22 156-32 44-32-44Z" className="c-tone" />
        <path d="m34 84 36 20M28 122l48 27M23 160l56 31" className="c-shine" strokeWidth="9" />
      </g>
    ),
  },
  watch: {
    box: '0 0 130 260',
    draw: (
      <>
        <path d="M38 4h54l6 74H32ZM32 182h66l-6 74H38Z" className="c-deep" />
        <path d="M48 24h34M48 40h34M48 222h34M48 238h34" className="c-shine" strokeWidth="4" />
        <circle cx="65" cy="130" r="62" className="c-gold" />
        <circle cx="65" cy="130" r="50" className="c-case" />
        <path d="M65 88v8M65 164v8M23 130h8M99 130h8" className="c-shine" strokeWidth="5" />
        <path d="M65 130V98" className="tr-sway" strokeWidth="6" stroke="#fff" strokeLinecap="round" style={{ '--pivot': '65px 130px', '--swing': '330deg' }} />
        <path d="M65 130h22" className="c-line" strokeWidth="6" style={{ stroke: 'var(--tone)' }} />
        <circle cx="65" cy="130" r="5" className="c-white" />
      </>
    ),
  },
  shirt: {
    box: '0 0 190 220',
    wide: true,
    draw: (
      <>
        <path d="M24 40h142v172H24z" className="c-tone" />
        <path d="M24 40h142v24H24z" className="c-deep" />
        <g className="tr-move" style={{ '--travel': '26px' }}>
          <path d="m95 66-44-8 14-48h60l14 48Z" className="c-light" />
          <path d="M65 10h60l-30 56Z" className="c-pale" />
          <path d="m65 10 30 56-28 20L46 38ZM125 10 95 66l28 20 21-48Z" className="c-light" />
        </g>
        <path d="M95 86v126M122 116h30v32h-30z" className="c-shine" strokeWidth="4" />
        <circle cx="95" cy="112" r="4" className="c-white" />
        <circle cx="95" cy="146" r="4" className="c-white" />
        <circle cx="95" cy="180" r="4" className="c-white" />
      </>
    ),
  },
}

export default makeTrade({
  Stage: Jacket,
  Mark: () => <i aria-hidden="true" data-tr-mark="" className="mn-tape" />,
  art,
  stands: ['tie', 'watch'],
  props: ['shirt', 'watch', 'tie'],
  runner: {
    box: '0 0 60 120',
    draw: (
      <>
        <path d="M10 4h40l-6 34H16Z" fill="#a87c46" />
        <path d="M18 32h24l8 66q-2 18-20 18t-20-18Z" fill="#e3c08a" />
        <circle cx="30" cy="96" r="9" fill="var(--t-bg)" />
        <path d="M22 44v34" className="c-shine" strokeWidth="4" />
      </>
    ),
  },
  layouts: ['sides', 'sides', 'rail'],
})
