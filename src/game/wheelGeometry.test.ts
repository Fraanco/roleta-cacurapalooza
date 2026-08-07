import { describe, expect, it } from 'vitest';

import { getWheelGeometry } from './wheelGeometry';

describe('getWheelGeometry', () => {
  it('centers one active category under the pointer', () => {
    expect(getWheelGeometry(['quiz'], 'quiz')).toEqual({
      gradientStartDeg: -180,
      sliceSizeDeg: 360,
      fullRotationDeg: 1440,
      reducedRotationDeg: 0,
      slices: [{ category: 'quiz', centerDeg: 0 }],
    });
  });

  it('positions two labels at the center of their halves', () => {
    expect(getWheelGeometry(['mission', 'quiz'], 'quiz')).toEqual({
      gradientStartDeg: -90,
      sliceSizeDeg: 180,
      fullRotationDeg: 1260,
      reducedRotationDeg: -180,
      slices: [
        { category: 'mission', centerDeg: 0 },
        { category: 'quiz', centerDeg: 180 },
      ],
    });
  });

  it.each([
    ['prize', 1440, 0],
    ['quiz', 1320, -120],
    ['mission', 1200, -240],
  ] as const)('stops the selected third %s beneath the pointer', (selected, full, reduced) => {
    expect(getWheelGeometry(['prize', 'quiz', 'mission'], selected)).toEqual({
      gradientStartDeg: -60,
      sliceSizeDeg: 120,
      fullRotationDeg: full,
      reducedRotationDeg: reduced,
      slices: [
        { category: 'prize', centerDeg: 0 },
        { category: 'quiz', centerDeg: 120 },
        { category: 'mission', centerDeg: 240 },
      ],
    });
  });
});
