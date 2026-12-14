import { streakMilestone } from "@/lib/streakMilestones";

export function streakShareData(days: number) {
  const milestone = streakMilestone(days);
  return {
    text: `我在「我要学英语」连胜 ${days} 天！${milestone ? `解锁「${milestone.name}」` : ""}`,
    url: "https://woyaoxueyingyu.vercel.app",
  };
}
