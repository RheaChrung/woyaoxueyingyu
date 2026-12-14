export function Critter({ variant = 0 }: { variant?: number }) {
  const index = variant % 6;
  const file = index === 5 ? "critter-5" : `critter-repaired-${index}`;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="critter" src={`/collage/${file}.png`} alt="" />;
}
