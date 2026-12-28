import { useEffect, useRef, useState } from "react";
import { Artwork } from "./Artwork";
import "./work.css";

const tracks = [
  { title: "Static Field", file: "static-field", seconds: 22 },
  { title: "Drift", file: "drift", seconds: 26 },
  { title: "Afterglow", file: "afterglow", seconds: 18 },
];
const trails = [
  {
    name: "Ridge loop",
    length: 8.2,
    climb: 430,
    duration: "2h 40m",
    line: "M102 254 Q114 247 116 230 T141 216 L158 193 Q162 182 181 183 L214 167 228 133 259 126 278 102 Q289 94 309 119 L317 132 Q325 144 350 135 L387 123 415 133 440 122 Q455 118 457 130 L445 161 467 178 454 192 488 223 Q493 234 480 239 L460 264 420 272 398 263 360 283 323 273 293 292 266 272 244 276 220 252 174 263 157 253 122 263 Z",
    levels: [
      120, 160, 184, 170, 235, 265, 252, 308, 372, 346, 310, 336, 314, 286, 230,
      211, 260, 299, 252, 225, 237, 188, 142, 120,
    ],
  },
  {
    name: "Pine pass",
    length: 5.3,
    climb: 240,
    duration: "1h 35m",
    line: "M77 197 L104 185 123 192 151 168 Q173 152 188 176 L213 218 244 209 267 223 298 205 Q305 188 324 196 L351 176 369 152 387 168 420 149 448 151 478 109 519 92",
    levels: [
      92, 100, 133, 155, 145, 146, 166, 177, 136, 139, 152, 149, 158, 177, 165,
      184, 205, 204, 226, 220, 235, 240, 247, 260,
    ],
  },
  {
    name: "Summit trail",
    length: 11.7,
    climb: 810,
    duration: "4h 15m",
    line: "M119 282 L105 261 142 240 157 212 Q174 184 204 200 L222 231 258 248 278 217 260 175 292 171 313 196 345 193 381 173 389 156 376 137 397 135 399 119 418 113 431 88 470 77",
    levels: [
      120, 170, 210, 305, 283, 250, 315, 368, 377, 326, 330, 410, 455, 498, 450,
      538, 535, 601, 678, 690, 667, 715, 748, 783,
    ],
  },
];

function Chevron({ back = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={back ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
    </svg>
  );
}
function clock(seconds: number) {
  return "0:" + String(Math.floor(seconds)).padStart(2, "0");
}

function Player({ blocked }: { blocked: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [failed, setFailed] = useState(false);
  const track = tracks[index];
  useEffect(() => {
    const player = audio.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) player.pause();
    });
    observer.observe(stage.current!);
    const hide = () => {
      if (document.hidden) player.pause();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      player.pause();
      observer.disconnect();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  useEffect(() => {
    if (blocked) audio.current?.pause();
  }, [blocked]);
  async function play() {
    setFailed(false);
    try {
      await audio.current!.play();
    } catch (e) {
      if ((e as Error).name !== "AbortError") setFailed(true);
    }
  }
  // Change the source synchronously inside the user gesture. The element keeps its initial React src.
  function skip(offset: number) {
    const next = (index + offset + tracks.length) % tracks.length;
    const player = audio.current!;
    const resume = !player.paused;
    player.pause();
    player.src = "/" + tracks[next].file + ".mp3";
    setIndex(next);
    setElapsed(0);
    setFailed(false);
    if (resume) void play();
  }
  return (
    <div
      ref={stage}
      className={"preview music " + (playing ? "playing" : "")}
      role="group"
      aria-label="Phase Shift music player"
    >
      <Artwork track={track.title} />
      <audio
        ref={audio}
        preload="metadata"
        src={"/" + tracks[0].file + ".mp3"}
        onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <div className="deck">
        <button
          className="play"
          aria-label={(playing ? "Pause " : "Play ") + track.title}
          onClick={() => (playing ? audio.current!.pause() : void play())}
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d={playing ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3 21 12 6 21Z"}
            />
          </svg>
        </button>
        <div className="track">
          <div>
            <span aria-live="polite">
              {failed ? "Audio unavailable" : track.title}
            </span>
            <time>
              {clock(elapsed)} / {clock(track.seconds)}
            </time>
          </div>
          <input
            aria-label="Seek track"
            type="range"
            min="0"
            max={track.seconds}
            step="0.1"
            value={elapsed}
            aria-valuetext={clock(elapsed)}
            onChange={(e) => {
              const value = e.target.valueAsNumber;
              audio.current!.currentTime = value;
              setElapsed(value);
            }}
            style={{
              backgroundSize:
                (elapsed / track.seconds) * 100 + "% 3px,100% 3px",
            }}
          />
        </div>
        <div className="switcher">
          {[-1, 1].map((n) => (
            <button
              key={n}
              onClick={() => skip(n)}
              aria-label={n < 0 ? "Previous track" : "Next track"}
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  transform={n < 0 ? "rotate(180 12 12)" : undefined}
                  d="M4 5 15 12 4 19ZM16 5H19V19H16Z"
                />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Planner() {
  const [index, setIndex] = useState(0);
  const [position, seek] = useState(0.35);
  const trail = trails[index];
  const line = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const ends = useRef<SVGGElement>(null);
  useEffect(() => {
    const path = line.current!;
    const length = path.getTotalLength();
    Array.from(ends.current!.children).forEach((node, i) => {
      const pt = path.getPointAtLength(length * i);
      node.setAttribute("cx", String(pt.x));
      node.setAttribute("cy", String(pt.y));
    });
    const p = path.getPointAtLength(length * position);
    dot.current!.setAttribute("cx", String(p.x));
    dot.current!.setAttribute("cy", String(p.y));
  }, [position, index]);
  const low = Math.min(...trail.levels),
    high = Math.max(...trail.levels);
  const points = trail.levels
    .map((n, i) =>
      [
        (i * 400) / (trail.levels.length - 1),
        48 - ((n - low) * 43) / (high - low),
      ].join(","),
    )
    .join(" ");
  const distance = (position * trail.length).toFixed(1);
  return (
    <div
      className="preview planner"
      role="group"
      aria-label="Contour route explorer"
    >
      <div className="map-brand">
        <svg
          width="40"
          height="30"
          viewBox="0 0 40 30"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M1 27 15 3h7L8 27Zm12 0L26 5l13 22h-8l-5-9-5 9z" />
        </svg>
        Contour
      </div>
      <svg aria-hidden="true" className="compass" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="23" fill="#17332977" stroke="#f2ffe6aa" />
        <g transform="rotate(25 24 24)">
          <path fill="#f2ffe6" d="M19 24 24 6 29 24Z" />
          <path fill="#f2ffe675" d="M19 24 24 42 29 24Z" />
        </g>
      </svg>
      <svg
        className="route"
        viewBox="0 0 600 350"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path className="road-edge" d={trail.line} />
        <path
          key={index}
          className="road"
          ref={line}
          d={trail.line}
          pathLength="1"
        />
        <g ref={ends}>
          <circle className="terminal" r="7" />
          <circle className="terminal" r="7" />
        </g>
        <circle ref={dot} className="pin" r="8" />
      </svg>
      <div className="trail-info">
        <div className="trail-head">
          <div aria-live="polite">
            <b>{trail.name}</b>
            <div className="stats">
              {trail.length} km <span>·</span> {trail.climb} m gain{" "}
              <span>·</span> {trail.duration.replace(" ", "\u00a0")}
            </div>
          </div>
          <div className="switcher">
            {[-1, 1].map((n) => (
              <button
                key={n}
                aria-label={n < 0 ? "Previous route" : "Next route"}
                onClick={() => {
                  setIndex((index + n + trails.length) % trails.length);
                  seek(0.35);
                }}
              >
                <Chevron back={n < 0} />
              </button>
            ))}
          </div>
        </div>
        <div className="profile">
          <svg
            viewBox="0 0 400 52"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polygon points={"0,52 " + points + " 400,52"} />
            <polyline points={points} />
          </svg>
          <span style={{ left: position * 100 + "%" }}>
            <small style={{ translate: -position * 100 + "%" }}>
              {distance} km
            </small>
          </span>
          <input
            aria-label="Explore route by distance"
            aria-valuetext={distance + " km"}
            type="range"
            min="0"
            max="1"
            step=".01"
            value={position}
            onChange={(e) => seek(e.target.valueAsNumber)}
          />
        </div>
      </div>
    </div>
  );
}

export function Preview({
  theme,
  blocked = false,
}: {
  theme: string;
  blocked?: boolean;
}) {
  return theme === "phase" ? <Player blocked={blocked} /> : <Planner />;
}
