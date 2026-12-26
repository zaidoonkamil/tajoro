import { Choices, Crest, makeTrade, Window } from './TradeKit'
import './mobile.css'

/** Phones: a phone that unlocks. Products fill its screen; its dock picks one. */
function Phone({ onPick, logo, name, ...shown }) {
  return (
    <>
      <span aria-hidden="true" className="mb-signal">
        <i />
        <i />
        <i />
      </span>
      <div className="mb-phone">
        <Window {...shown} className="mb-screen" />
        <span aria-hidden="true" className="mb-lock">
          <Crest logo={logo} name={name} />
          <b className="tr-display">{name}</b>
          <i />
        </span>
        <span aria-hidden="true" className="mb-island" />
        <Choices {...shown} onPick={onPick} className="mb-dock" />
      </div>
    </>
  )
}

const art = {
  buds: {
    box: '0 0 170 190',
    wide: true,
    draw: (
      <>
        <g className="tr-sway" style={{ '--pivot': '150px 100px', '--swing': '-50deg' }}>
          <path d="M20 100V74q0-44 65-44t65 44v26Z" className="c-light" />
          <path d="M40 66q8-18 34-22" className="c-shine" strokeWidth="7" />
        </g>
        <g className="tr-move" style={{ '--travel': '46px' }}>
          <path d="M42 66a16 16 0 0 1 32 0v14q-2 6-10 6v34H52V86q-10-4-10-20ZM96 66a16 16 0 0 1 32 0q0 16-10 20v34h-12V86q-8 0-10-6Z" className="c-white" stroke="#c9c9cf" strokeWidth="2" />
          <path d="M46 62h8M116 62h8" className="c-line" strokeWidth="6" />
        </g>
        <path d="M20 100h130v34q0 46-65 46t-65-46Z" className="c-tone" />
        <circle cx="85" cy="146" r="5" className="c-white" />
      </>
    ),
  },
  charger: {
    box: '0 0 130 250',
    draw: (
      <>
        <path d="M65 90v54q0 30-26 34t-24 36q2 26 40 28" className="c-line" strokeWidth="8" style={{ stroke: 'var(--tone)' }} />
        <g className="tr-move" style={{ '--travel': '-28px' }}>
          <path d="M46 4h9v24h-9zM75 4h9v24h-9z" className="c-gold" />
          <path d="M24 26h82v54q0 14-14 14H38q-14 0-14-14Z" className="c-case" />
          <path d="m68 38-16 26h12l-4 20 18-28H66Z" className="c-tone" />
        </g>
        <path d="M52 230h40v24H52z" className="c-case" />
      </>
    ),
  },
  watch: {
    box: '0 0 130 240',
    draw: (
      <>
        <path d="M34 4h62l6 60H28ZM28 176h74l-6 60H34Z" className="c-tone" />
        <rect x="10" y="52" width="110" height="134" rx="34" className="c-case" />
        <path d="M120 98h6v34h-6z" className="c-gold" />
        <circle cx="65" cy="119" r="36" fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="10" />
        <g className="tr-sway" style={{ '--pivot': '65px 119px', '--swing': '300deg' }}>
          <path d="M65 83a36 36 0 0 1 0 72" fill="none" strokeWidth="10" strokeLinecap="round" stroke="var(--tone)" />
        </g>
        <path d="M65 104v18l12 8" className="c-shine" strokeWidth="6" style={{ strokeOpacity: 1 }} />
      </>
    ),
  },
}

export default makeTrade({
  Stage: Phone,
  Mark: () => <i aria-hidden="true" data-tr-mark="" className="mb-charge" />,
  art,
  stands: ['charger', 'buds'],
  props: ['buds', 'watch', 'charger'],
  runner: {
    box: '0 0 60 110',
    draw: (
      <>
        <path d="M24 0h12v18H24z" className="c-tone" />
        <path d="M12 16h36q6 0 6 6v42q0 10-10 10H16Q6 74 6 64V22q0-6 6-6Z" className="c-case" />
        <path d="M18 74h24v30H18z" fill="#c4c8d2" />
        <path d="M24 84h5v8h-5zM32 84h5v8h-5z" fill="#6d7480" />
        <path d="M33 26 20 48h9l-3 16 14-22h-9Z" className="c-tone" />
      </>
    ),
  },
  layouts: ['sides', 'rail'],
})
