import type { Animal, AnimalType } from "../../types";

export type TypeFilter = "all" | AnimalType;

export function filterByType(animals: Animal[], type: TypeFilter): Animal[] {
  return type === "all" ? animals : animals.filter((animal) => animal.type === type);
}

// Animals in the same city as the signed-in user, ignoring case and spaces.
export function inCity(animals: Animal[], city: string | undefined, limit = 10): Animal[] {
  const wanted = city?.trim().toLowerCase();
  if (!wanted) return [];
  return animals.filter((animal) => animal.location?.city?.trim().toLowerCase() === wanted).slice(0, limit);
}

export function gridColumns(width: number): number {
  if (width >= 1024) return 4;
  if (width >= 600) return 3;
  return 2;
}
