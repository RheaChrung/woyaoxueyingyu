import { Critter } from "@/components/Critter";
import { PuddingGirl, YellowDog } from "@/components/art/Mascots";
import { AVATARS } from "@/lib/avatarCatalog";

const COLORS = ["#fed930", "#f8a5cc", "#96df80", "#c9a1f2", "#8cdbf2", "#ffb977", "#fff1a0", "#dda4f8"];

export function ProfileAvatar({ index }: { index: number }) {
  const choice = Number.isInteger(index) && index >= 0 && index < AVATARS.length ? index : 0;
  const { image } = AVATARS[choice];
  const color = COLORS[(choice + Math.floor(choice / 8) * 3) % COLORS.length];
  return <span className="profile-avatar-art" style={{ background: color }} aria-hidden="true">
    {image ? <img src={image} alt="" />
      : choice < 6 ? <Critter variant={choice} />
      : choice === 6 ? <YellowDog /> : <PuddingGirl />}
  </span>;
}
