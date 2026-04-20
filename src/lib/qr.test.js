import {
  getQrPayload,
  isValidAdvertiserAddress,
  isValidAdvertisingSid,
  isValidBroadcastId,
  normalizeAdvertiserAddress,
  normalizeAdvertisingSid,
  normalizeBroadcastId,
} from './qr';

describe('Auracast QR payloads', () => {
  test('normalizes broadcast IDs to uppercase hexadecimal', () => {
    expect(normalizeBroadcastId('de-51-e9')).toBe('DE51E9');
    expect(normalizeBroadcastId(' 0x0a1b2c ')).toBe('0A1B2C');
    expect(normalizeBroadcastId('run.co.uk')).toBe('');
  });

  test('recognizes valid Auracast broadcast IDs', () => {
    expect(isValidBroadcastId('DE51E9')).toBe(true);
    expect(isValidBroadcastId('de51e9')).toBe(true);
    expect(isValidBroadcastId('AUR-2048')).toBe(false);
  });

  test('normalizes advertiser address and advertising SID values', () => {
    expect(normalizeAdvertiserAddress('AA-BB-CC-00-11-22')).toBe('AABBCC001122');
    expect(normalizeAdvertisingSid('1')).toBe('01');
    expect(normalizeAdvertisingSid('0xF')).toBe('0F');
    expect(isValidAdvertiserAddress('AA:BB:CC:00:11:22')).toBe(true);
    expect(isValidAdvertisingSid('16')).toBe(false);
  });

  test('builds a Broadcast Audio URI payload', () => {
    expect(
      getQrPayload({
        broadcastName: 'Hockey',
        broadcastId: 'de-51-e9',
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

  test('builds an advanced BAU payload when Janos-style fields are present', () => {
    expect(
      getQrPayload({
        qrMode: 'advanced',
        broadcastName: 'Hockey',
        broadcastId: 'de51e9',
        advertiserAddress: 'AA-BB-CC-00-11-22',
        advertiserAddressType: '0',
        advertisingSid: '1',
        broadcastCode: 'FilmFlicsA1',
        paInterval: 'FFFF',
        numSubgroups: '1',
      }),
    ).toBe(
      'BLUETOOTH:UUID:184F;BN:SG9ja2V5;AT:0;AD:AABBCC001122;AS:01;BI:DE51E9;BC:RmlsbUZsaWNzQTE=;PI:FFFF;NS:01;;',
    );
  });
});
