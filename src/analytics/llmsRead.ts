import "server-only";
import type { NextRequest } from "next/server";
import { agentName } from "@/src/analytics/agentName";
import { countEvent } from "@/src/analytics/counters";
import { SERIES } from "@/src/analytics/series";

export function countLlmsRead(request: NextRequest): void {
  countEvent([`${SERIES.llmsReader}:${agentName(request)}`]);
}
