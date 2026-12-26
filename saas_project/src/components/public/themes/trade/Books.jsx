import { Choices, Crest, makeTrade, Window } from './TradeKit'
import './books.css'

/** Books and stationery: a book opens at a product, and turns a page for the next. */
function Book({ onPick, logo, name, ...shown }) {
  return (
    <div className="bk-book">
      <span aria-hidden="true" className="bk-pages" />
      <Window {...shown} className="bk-plate" />
      <span aria-hidden="true" className="bk-leaf" />
      <div className="bk-cover">
        <span aria-hidden="true" className="bk-front">
          <Crest logo={logo} name={name} />
        </span>
        <div className="bk-inside">
          <Choices {...shown} onPick={onPick} />
        </div>
      </div>
    </div>
  )
}

const art = {
  pencil: {
    box: '0 0 80 260',
    draw: (
      <g className="tr-sway" style={{ '--pivot': '40px 250px', '--swing': '50deg' }}>
        <path d="M18 34V18q0-14 22-14t22 14v16Z" className="c-light" />
        <path d="M18 32h44v18H18z" fill="#b9bec7" />
        <path d="M18 50h44v150H18z" className="c-tone" />
        <path d="M32 50h16v150H32z" className="c-light" />
        <path d="M18 200h44L40 254Z" fill="#f1d3a4" />
        <path d="M31 232h18l-9 22Z" className="c-case" />
      </g>
    ),
  },
  scissors: {
    box: '0 0 150 240',
    draw: (
      <>
        <g className="tr-sway" style={{ '--pivot': '75px 124px', '--swing': '44deg' }}>
          <path d="M66 6q26 60 14 124l-12-4Z" fill="#b9bec7" />
          <ellipse cx="46" cy="188" rx="26" ry="38" fill="none" stroke="var(--tone)" strokeWidth="15" transform="rotate(24 46 188)" />
        </g>
        <g className="tr-sway" style={{ '--pivot': '75px 124px', '--swing': '-44deg' }}>
          <path d="M84 6q-26 60-14 124l12-4Z" fill="#d5d9e0" />
          <ellipse cx="104" cy="188" rx="26" ry="38" fill="none" stroke="var(--tone)" strokeWidth="15" transform="rotate(-24 104 188)" />
        </g>
        <circle cx="75" cy="124" r="7" className="c-case" />
      </>
    ),
  },
  stack: {
    box: '0 0 200 180',
    wide: true,
    draw: (
      <>
        <path d="M12 134h172v40H12z" className="c-tone" />
        <path d="M30 142h154v24H30z" className="c-white" />
        <path d="M26 92h156v40H26z" className="c-case" />
        <path d="M26 100h138v24H26z" fill="#f3ead8" />
        <g className="tr-move" style={{ '--travel': '-46px' }}>
          <g className="tr-sway" style={{ '--pivot': '40px 90px', '--swing': '-26deg' }}>
            <path d="M22 50h150v40H22z" className="c-light" />
            <path d="M40 58h132v24H40z" className="c-white" />
            <path d="M120 50h14v58l-7-9-7 9Z" className="c-deep" />
          </g>
        </g>
      </>
    ),
  },
  ruler: {
    box: '0 0 80 260',
    draw: (
      <g className="tr-move" style={{ '--travel': '60px' }}>
        <path d="M14 6h52v248H14z" className="c-pale" />
        <path d="M14 26h26M14 46h14M14 66h26M14 86h14M14 106h26M14 126h14M14 146h26M14 166h14M14 186h26M14 206h14M14 226h26" className="c-line" strokeWidth="4" style={{ stroke: 'color-mix(in srgb, var(--tone) 72%, black)' }} />
      </g>
    ),
  },
}

export default makeTrade({
  Stage: Book,
  Mark: () => <i aria-hidden="true" data-tr-mark="" className="bk-marker" />,
  art,
  stands: ['pencil', 'ruler'],
  props: ['stack', 'pencil', 'scissors', 'ruler'],
  runner: art.pencil,
  layouts: ['sides', 'rail'],
})
