import { getContainedDimensions, getPdfPageSize } from './exporters';

describe('getContainedDimensions', () => {
  test('preserves aspect ratio when fitting into a page box', () => {
    const fitted = getContainedDimensions(255.118, 367.087, 190, 277);

    expect(fitted.width).toBeCloseTo(190, 4);
    expect(fitted.height).toBeCloseTo(273.3893, 4);
  });

  test('uses height as the constraint when the source is wider', () => {
    const fitted = getContainedDimensions(400, 200, 100, 100);

    expect(fitted.width).toBeCloseTo(100, 4);
    expect(fitted.height).toBeCloseTo(50, 4);
  });
});

describe('getPdfPageSize', () => {
  test('returns the exact millimetre dimensions for each supported print size', () => {
    expect(getPdfPageSize('a5')).toEqual({ width: 148, height: 210 });
    expect(getPdfPageSize('a4')).toEqual({ width: 210, height: 297 });
    expect(getPdfPageSize('a3')).toEqual({ width: 297, height: 420 });
  });
});
