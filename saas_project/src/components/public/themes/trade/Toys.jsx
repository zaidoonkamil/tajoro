import { Choices, makeTrade, Window } from './TradeKit'
import './toys.css'

/** Toys: a claw machine. The claw goes up for another ball at every change. */
function ClawMachine({ onPick, onStep, ...shown }) {
  return (
    <div className="ty-machine">
      <span aria-hidden="true" className="ty-sign">
        {[0, 1, 2, 3, 4, 5, 6].map((bulb) => (
          <i key={bulb} style={{ '--n': bulb }} />
        ))}
      </span>
      <div className="ty-case">
        <div className="ty-claw">
          <svg aria-hidden="true" viewBox="0 0 120 200" className="ty-grip">
            <path d="M56-200h8V142h-8z" fill="#8a8f99" />
            <path d="M40 130h40v22H40z" fill="#f2b705" />
            <path d="M46 150Q8 160 6 198M74 150q38 10 40 48" fill="none" stroke="#5d626c" strokeWidth="9" strokeLinecap="round" />
          </svg>
          <Window {...shown} onStep={onStep} className="ty-ball" />
        </div>
      </div>
      <div className="ty-panel">
        <Choices {...shown} onPick={onPick} />
        <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => onStep(1)} className="ty-stick" />
      </div>
    </div>
  )
}

const art = {
  rocket: {
    box: '0 0 140 250',
    draw: (
      <g className="tr-move" style={{ '--travel': '70px' }}>
        <path d="M48 186h44l-8 30-14 32-14-32Z" fill="#ffb300" />
        <path d="M38 130 8 178v30l36-22ZM102 130l30 48v30l-36-22Z" className="c-deep" />
        <path d="M70 4q46 46 34 182H36Q24 50 70 4Z" className="c-white" stroke="#dfe3ea" strokeWidth="2" />
        <path d="M70 4q28 28 34 62H36Q42 32 70 4Z" className="c-tone" />
        <circle cx="70" cy="106" r="21" fill="#38b6ff" stroke="#22303f" strokeWidth="7" />
        <path d="M36 164h68v22H36z" className="c-tone" />
      </g>
    ),
  },
  blocks: {
    box: '0 0 170 210',
    wide: true,
    draw: (
      <>
        <path d="M6 128h76v78H6z" fill="#38b6ff" />
        <path d="M88 128h76v78H88z" fill="#ffb300" />
        <circle cx="44" cy="167" r="20" className="c-white" />
        <path d="m126 146 22 40h-44Z" className="c-white" />
        <g className="tr-move" style={{ '--travel': '-56px' }}>
          <g className="tr-sway" style={{ '--pivot': '85px 88px', '--swing': '-60deg' }}>
            <path d="M47 50h76v76H47z" className="c-tone" />
            <path d="M66 69h38v38H66z" className="c-white" />
          </g>
        </g>
      </>
    ),
  },
  duck: {
    box: '0 0 190 180',
    wide: true,
    draw: (
      <g className="tr-sway" style={{ '--pivot': '96px 172px', '--swing': '40deg' }}>
        <path d="M22 96q30 18 60 0 28-10 78-8 20 2 26-14 12 96-86 96T22 96Z" fill="#ffcf33" />
        <circle cx="64" cy="62" r="46" fill="#ffcf33" />
        <path d="M24 60Q2 56 2 70t26 12q10-10-4-22Z" fill="#ff8a00" />
        <circle cx="52" cy="50" r="7" fill="#1c1b22" />
        <path d="M96 122q28 26 56-2" fill="none" stroke="#e8ae00" strokeWidth="8" strokeLinecap="round" />
        <path d="M46 98q26 14 54-6l6 14q-34 20-64 6Z" className="c-tone" />
      </g>
    ),
  },
  top: {
    box: '0 0 160 190',
    draw: (
      <g className="tr-sway" style={{ '--pivot': '80px 184px', '--swing': '46deg' }}>
        <path d="M72 6h16v46H72z" fill="#5d626c" />
        <path d="M10 84q0-34 70-34t70 34Z" fill="#38b6ff" />
        <path d="M10 84h140q-4 34-34 60H44Q14 118 10 84Z" className="c-tone" />
        <path d="M44 144h72l-36 42Z" fill="#ffb300" />
        <path d="M30 98h40" className="c-shine" strokeWidth="8" />
      </g>
    ),
  },
}

export default makeTrade({
  Stage: ClawMachine,
  Mark: () => null,
  art,
  stands: ['rocket', 'duck'],
  props: ['blocks', 'duck', 'rocket', 'top'],
  runner: art.rocket,
  layouts: ['sides', 'rail'],
})
