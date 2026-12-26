import { babySize } from "./babySize";
import { estimateBabySize } from "./babySizeEstimate";

describe("estimateBabySize", () => {
  it("preserves the weekly reference values", () => {
    for (const [key, data] of Object.entries(babySize)) {
      expect(estimateBabySize(Number(key), 0)).toEqual({
        length_cm: data.length_cm,
        weight_g: data.weight_g,
      });
    }
  });

  it("stays between adjacent values throughout each week", () => {
    for (let week = 4; week < 40; week++) {
      let previous = estimateBabySize(week, 0)!;
      for (let day = 1; day < 7; day++) {
        const size = estimateBabySize(week, day)!;
        expect(size.length_cm).toBeGreaterThanOrEqual(previous.length_cm);
        expect(size.length_cm).toBeLessThanOrEqual(babySize[week + 1].length_cm);
        expect(size.weight_g).toBeGreaterThanOrEqual(previous.weight_g);
        expect(size.weight_g).toBeLessThanOrEqual(babySize[week + 1].weight_g);
        previous = size;
      }
    }
  });

  it("handles the end of the reference range and invalid inputs", () => {
    expect(estimateBabySize(40, 5)).toEqual({ length_cm: 51.2, weight_g: 3460 });
    expect(estimateBabySize(3, 0)).toBeNull();
    expect(estimateBabySize(41, 0)).toBeNull();
    expect(estimateBabySize(21, 7)).toBeNull();
  });
});
