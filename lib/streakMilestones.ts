export const STREAK_MILESTONES = [
  { days: 1, name: "刚点着", color: "#ffde33" },
  { days: 5, name: "烤橘子火苗", color: "#ff9c36" },
  { days: 7, name: "红火冲刺", color: "#ff5971" },
  { days: 10, name: "紫焰怪", color: "#b780f4" },
  { days: 15, name: "蓝火飞船", color: "#64d7f3" },
  { days: 30, name: "火苗小霸王", color: "#f197d2" },
] as const;

export function streakMilestone(days: number) {
  return [...STREAK_MILESTONES].reverse().find(item => days >= item.days);
}

export function celebrationMilestone(before: number, after: number) {
  if (after <= before) return undefined;
  const target = streakMilestone(after);
  return target && target.days > before ? target : undefined;
}
