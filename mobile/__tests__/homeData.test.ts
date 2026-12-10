import { filterByType, gridColumns, inCity } from "../src/components/home/homeData";
import type { Animal } from "../src/types";

const animal = (type: Animal["type"], city?: string) => ({ type, location: { city } }) as Animal;
const list = [animal("dog", "Tunis"), animal("cat", " tunis "), animal("other", "Sfax"), animal("dog")];

describe("home data", () => {
  it("filters by species and keeps everything for 'all'", () => {
    expect(filterByType(list, "all")).toHaveLength(4);
    expect(filterByType(list, "dog")).toHaveLength(2);
  });

  it("matches the user's city regardless of case and spaces", () => {
    expect(inCity(list, "TUNIS")).toHaveLength(2);
    expect(inCity(list, "Gabes")).toHaveLength(0);
    expect(inCity(list, undefined)).toHaveLength(0);
  });

  it("adds columns as the screen widens", () => {
    expect([360, 800, 1440].map(gridColumns)).toEqual([2, 3, 4]);
  });
});
