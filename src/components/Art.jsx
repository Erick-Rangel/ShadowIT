export default function Art() {
  return (
    <svg className="art" viewBox="0 0 320 240" aria-hidden="true">
      <defs>
        <linearGradient id="top" x2="1" y2="1">
          <stop stopColor="#e5ff9b" />
          <stop offset="1" stopColor="#92e544" />
        </linearGradient>
        <pattern id="grid" width="52" height="26" patternUnits="userSpaceOnUse">
          <path
            d="M0 0L52 26M0 26L52 0"
            stroke="#cbff91"
            strokeOpacity=".16"
            fill="none"
          />
        </pattern>
      </defs>
      <rect width="320" height="240" fill="url(#grid)" opacity=".6" />
      {[2, 1, 0].map((k) => (
        <g
          key={k}
          transform={"translate(0 " + k * 35 + ")"}
          stroke={k ? "#93e78b" : "#deffa1"}
          strokeWidth="1.2"
        >
          <path
            d="M67 78v10q0 4 6 7l81 42q6 3 12 0l81-42q6-3 6-7V78"
            fill={k ? "#244947" : "#6fc735"}
          />
          <path
            d="M74 70L153 30Q160 26 167 30L246 70Q260 77 246 84L167 125Q160 129 153 125L74 84Q60 77 74 70Z"
            fill={k ? "#20413c" : "url(#top)"}
          />
        </g>
      ))}
      <g fill="#203627" transform="translate(160 77) scale(1 .54) rotate(45)">
        <rect x="-31" y="-31" width="26" height="26" rx="5" />
        <rect x="5" y="-31" width="26" height="26" rx="5" />
        <rect x="-31" y="5" width="26" height="26" rx="5" />
        <rect x="5" y="5" width="26" height="26" rx="5" />
      </g>
      {[
        [33, 61],
        [280, 136],
        [95, 201],
        [251, 41],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3" fill="#caff6e" />
      ))}
    </svg>
  );
}
