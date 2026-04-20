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
  test('returns a page size that matches the signage aspect ratio with no extra page height', () => {
    const page = getPdfPageSize(255.118, 367.087);

    expect(page.height).toBeCloseTo(297, 4);
    expect(page.width).toBeCloseTo(206.409, 4);
  });
});
