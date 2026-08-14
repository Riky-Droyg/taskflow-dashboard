import { describe, expect, it } from "vitest";
import { pageSize, toCursorPage } from "./cursor-page";

describe("cursor pagination", () => {
  it("bounds page sizes", () => {
    expect(pageSize(0)).toBe(1);
    expect(pageSize(25)).toBe(25);
    expect(pageSize(1_000)).toBe(100);
  });

  it("returns a cursor only when another row exists", () => {
    expect(toCursorPage([{ id: "1" }, { id: "2" }, { id: "3" }], 2)).toEqual({
      items: [{ id: "1" }, { id: "2" }],
      nextCursor: "2",
    });
    expect(toCursorPage([{ id: "1" }], 2).nextCursor).toBeNull();
  });
});
