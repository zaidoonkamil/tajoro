import { Choices, makeTrade, Window } from './TradeKit'
import './sports.css'

const two = (number) => String(number).padStart(2, '0')

/** Sports: the scoreboard over a running track. A ball is played at each change. */
function Scoreboard({ onPick, ...shown }) {
  return (
    <>
      <span aria-hidden="true" className="sp-track" />
      <div className="sp-board">
        <span aria-hidden="true" className="sp-lamps">
          <i />
          <i />
          <i />
          <i />
        </span>
        <Window {...shown} className="sp-screen" />
        <div className="sp-strip">
          <span aria-hidden="true" dir="ltr" className="sp-score">
            <b key={shown.active}>{two(shown.active + 1)}</b>:<b>{two(shown.items.length)}</b>
          </span>
          <Choices {...shown} onPick={onPick} />
        </div>
      </div>
      <svg aria-hidden="true" viewBox="0 0 100 100" className="sp-ball">
        <Ball />
      </svg>
    </>
  )
}

function Ball() {
  return (
    <>
      <circle cx="50" cy="50" r="48" fill="#fff" stroke="#17181b" strokeWidth="3" />
      <path d="m50 32 17 12-6 20H39l-6-20Z" fill="#17181b" />
      <path d="M50 32V12M67 44l19-7M61 64l12 17M39 64 27 81M33 44l-19-7" stroke="#17181b" strokeWidth="4" />
      <path d="M36 5q14 14 28 0M94 32q-13 9-3 26M82 86q-13-12-22 11M18 86q13-12 22 11M6 32q13 9 3 26" fill="#17181b" />
    </>
  )
}

const art = {
  ball: {
    box: '0 0 100 100',
    wide: true,
    draw: (
      <g className="tr-sway" style={{ '--pivot': '50px 50px', '--swing': '540deg' }}>
        <Ball />
      </g>
    ),
  },
  dumbbell: {
    box: '0 0 200 150',
    wide: true,
    draw: (
      <g className="tr-move" style={{ '--travel': '40px' }}>
        <g className="tr-sway" style={{ '--pivot': '100px 75px', '--swing': '-36deg' }}>
          <path d="M50 66h100v18H50z" fill="#8a8f99" />
          <path d="M30 20h30v110H30zM140 20h30v110h-30z" className="c-case" />
          <path d="M10 38h22v74H10zM168 38h22v74h-22z" className="c-tone" />
          <path d="M40 34v82M150 34v82" className="c-shine" strokeWidth="6" />
        </g>
      </g>
    ),
  },
  bottle: {
    box: '0 0 110 250',
    draw: (
      <>
        <g className="tr-move" style={{ '--travel': '30px' }}>
          <path d="M44 6h22v32H44z" className="c-white" stroke="#cfd3da" strokeWidth="2" />
          <path d="M22 34h66v30H22z" className="c-case" />
        </g>
        <path d="M18 62h74v64q-8 14 0 28v76q0 16-16 16H34q-16 0-16-16v-76q8-14 0-28Z" className="c-tone" />
        <path d="M18 162h74v44H18z" className="c-white" fillOpacity=".9" />
        <path d="m58 166-18 22h14l-4 14 20-22H56Z" className="c-deep" />
        <path d="M32 76v44" className="c-shine" strokeWidth="7" />
      </>
    ),
  },
  shuttle: {
    box: '0 0 150 190',
    draw: (
      <g className="tr-sway" style={{ '--pivot': '75px 160px', '--swing': '80deg' }}>
        <path d="M14 14h122l-34 122H48Z" className="c-white" stroke="#cfd3da" strokeWidth="4" />
        <path d="M44 14l16 122M75 14v122M106 14 90 136M24 54h102M34 92h82" fill="none" stroke="#cfd3da" strokeWidth="4" />
        <path d="M46 134h58v14q0 34-29 34t-29-34Z" className="c-tone" />
      </g>
    ),
  },
}

export default makeTrade({
  Stage: Scoreboard,
  Mark: () => <i aria-hidden="true" data-tr-mark="" className="sp-lanes" />,
  art,
  stands: ['bottle', 'dumbbell'],
  props: ['ball', 'dumbbell', 'shuttle', 'bottle'],
  runner: art.ball,
  layouts: ['sides', 'rail'],
})
