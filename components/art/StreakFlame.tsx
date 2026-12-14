import { streakMilestone } from "@/lib/streakMilestones";

export function StreakFlame({ days }: { days: number }) {
  const milestone = streakMilestone(days);
  const color = milestone?.color ?? "#d0c2b0";
  const stage = milestone?.days ?? 0;
  return <svg viewBox="0 0 64 64" aria-hidden="true" stroke="#171612" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
    {stage >= 15 && <path fill="#b580f0" d="m15 35-9 1-2 12 17-5m29-11 9 4-2 13-13-7"/>}
    <path fill={color} d={stage >= 10
      ? "M32 5q1 9 11 13l5-7q-1 11 8 24 7 23-20 25Q10 62 8 42q-1-10 10-21l1 10q11-13 13-26Z"
      : "M34 5q0 13 11 19 13 9 12 19-2 16-24 17Q10 62 8 44 7 33 18 24l1 10Q31 23 34 5Z"}/>
    <path fill={stage ? "#fff5b9" : "#f4ecdd"} d="M33 32q3 10 9 13 5 9-9 11-12-1-9-10Z"/>
    {stage >= 5 && <path fill="none" d="m23 39 1 2m19-5 1 2m-15 3q4 4 8-1"/>}
    {stage >= 7 && <path fill="#ffdc28" d="m9 13 2 5 5 2-6 2-2 5-2-6-5-2 5-2zm46-7 2 5 5 1-5 3-1 5-2-5-5-2 5-2z"/>}
    {stage >= 30 && <path fill="#ffdd28" d="m23 13-4-10 9 3 4-5 5 5 9-3-3 10Z"/>}
  </svg>;
}
