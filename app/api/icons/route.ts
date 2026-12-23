import type { NextRequest } from "next/server";
import { iconsRoute } from "@/src/icons/iconsRoute";

export function GET(request: NextRequest) {
  return iconsRoute(request);
}
