export type MascotMood = "usual" | "celebrate" | "neutral" | "sad" | "knocked-out" | "wink" | "starstruck";

export function YellowDog({ className, mood = "usual" }: { className?: string; mood?: MascotMood }) {
  return <svg className={className} viewBox="0 -14 118 139" aria-hidden="true" stroke="#191511" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
    <path fill="#ffc53b" d="M80 100q23-6 20-24 13 1 13 12-1 22-31 24Z"/>
    <path fill="#ffda4e" d="M37 82q-14 16-12 35l21 1 6-7 19 1 3 7 19-2q3-21-13-36Z"/>
    <path fill="#ffda4e" d="M20 48q-1-34 35-37 35-5 46 26 10 30-9 48-17 16-45 10Q17 89 20 48Z"/>
    <path fill="#ef9134" d="M31 22Q12 11 6 48q-4 20 8 23 10 1 18-22l7-22m45-9q18-10 26 11 9 26-2 32-11 5-17-19l-8-20"/>
    <g transform="rotate(-9 60 13)" strokeWidth="2.5">
      <ellipse fill="#c9a7f3" cx="60" cy="16" rx="21" ry="5"/>
      <path fill="#ffd66a" d="M47 2q11-6 24 0l5 13q-15 7-32 0Z"/>
      <path fill="#b86535" d="M47 2q12-7 24 0l2 5q-5 4-9 0-2 7-6 4l-1-4q-7 3-12 0Z"/>
      <circle fill="#fa6685" cx="60" cy="-3" r="4.5"/>
      <path fill="none" d="M60-7q1-4 5-4"/>
    </g>
    <path fill="#fff1c5" d="M32 68q1-17 23-16l21-1q22 3 23 18-1 19-34 21-26 2-33-22Z"/>
    <path fill="#191511" d="M58 55q7-7 16-2 3 3-3 8-6 5-13-4Z"/>
    {mood === "wink" ? <><path fill="none" d="m39 40 12 4-11 4"/><circle cx="82" cy="40" r="3"/></> : mood === "starstruck" ? <MascotStarEyes left={46} right={82} y={40}/> : mood === "celebrate" ? <path fill="none" d="M40 45q5-9 11-1m25-3q5-9 11-2"/> : mood === "knocked-out" ? <path fill="none" d="m40 37 11 11m0-11L40 48m37-14 11 11m0-11L77 45"/> : <><ellipse cx="46" cy="43" rx="2.8" ry={mood === "neutral" ? 2 : 4} fill="#191511"/><ellipse cx="82" cy="40" rx="2.8" ry={mood === "neutral" ? 2 : 4} fill="#191511"/></>}
    {mood === "sad" && <path fill="#65c9ec" d="M85 46q-8 10-3 13 7 2 3-13Z"/>}
    <path fill={mood === "celebrate" ? "#f387ab" : "none"} d={mood === "celebrate" ? "M50 69q18 5 31-4-1 18-15 17-10-1-16-13Z" : mood === "sad" || mood === "knocked-out" ? "M55 75q10-9 21-2" : mood === "neutral" ? "m55 73 21-1" : "M54 69q13 13 27-3"}/>
    <path fill="#7e64d8" d="M41 94q22 7 43-3l2 7q-25 11-47 3Z"/>
    <path fill="#fff4d6" d="m63 101 7 4-5 8-7-6Z"/>
  </svg>;
}

export function PuddingGirl({ className, mood = "usual" }: { className?: string; mood?: MascotMood }) {
  return <svg className={className} viewBox="0 0 118 125" aria-hidden="true" stroke="#191511" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
    <path fill="#292322" d="M17 64Q9 28 37 13 64-3 86 15q18 15 15 46l6 52q-21 11-40 0-27 9-53 1Z"/>
    <path fill="#fff7e7" d="M22 43Q29 9 59 9q29 0 38 32l-6 1Q80 17 58 17 35 17 28 45Z"/>
    <path fill="#a45948" d="M44 77q23-12 40 1 14 11 11 42H26q-2-30 18-43Z"/>
    <path fill="#fff7e7" d="m45 79 15 6 15-9 5 9-9 12-10-7-10 8-12-11Z"/>
    <path fill="#ffce9e" d="M26 49q11 0 24-18 8 9 31 13l4 8q18-9 15 6-2 9-12 9-9 22-36 18-23-4-26-36Z"/>
    <path fill="#292322" d="M26 50q-2-23 20-27 25-7 41 16l-2 15-13-15-3 7-11-11-6 10-4-10q-8 14-22 15Z"/>
    <path fill="#ffe277" d="M92 65q7 3 3 9-5 3-6-2Z"/>
    <path fill="none" d="m36 54 4 3m13-4-3 4m19-4 4 2m12-5-3 4"/>
    {mood === "starstruck" ? <MascotStarEyes left={45} right={77} y={60}/> :
      mood === "celebrate" ? <path fill="none" d="M39 62q6-10 12-1m20 0q6-10 12-1"/> :
      mood === "wink" ? <><path fill="none" d="m39 56 12 5-12 3"/><ellipse fill="#534038" cx="77" cy="59" rx="4" ry="6"/></> :
      mood === "knocked-out" ? <path fill="none" d="m40 55 10 10m0-10-10 10m32-10 10 10m0-10-10 10"/> :
      <><ellipse fill="#534038" cx="45" cy="60" rx="4" ry={mood === "neutral" ? 3 : 6}/><ellipse fill="#534038" cx="77" cy="59" rx="4" ry={mood === "neutral" ? 3 : 6}/></>}
    {mood === "sad" && <path fill="#66cbec" d="M78 64q-7 9-2 12 6 2 2-12Z"/>}
    <path fill="#f6818d" stroke="none" d="M32 69q5-5 10 0-4 5-10 0m47 0q7-5 11 0-5 5-11 0"/>
    <path fill={mood === "sad" || mood === "neutral" || mood === "knocked-out" ? "none" : "#f58b8b"} d={mood === "sad" || mood === "knocked-out" ? "M55 75q7-8 14-2" : mood === "neutral" ? "m56 72 12-1" : "M54 69q9 4 17-2-5 14-13 8Z"}/>
    <path fill="#fff0cf" d="M16 110q11-8 32-6l33 1q25 5 12 12-11 7-48 5-30-1-29-12Z"/>
    <path fill="#ffd34e" d="m36 90-7 19q12 10 42 5l8-5-6-21Z"/>
    <path fill="#c56a29" d="M36 89q6-8 24-7 14 0 14 6-3 5-10 4l-3 7q-4 2-6-1l-1-4q-14 1-18-5Z"/>
    <path fill="#f75b69" d="M50 83q-5-7 2-10 9-2 10 5 0 7-12 5Z"/>
    <path fill="none" d="M55 73q0-7 6-8"/>
    <path fill="#ffce9e" d="M84 103q-2-7-8-5-5 3-2 8 2 7 9 7 7-1 9-7"/>
    <path fill="none" d="m13 24-5-6m8 15-9-1m91-13 6-6m-1 14 8-2"/>
  </svg>;
}

function MascotStarEyes({ left, right, y }: { left: number; right: number; y: number }) {
  return <g fill="#ffd842" strokeWidth="1.8">
    {[left, right].map(x => <path key={x} transform={`translate(${x} ${y})`} d="M0-7 2-2 7-1 3 2 4 7 0 4-5 7-3 2-7-1-2-2Z"/>)}
  </g>;
}

export function StreakMascot({ days }: { days: number }) {
  if (days >= 30) return <PuddingGirl mood="starstruck" />;
  if (days >= 15) return <YellowDog mood="starstruck" />;
  if (days >= 10) return <PuddingGirl mood="celebrate" />;
  if (days >= 7) return <YellowDog mood="celebrate" />;
  if (days >= 5) return <PuddingGirl mood="wink" />;
  return <YellowDog mood="wink" />;
}

export function DecorBlob({
  color = "#F477B4",
  className = "h-10 w-10",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true" fill="none">
      <ellipse
        cx="20"
        cy="20"
        rx="16"
        ry="14"
        fill={color}
        stroke="#171612"
        strokeWidth="2.5"
        style={{ borderRadius: "48% 52% 46% 54%" }}
      />
      <circle cx="14" cy="18" r="2.5" fill="#171612" />
      <circle cx="26" cy="16" r="3.5" fill="#171612" />
      <path d="M14 26 Q20 30 28 24" stroke="#171612" strokeWidth="2" fill="none" />
    </svg>
  );
}
