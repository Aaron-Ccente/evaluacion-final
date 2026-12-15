function Pino({ x, y, escala = 1, color }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`} fill={color}>
      <path d="M-2 0v-23h4V0zM0-117l-17 49 7-2-14 31 10-3-18 29H32L14-42l10 3-14-31 7 2Z" />
    </g>
  )
}

function Pabellon({ x, y, ancho, alto, columnas }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={ancho} height={alto} fill="#b0d9bb" />
      <path d={`M0 0h${ancho}v12L0 29Z`} fill="#76b6a2" />
      {Array.from({ length: 3 }, (_, fila) =>
        <g key={fila} transform={`translate(0 ${9 + fila * 30})`}>
          <rect x="-4" width={ancho + 8} height="5" fill="#e6eac2" />
          {Array.from({ length: columnas }, (_, i) =>
            <rect key={i} x={8 + i * (ancho - 10) / columnas} y="7"
              width={(ancho - 10) / columnas - 6} height="17" fill="#236367" />)}
        </g>)}
      <rect x="-5" y="-4" width={ancho + 10} height="6" fill="#fff0bc" />
    </g>
  )
}

export default function Paisaje() {
  return (
    <svg className="paisaje" viewBox="0 0 760 500" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id="cielo" x2="0" y2="1">
          <stop stopColor="#167971" stopOpacity="0" />
          <stop offset=".61" stopColor="#5db19c" />
        </linearGradient>
        <linearGradient id="sol" x2="0" y2="1">
          <stop stopColor="#ffe5a3" /><stop offset="1" stopColor="#f5b878" />
        </linearGradient>
      </defs>
      <path fill="url(#cielo)" d="M0 0h760v500H0z" />
      <circle cx="561" cy="148" r="76" fill="url(#sol)" />
      <g fill="none" stroke="#ffefb3" opacity=".23">
        <circle cx="561" cy="148" r="92" />
        <circle cx="561" cy="148" r="111" />
        <circle cx="561" cy="148" r="133" />
      </g>
      <g fill="#d5eac9" opacity=".65">
        <path d="M327 148h198q-8-9-33-8-8-13-27-10-17-24-39-7-13-2-20 11-19-5-24 8Z" />
        <path d="M588 111h192V87q-20-13-50 0-38-9-58 11-20-1-25 8Z" />
        <path d="M12 163h246l-45-6q-6-15-27-9-36-31-62 0-11-3-25 8Z" />
      </g>
      <g stroke="#d6edcd" strokeWidth="2.5" fill="none" strokeLinecap="round">
        <path d="M323 83q10-3 17 5 4-9 16-11M372 57q7-2 11 3 4-7 12-8M386 93q7-2 11 3 4-7 12-8" />
      </g>
      <path fill="#7ebea9" d="M0 236 80 181 199 234 279 170 334 205 450 155 522 197 554 175 605 200 760 124V500H0Z" />
      <path fill="#388e84" d="M0 169 129 233 208 213 296 144 334 168 363 165 499 259 594 220 680 137 760 191V500H0Z" />
      <path fill="#cce4c7" d="m235 192 61-48 38 24 29-3 49 35-44-16 9 14-45-21-23 8-14-16-14 13 4-12Zm396-8 49-47 58 39-50-17-7 13-7-20Z" />
      <path fill="#1a6d6b" d="m0 190 173 66 108-44 113 42 115-32 82 8 169-64v334H0Z" />
      <path fill="#105759" d="m0 221 140 54 174 24 159-48 94 21 193-42v270H0Z" />
      {[10, 64, 109, 165, 231, 480, 586, 639, 720, 752].map((x, i) =>
        <Pino key={x} x={x} y={348} escala={.62 + (i % 3) * .26} color="#104e4e" />)}
      <Pabellon x={90} y={301} ancho={281} alto={108} columnas={10} />
      <Pabellon x={380} y={285} ancho={271} alto={124} columnas={10} />
      <path fill="#78b199" d="M297 254h145v147H297z" />
      <path fill="#f5e9b8" d="M287 249h165v10H287zM303 260h133v49H303z" />
      <g stroke="#215755" strokeWidth="2" fill="none">
        <circle cx="369" cy="283" r="18" /><path d="M369 270v13l9 5" />
      </g>
      <path fill="#124849" d="M318 310h102v91H318z" />
      {[308, 338, 389, 419].map(x => <rect key={x} x={x} y="310" width="12" height="91" fill="#dce5b8" />)}
      <path fill="#ffecbb" d="M295 305h149v9H295zM295 396h149v7H295zM280 406h179v7H280z" />
      <path fill="#68ac90" d="M0 414h760v86H0z" />
      <path fill="#b4d6ac" d="M304 414h138l110 86H162z" />
      <path d="M0 381q89-18 183 24l138 9L0 494ZM760 378l-236 17-110 19 346 66Z" fill="#217367" />
      {[3, 60, 92, 152, 199, 551, 591, 672, 723, 756].map((x, i) =>
        <Pino key={x} x={x} y={428 - (i % 3) * 9} escala={1.3 + .4 * Math.cos(i * 1.4)} color="#0b4544" />)}
      <path fill="#073b3c" d="M0 425q105-41 295 35l-63 40H0ZM760 383q-101 15-151 42l-141 18 83 57h209Z" />
    </svg>
  )
}
