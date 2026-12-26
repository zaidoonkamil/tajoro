import { Choices, makeTrade, Window } from './TradeKit'
import './jewellery.css'

/** Jewellery: a velvet box opens and the piece rises out of it, turning light. */
function JewelBox({ onPick, ...shown }) {
  return (
    <div className="jw-scene">
      <span aria-hidden="true" className="jw-rays" />
      <span aria-hidden="true" className="jw-lid" />
      <div className="jw-gem">
        <Window {...shown} className="jw-window" />
        {[0, 1, 2, 3].map((spark) => (
          <i key={spark} aria-hidden="true" className="jw-spark" style={{ '--n': spark }} />
        ))}
      </div>
      <div className="jw-box">
        <Choices {...shown} onPick={onPick} />
      </div>
    </div>
  )
}

const art = {
  ring: {
    box: '0 0 150 200',
    wide: true,
    draw: (
      <>
        <circle cx="75" cy="136" r="54" fill="none" stroke="#d9b27c" strokeWidth="14" />
        <path d="M34 112a50 50 0 0 1 24-24" className="c-shine" strokeWidth="6" style={{ strokeOpacity: .8 }} />
        <g className="tr-move" style={{ '--travel': '22px' }}>
          <path d="M42 30h66l22 26-55 52-55-52Z" className="c-tone" />
          <path d="M42 30h66l22 26H20Z" className="c-pale" />
          <path d="m42 30 14 26 19-26 19 26 14-26M56 56l19 52 19-52" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="3" />
        </g>
      </>
    ),
  },
  necklace: {
    box: '0 0 150 250',
    draw: (
      <g className="tr-sway" style={{ '--pivot': '75px 4px', '--swing': '26deg' }}>
        <path d="M14 4q0 128 61 152Q136 132 136 4" fill="none" stroke="#d9b27c" strokeWidth="6" strokeDasharray="2 9" strokeLinecap="round" />
        <path d="M75 156v18" stroke="#d9b27c" strokeWidth="5" />
        <path d="M75 172q34 34 34 48a34 28 0 0 1-68 0q0-14 34-48Z" className="c-tone" />
        <path d="M58 214q2-10 12-20" className="c-shine" strokeWidth="6" style={{ strokeOpacity: .8 }} />
      </g>
    ),
  },
  earring: {
    box: '0 0 120 230',
    draw: (
      <g className="tr-sway" style={{ '--pivot': '60px 12px', '--swing': '56deg' }}>
        <circle cx="60" cy="16" r="11" className="c-gold" />
        <path d="M60 26v34" stroke="#d9b27c" strokeWidth="5" />
        <path d="M60 58 98 92 60 166 22 92Z" className="c-tone" />
        <path d="M60 58 98 92H22Z" className="c-pale" />
        <path d="M60 58v108M42 92l18 74 18-74" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="3" />
        <path d="M60 166v18" stroke="#d9b27c" strokeWidth="5" />
        <circle cx="60" cy="200" r="16" className="c-light" />
      </g>
    ),
  },
}

export default makeTrade({
  Stage: JewelBox,
  Mark: () => <i aria-hidden="true" data-tr-mark="" className="jw-chain" />,
  art,
  stands: ['necklace', 'earring'],
  props: ['ring', 'necklace', 'earring'],
  runner: {
    box: '0 0 90 90',
    draw: (
      <>
        <path d="M24 10h42l20 24-41 50L4 34Z" fill="#c89a5c" />
        <path d="M27 16h36l15 18-33 41L12 34Z" className="c-tone" />
        <path d="M12 34h66L63 16H27Z" className="c-pale" />
        <path d="M30 34h30L45 75Z" className="c-light" />
      </>
    ),
  },
  layouts: ['sides'],
})
