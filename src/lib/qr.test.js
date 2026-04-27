import { getQrPayload, isValidBroadcastId, normalizeBroadcastId } from './qr';

describe('Auracast QR payloads', () => {
  test('normalizes broadcast IDs to uppercase hexadecimal', () => {
    expect(normalizeBroadcastId('de51e9')).toBe('DE51E9');
    expect(normalizeBroadcastId(' 0a1b2c ')).toBe('0A1B2C');
    expect(normalizeBroadcastId('de-51-e9')).toBe('');
    expect(normalizeBroadcastId('run.co.uk')).toBe('');
  });

  test('recognizes valid Auracast broadcast IDs', () => {
    expect(isValidBroadcastId('DE51E9')).toBe(true);
    expect(isValidBroadcastId('de51e9')).toBe(true);
    expect(isValidBroadcastId('AUR-2048')).toBe(false);
  });

  test('builds a Broadcast Audio URI payload', () => {
    expect(
      getQrPayload({
        broadcastName: 'Hockey',
        broadcastId: 'de51e9',
      }),
    ).toBe('BLUETOOTH:UUID:184F;BN:SG9ja2V5;BI:DE51E9;;');
  });

  test('requires both a broadcast name and a valid Auracast broadcast ID', () => {
    expect(
      getQrPayload({
        broadcastName: 'Hockey',
        broadcastId: 'not-valid',
      }),
    ).toBe('');

    expect(
      getQrPayload({
        broadcastName: '',
        broadcastId: 'DE51E9',
      }),
    ).toBe('');
  });
});
