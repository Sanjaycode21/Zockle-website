export function Artwork({ track = "Static Field" }: { track?: string }) {
  return (
    <span className="art phase" aria-hidden="true">
      <span className="record">
        <span />
      </span>
      <span className="sleeve">
        <b>
          Phase
          <br />
          Shift
        </b>
        <svg viewBox="0 0 220 108">
          {Array.from({ length: 36 }, (_, i) => (
            <ellipse
              key={i}
              cx={47 + i * 3.6}
              cy={54 + Math.sin(i * 0.18) * 16}
              rx="42"
              ry="15"
              transform={"rotate(" + i * 5 + " " + (47 + i * 3.6) + " 54)"}
            />
          ))}
        </svg>
        <span>{track}　 ━━━━━ PS–01</span>
      </span>
    </span>
  );
}
