export function Orb() {
  return (
    <div className="orb-wrap" aria-hidden="true">
      <svg
        className="orb"
        viewBox="0 0 540 540"
        role="presentation"
        focusable="false"
      >
        <defs>
          <radialGradient id="orbGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#748eff" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#748eff" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#748eff" stopOpacity="0" />
          </radialGradient>
          <filter id="softGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <circle cx="270" cy="270" r="220" fill="url(#orbGlow)" />
        <circle className="orb-ring orb-ring-a" cx="270" cy="270" r="172" />
        <circle className="orb-ring orb-ring-b" cx="270" cy="270" r="128" />
        <ellipse className="orb-orbit orb-orbit-a" cx="270" cy="270" rx="205" ry="105" />
        <ellipse className="orb-orbit orb-orbit-b" cx="270" cy="270" rx="110" ry="205" />

        <g className="orb-dots" filter="url(#softGlow)">
          <circle cx="270" cy="98" r="4" />
          <circle cx="425" cy="190" r="3" />
          <circle cx="415" cy="355" r="4" />
          <circle cx="260" cy="442" r="3" />
          <circle cx="113" cy="345" r="4" />
          <circle cx="120" cy="185" r="3" />
          <circle cx="342" cy="128" r="2.5" />
          <circle cx="378" cy="405" r="2.5" />
          <circle cx="165" cy="405" r="2.5" />
        </g>

        <g className="robot-arm" filter="url(#softGlow)">
          <path d="M112 370 L205 315 L285 205 L382 248" />
          <path className="robot-arm-secondary" d="M285 205 L325 144" />
          <g className="robot-joint"><circle cx="112" cy="370" r="17" /><circle cx="112" cy="370" r="7" /></g>
          <g className="robot-joint"><circle cx="205" cy="315" r="14" /><circle cx="205" cy="315" r="6" /></g>
          <g className="robot-joint"><circle cx="285" cy="205" r="12" /><circle cx="285" cy="205" r="5" /></g>
          <g className="robot-joint"><circle cx="382" cy="248" r="9" /><circle cx="382" cy="248" r="4" /></g>
          <circle className="robot-sensor" cx="325" cy="144" r="7" />
        </g>
      </svg>

      <div className="robotics-caption">
        <span>ROBOTICS NODE</span>
        <b>03-ACTIVE</b>
      </div>
    </div>
  );
}
