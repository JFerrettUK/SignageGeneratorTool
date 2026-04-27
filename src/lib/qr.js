function encodeBase64Utf8(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary);
}

export function normalizeBroadcastId(value) {
  const normalized = value.trim().replace(/^(0x)/i, '').replace(/[\s:-]/g, '').toUpperCase();

  return /^[0-9A-F]{6}$/.test(normalized) ? normalized : '';
}

export function isValidBroadcastId(value) {
  return Boolean(normalizeBroadcastId(value));
}

export function getQrPayload({ broadcastName, broadcastId }) {
  const trimmedName = broadcastName.trim();
  const normalizedBroadcastId = normalizeBroadcastId(broadcastId);

  if (!trimmedName || !normalizedBroadcastId) {
    return '';
  }

  const encodedName = encodeBase64Utf8(trimmedName);

  return `BLUETOOTH:UUID:184F;BN:${encodedName};BI:${normalizedBroadcastId};;`;
}
