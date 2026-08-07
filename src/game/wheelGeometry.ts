import type { PartyCategory } from '../model/partyState';

export type WheelSlice = {
  category: PartyCategory;
  centerDeg: number;
};

export type WheelGeometry = {
  gradientStartDeg: number;
  sliceSizeDeg: number;
  fullRotationDeg: number;
  reducedRotationDeg: number;
  slices: WheelSlice[];
};

export function getWheelGeometry(
  categories: readonly PartyCategory[],
  selectedCategory?: PartyCategory,
): WheelGeometry {
  if (categories.length === 0) throw new RangeError('Wheel needs at least one category');
  const sliceSizeDeg = 360 / categories.length;
  const selectedIndex = selectedCategory === undefined ? 0 : categories.indexOf(selectedCategory);
  if (selectedIndex < 0) throw new RangeError('Selected category must be active');
  const reducedRotationDeg = selectedIndex === 0 ? 0 : -selectedIndex * sliceSizeDeg;

  return {
    gradientStartDeg: -180 / categories.length,
    sliceSizeDeg,
    fullRotationDeg: 4 * 360 + reducedRotationDeg,
    reducedRotationDeg,
    slices: categories.map((category, index) => ({
      category,
      centerDeg: index * sliceSizeDeg,
    })),
  };
}
