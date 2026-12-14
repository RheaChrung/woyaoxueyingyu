"use client";

import { useEffect, useState } from "react";
import { PathSticker } from "@/components/art/PathStickers";

const themes = [
  ["ledger", "calculator"],
  ["securities", "portfolio"],
  ["shield", "chart"],
  ["financeDeal", "wallet"],
  ["fx", "chain"],
  ["portfolio", "chart"],
  ["audit", "quest"],
  ["wallet", "shield"],
  ["shield", "financeDeal"],
  ["securities", "ledger"],
  ["chart", "financeDeal"],
  ["portfolio", "calculator"],
  ["portfolio", "securities"],
  ["financeDeal", "quest"],
  ["shield", "heart"],
  ["audit", "quest"],
  ["calculator", "ledger"],
];

export function FinanceSticker({ unitIndex, className, alternate = false }: {
  unitIndex: number;
  className?: string;
  alternate?: boolean;
}) {
  const [variant, setVariant] = useState(0);
  useEffect(() => { setVariant(Math.random() < 0.5 ? 0 : 1); }, []);
  const choices = themes[unitIndex] ?? themes[0];
  const index = alternate ? 1 - variant : variant;
  return <PathSticker name={choices[index]} className={className} />;
}
