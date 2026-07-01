import { toJpeg } from 'html-to-image';
import { getContainedDimensions, getPdfPageSize, nodeToAssetDataUrl } from './exporters';

vi.mock('html-to-image', () => ({
  toJpeg: vi.fn(() => Promise.resolve('data:image/jpeg;base64,test')),
}));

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

describe('nodeToAssetDataUrl', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  test('exports with explicit Oxygen font embedding', async () => {
    const node = document.createElement('div');
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        text: () =>
          Promise.resolve(
            "@font-face{font-family:'Oxygen';src:url(https://fonts.gstatic.com/test.woff2) format('woff2');}",
          ),
      })
      .mockResolvedValueOnce({
        blob: () => Promise.resolve(new Blob(['font-data'], { type: 'font/woff2' })),
      });

    await nodeToAssetDataUrl(node);

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'https://fonts.googleapis.com/css2?family=Oxygen:wght@400;700&display=swap',
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'https://fonts.gstatic.com/test.woff2',
    );
    expect(toJpeg).toHaveBeenCalledWith(
      node,
      expect.objectContaining({
        pixelRatio: 4,
        quality: 1,
        backgroundColor: '#ffffff',
        cacheBust: true,
        fontEmbedCSS: expect.stringContaining('data:font/woff2;base64,'),
      }),
    );
  });
});
