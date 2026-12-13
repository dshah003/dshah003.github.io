import { useEffect, useId, useState } from 'react';

function Joint({ radius }: { radius: number }) {
  return <g stroke="currentColor"><circle r={radius} fill="#243b32" strokeWidth="2.5"/><circle r={radius - 4} fill="none"/><circle r="3" fill="currentColor"/></g>;
}

export default function RobotArm() {
  const id = useId();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [shoulder, setShoulder] = useState(124);
  const [elbow, setElbow] = useState(-102);
  const radians = Math.PI / 180;
  const x = 86 * Math.cos(shoulder * radians) + 71 * Math.cos((shoulder + elbow) * radians);
  const y = 86 * Math.sin(shoulder * radians) + 71 * Math.sin((shoulder + elbow) * radians);
  return <section className="instrument panel" aria-label="Interactive two-joint robot arm">
    <div className="instrument-head"><h2>Planar arm study</h2><span className="mono">2D / KINEMATICS</span></div>
    <div className="draft">
      <span className="draft-label mono">FRONT ELEVATION</span>
      <svg viewBox="0 0 370 226" role="img" aria-label="Schematic of a two-joint arm with a gripper">
        <g fill="none" stroke="#98bfa4" opacity=".45" strokeDasharray="3 5"><path d="M22 183H351M177 15V212"/><path d="M30 183a147 147 0 0 1 294 0"/><path d="M86 183a91 91 0 0 1 182 0"/></g>
        <g transform="translate(177 183)" stroke="currentColor" strokeLinejoin="round">
          <path d="M-39 18h78l-5-6h-68zM-27 12l9-20h36l9 20z" fill="#344638" strokeWidth="2"/>
          <g transform={`rotate(${-shoulder})`}>
            <path d="M0-12 82-9 86 8 0 12z" fill="#795c38" strokeWidth="2.6"/><path d="m18-4 47 1v6l-47 1z" fill="#263b32"/>
            <g transform={`translate(86) rotate(${-elbow})`}>
              <path d="m0-9 56 3v12L0 10z" fill="#806541" strokeWidth="2.6"/><path d="M12 0h34" strokeWidth="2"/>
              <path d="M55-6h9l8-9h6l-7 14H61m-6 7h9l8 9h6L71 1H61" fill="#324439" strokeWidth="2"/>
              <Joint radius={11}/>
            </g><Joint radius={14}/>
          </g>
        </g>
        <g fill="none" stroke="#a8ba9b" opacity=".85"><path d="M126 172H89l-12-12H46M246 88h31l10-12h34"/></g>
        <g fill="#c1cfbd" fontFamily="monospace" fontSize="9"><text x="44" y="154">BASE</text><text x="286" y="70">REACH</text></g>
      </svg>
      <span className="pose mono">X {x.toFixed(1)} · Y {y.toFixed(1)}</span>
    </div>
    <div className="arm-controls">{[
      { label: 'Shoulder', value: shoulder, min: 30, max: 150, change: setShoulder },
      { label: 'Elbow', value: elbow, min: -130, max: 30, change: setElbow },
    ].map(({ label, value, min, max, change }) => <div key={label}>
      <label htmlFor={id + label}>{label}<span>{value}°</span></label>
      <input id={id + label} type="range" disabled={!ready} value={value} min={min} max={max} aria-valuetext={value + ' degrees'} onChange={e => change(Number(e.target.value))}/>
    </div>)}</div>
    <noscript><p className="arm-note">Static arm study. Enable JavaScript to adjust the joints.</p></noscript>
  </section>;
}
