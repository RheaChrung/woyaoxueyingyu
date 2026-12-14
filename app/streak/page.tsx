import { StreakCalendar } from "@/components/StreakCalendar";

export default async function StreakPage({ searchParams }: { searchParams: Promise<{ track?: string }> }) {
  const { track } = await searchParams;
  return <StreakCalendar trackId={track === "finance" || track === "ai" ? track : "crypto"} />;
}
