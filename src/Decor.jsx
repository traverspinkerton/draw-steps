import React from "react";
export function Spark({ x, y, size = 1, color = "#ffd246" }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M0-13Q2-2 10 0Q2 2 0 13Q-2 2-10 0Q-2-2 0-13Z"
      strokeWidth="2.5"
      fill={color}
    />
  );
}
export function Rainbow() {
  return (
    <svg className="rainbow decor" viewBox="0 0 220 205" aria-hidden="true">
      <g transform="rotate(-12 100 100)">
        {["#ff797d", "#ffd24f", "#7edeb9", "#a48aff"].map((c, i) => (
          <path
            key={c}
            fill={c}
            d={`M${29 + 13 * i} 127a${69 - 13 * i} ${73 - 13 * i} 0 0 1 ${138 - 26 * i} 0h-13a${56 - 13 * i} ${60 - 13 * i} 0 0 0 ${-112 + 26 * i} 0Z`}
          />
        ))}
        <path
          fill="white"
          d="M30 149C4 150 3 120 24 117C28 92 59 92 65 116C87 114 91 148 67 149Z"
        />
        <path
          fill="white"
          d="M130 155C103 155 104 123 126 122C128 104 150 97 161 113C175 104 186 118 184 128C204 132 197 156 179 156Z"
        />
        <path d="M32 127v3m20-3v3m-14 3q4 5 8 0m93-2v3m19-3v3m-13 3q4 5 8 0" />
        <path
          stroke="#ffa2a8"
          strokeWidth="5"
          d="M26 134h2m29 0h2m74 4h2m28 0h2"
        />
      </g>
      <Spark x={43} y={54} size={0.91} />
      <Spark x={154} y={24} color="#af91ff" size={0.64} />
      <path
        d="M111 187q-24-10-19-20q5-7 14 0q3-13 12-9q9 5-7 29Z"
        fill="#ff8fa5"
        strokeWidth="3"
      />
    </svg>
  );
}
export function Pencil() {
  return (
    <svg className="pencil decor" viewBox="0 0 225 220" aria-hidden="true">
      <path
        strokeDasharray="6 9"
        strokeWidth="3"
        d="M78 150C44 191 154 214 154 173C154 145 104 176 157 193Q190 203 218 176"
      />
      <g transform="translate(74 151) rotate(36)">
        <path fill="#ff90a4" d="M-24-124v-19q0-16 16-16H8q16 0 16 16v19Z" />
        <path fill="#ffce41" d="M-24-119v82L0 0l24-37v-82Z" />
        <path fill="#ffac36" stroke="none" d="M12-116v82l10-4v-78Z" />
        <path fill="#fff0c6" d="M-24-37q7-8 15 0q9-9 17 0q8-8 16 0L0 0Z" />
        <path fill="#312743" d="M-8-13h16L0 0Z" />
        <rect x="-26" y="-134" width="52" height="18" rx="5" fill="#95dfda" />
        <path stroke="white" d="M-15-106v23m2-63q0-4 5-4" />
        <path d="M-11-74v4m22-4v4m-16 3q5 6 10 0" />
        <path stroke="#ff8c78" strokeWidth="6" d="M-17-64h3m28 0h3" />
      </g>
      <Spark x={68} y={58} />
      <Spark x={186} y={113} color="#b090ff" size={0.81} />
      <path
        d="M34 94l13 6m-24 13 18 1m-11 17 11-5"
        stroke="#ff8875"
        strokeWidth="5"
      />
    </svg>
  );
}
