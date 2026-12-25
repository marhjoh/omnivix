import { expect, it } from "vitest";
import { folderCoverage } from "./coverage";

const lines = (covered: number, total: number) => ({ lines: { covered, total } });

it("adds up the lines of each folder in src", () => {
  expect(
    folderCoverage({
      total: lines(40, 100),
      "/home/runner/omnivix/src/studio/StudioShell.tsx": lines(1, 60),
      "/home/runner/omnivix/src/studio/preview/previewScale.ts": lines(19, 20),
      "/home/runner/omnivix/src/server/redis.ts": lines(20, 20),
      "/home/runner/omnivix/src/empty/types.ts": lines(0, 0),
    }),
  ).toEqual({ studio: 25, server: 100 });
});
