import type { ReactNode } from "react";

const art: Record<string, ReactNode> = {
  ledger: <><path fill="#f294c1" d="m7 13 43 2-2 43-42-2z"/><path fill="#fff8dc" d="m13 8 37 3-1 40-37-3z"/><path fill="none" d="m20 18 21 2m-21 8 20 1m-20 8 19 1m-8-21-1 21"/><path fill="#ffda28" d="m44 51 12-25 6 3-11 25-9 5z"/></>,
  calculator: <><path fill="#4fd6ee" d="m11 8 42 1-3 49-41-1z"/><path fill="#ffdc28" d="m17 14 29 1v11l-29-1z"/><path fill="#ad73ee" d="M17 34h7v6h-7zm12 0h7v6h-7zm-12 12h7v5h-7zm12 0h7v5h-7z"/><path fill="#f47bb5" d="M40 33h6v18h-6z"/></>,
  securities: <><path fill="#b593f3" d="m8 22 38-13 10 36-39 11z"/><path fill="#fff2ce" d="m13 11 39 4-3 26-40-3z"/><path fill="#ffd928" d="M35 27q7-9 15-2 6 9-5 16-9 0-10-14z"/><path d="m18 22 12 1m-12 6 12 1m11 1 2 3 4-5" fill="none"/></>,
  shield: <><path fill="#a878ee" d="M31 6q14 7 24 8-3 34-23 44Q11 48 8 15q9-2 23-9z"/><path fill="#ffe22d" d="m15 34 10-9 6 10 13-14 5 4-17 21-8-11-5 5z"/></>,
  financeDeal: <><path fill="#fff8dd" d="m10 7 37 4 3 43-41 3z"/><path fill="none" d="m17 15 19 3m-19 5 23 2m-24 6 18 1m-18 9q4-6 7 1 2 5 9-2"/><path fill="#eb75b4" d="m35 52 17-27 6 5-16 26-9 3z"/></>,
  fx: <><ellipse fill="#ffe428" cx="19" cy="21" rx="13" ry="12"/><ellipse fill="#b886ee" cx="45" cy="44" rx="13" ry="12"/><path fill="none" d="m19 15-4 12m-3-6 12 1m16 19h10m-10 5h10"/><path fill="none" stroke="#087952" strokeWidth="4" d="M34 12q15-3 18 14m-5-2 6 5 4-7M31 52q-14 3-19-13m6 1-7-4-3 7"/></>,
  portfolio: <><path fill="#f68bbe" d="M30 7v25h27A25 25 0 1 1 30 7z"/><path fill="#ffe232" d="M35 5a25 25 0 0 1 24 22H35z"/><path fill="#9e71f1" d="m30 32 19 18a25 25 0 0 0 8-18z"/></>,
  audit: <><path fill="#fff6d7" d="m11 7 37 3-2 45-35 3Z"/><path fill="none" d="m17 18 23 1m-23 8 18 1m-18 8 16-1"/><circle cx="42" cy="36" r="11" fill="#64d9ed"/><path strokeWidth="5" d="m50 45 9 12"/><path fill="none" stroke="#178a4f" d="m37 37 4 4 6-8"/></>,

  lock: <><path fill="none" d="M18 28v-8q0-12 13-12t14 12v8"/><rect x="12" y="26" width="39" height="29" rx="7" fill="#ffdc23"/><path d="M31 37v8"/></>,
  play: <path fill="#fff9e8" d="m20 10 29 22-29 21Z"/>,
  home: <><path fill="#ffdd25" d="m5 29 26-23 27 23-8 5-5-5v26H18V29l-6 6Z"/><path fill="#f794be" d="M27 54V39h10v15Z"/></>,
  book: <><path fill="#fff6dd" d="M31 13Q20 5 6 12v41q14-6 25 0 13-6 27-1V11q-14-6-27 2Z"/><path fill="none" d="M31 14v38M12 23q7-2 13 1m-13 7q7-2 13 1m13-9q7-3 14-1m-14 9q7-3 14-1"/></>,
  map: <><path fill="#fff6dd" d="m5 17 16-6 20 5 17-6v42l-17 6-20-5-16 5Z"/><path fill="none" stroke="#008b4d" strokeWidth="5" d="M14 43q-4-15 16-13 7 1 7-8t13 1"/><path fill="#ef79b1" d="M45 12h12l-4 8h-8Z"/></>,
  person: <><circle cx="31" cy="31" r="25" fill="#fff6dd"/><circle cx="32" cy="23" r="8" fill="#ba81ee"/><path fill="#ba81ee" d="M14 47q1-14 17-15 14 0 18 15Z"/></>,

  flame: <><path fill="#ff9324" d="M32 4c5 15 19 18 18 34-1 12-8 17-19 18C8 57 7 36 18 25c-1 8 4 8 5 4C26 21 23 15 32 4Z"/><path fill="#ffe629" d="M31 32c3 6 11 9 8 17-2 7-15 7-16-1-1-5 5-8 8-16Z"/></>,
  gem: <><path fill="#aa68f0" d="m31 4 19 28-18 26L11 32Z"/><path fill="#6934b2" d="m31 4 4 34 15-6-18 26 3-20-24-6z"/></>,
  heart: <path fill="#f76da9" d="M31 53 10 32C-2 15 22 5 31 21 40 5 62 13 55 29Z"/>,
  quest: <><path fill="#fff8e7" d="m10 12 41 1 1 42-42 1Z"/><path fill="#ffe31b" d="M20 12V7h8c-1-8 10-8 10 0h7v11H20Z"/><path fill="none" stroke="#13853d" strokeWidth="5" d="m20 34 8 7 14-15"/></>,
  trophy: <><path fill="#ffc82c" d="M20 12H8c-1 12 4 18 15 17m20-17h12c1 12-4 18-15 17M17 5h30l-3 20c-2 12-21 12-24 0zm10 30h10v11l10 6v5H16v-5l11-6Z"/><path fill="none" stroke="#fff7a0" d="M26 12v12"/></>,
  chestOpen: <><path fill="#a66bf0" d="M7 37 10 22 55 22 58 36v22H7Z"/><path fill="#632f9e" d="m10 22 45 0 3 14H7Z"/><path fill="#ffe12c" d="M13 37h8v21h-8zm33 0h8v21h-8zM7 36h51v6H7zM28 40h11v12H28z"/><path fill="#a66bf0" d="M10 22 14 12 49 7 55 22Z"/><path fill="#ffe12c" d="m17 12 7-1-2 10-7 1zm24-4 7-1 3 15h-7z"/><path fill="#ffdc25" stroke="none" d="M27 25 31 16 35 25 44 27 35 30 31 36 28 30 20 28Z"/><path fill="none" stroke="#ed64aa" d="M6 10 2 6m56 4 4-6M32 6V2"/></>,
  chest: <><path fill="#a66bf0" d="M6 31 9 19q3-11 15-12h20q13 3 14 21v25H7Z"/><path fill="#ffe12c" d="m9 19 9-1-2 35H8zm35-11 8 7 2 38h-9zM5 29h54v8H5z"/><path fill="#ffe12c" d="M26 26h14v17H26z"/><path d="M33 32v6"/></>,
  coin: <><ellipse fill="#ffcc1a" cx="31" cy="32" rx="24" ry="26"/><ellipse fill="#ffe658" cx="30" cy="29" rx="19" ry="20"/><text x="30" y="40" textAnchor="middle" fill="#231710" stroke="none" fontSize="30" fontWeight="900">₿</text></>,
  chain: <><rect x="7" y="9" width="31" height="18" rx="7" fill="#bd8bf5" transform="rotate(-38 23 18)"/><rect x="27" y="35" width="31" height="18" rx="7" fill="#a064e3" transform="rotate(-38 43 44)"/><path stroke="#7136b7" strokeWidth="8" d="m22 39 20-16"/></>,
  wallet: <><path fill="#f592bc" d="m6 21 42-12 5 33-45 7Z"/><path fill="#b781f4" d="M5 22q27 4 48-2l4 34-49 2Z"/><path fill="#ffdf29" d="M42 32h16v12H42Z"/><circle fill="#171612" cx="47" cy="38" r="1"/></>,
  talk: <><path fill="#f489bf" d="M6 12q24-13 49 4v23q-18 12-33 5l-12 10 4-15q-11-4-8-27Z"/><path fill="#fff8e7" d="M16 22q16 9 31-2-1 16-16 17-11-1-15-15Z"/></>,
  pool: <><path fill="#47c7f0" d="M5 32q11-11 19 0 10 10 19 0 8-8 16 0v17q-6 9-25 9T5 48Z"/><path fill="#ffe035" d="M29 35q-13-12-1-17-1-13 9-11 9 2 7 10l8 3-9 4q3 10-14 11Z"/><circle fill="#171612" cx="38" cy="15" r="1"/></>,
  frame: <><path fill="#ffe326" d="m7 9 50 3-2 43L6 56Z"/><path fill="#c68df1" d="m15 18 33 1-2 29-31-1Z"/><path fill="#fff2e2" d="m21 27 6 5h8l6-5v15H21Z"/></>,
  chart: <><path fill="#c389ee" d="M9 37h10v18H9zm16-9h10v27H25zm16-11h10v38H41z"/><path fill="none" stroke="#e44879" strokeWidth="4" d="m9 29 13-10 8 2 18-12m-8 0 9-1v8"/></>,
  vote: <><path fill="#ffe236" d="M8 31h47v23H8Z"/><path fill="#fff6dc" d="m16 14 26-8 8 26-24 9Z"/><path fill="none" stroke="#389449" d="m27 22 6 5 5-11"/></>,
  flag: <><path fill="#ffcf28" d="M14 8h5v49h-5Z"/><path fill="#fa6aa2" d="M19 10q19-10 37 0l-5 22q-13-10-32 0Z"/><path fill="#ffe031" stroke="none" d="m37 11 2 5 6 1-5 4 1 5-5-3-5 2 2-5-4-4 6-1z"/></>,
};

export function PathSticker({ name, className }: { name: string; className?: string }) {
  return <svg className={className} viewBox="0 0 64 64" aria-hidden="true" stroke="#191511" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">{art[name]}</svg>;
}
