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

export function normalizeAdvertiserAddress(value) {
  const normalized = value.trim().replace(/[\s:-]/g, '').toUpperCase();

  return /^[0-9A-F]{12}$/.test(normalized) ? normalized : '';
}

export function isValidAdvertiserAddress(value) {
  return Boolean(normalizeAdvertiserAddress(value));
}

export function normalizeAdvertisingSid(value) {
  const trimmed = value.trim();

  if (/^\d+$/.test(trimmed)) {
    const decimalValue = Number.parseInt(trimmed, 10);

    if (decimalValue >= 0 && decimalValue <= 15) {
      return decimalValue.toString(16).toUpperCase().padStart(2, '0');
    }
  }

  const normalized = trimmed.replace(/^(0x)/i, '').toUpperCase();

  return /^[0-9A-F]{1,2}$/.test(normalized)
    && Number.parseInt(normalized, 16) <= 0x0F
    ? normalized.padStart(2, '0')
    : '';
}

export function isValidAdvertisingSid(value) {
  return Boolean(normalizeAdvertisingSid(value));
}

export function normalizePaInterval(value) {
  const normalized = value.trim().replace(/^(0x)/i, '').toUpperCase();

  return /^[0-9A-F]{4}$/.test(normalized) ? normalized : '';
}

export function normalizeNumSubgroups(value) {
  const trimmed = value.trim();

  if (!/^\d+$/.test(trimmed)) {
    return '';
  }

  const parsed = Number.parseInt(trimmed, 10);

  return parsed >= 1 && parsed <= 31 ? parsed.toString(16).toUpperCase().padStart(2, '0') : '';
}

export function normalizeBroadcastCode(value) {
  return value.trim();
}

export function getQrPayload({
  qrMode = 'simple',
  broadcastName,
  broadcastId,
  advertiserAddress = '',
  advertiserAddressType = '0',
  advertisingSid = '',
  broadcastCode = '',
  paInterval = '',
  numSubgroups = '',
}) {
  const trimmedName = broadcastName.trim();
  const normalizedBroadcastId = normalizeBroadcastId(broadcastId);

  if (!trimmedName || !normalizedBroadcastId) {
    return '';
  }

  const encodedName = encodeBase64Utf8(trimmedName);
  const encodedBroadcastCode = normalizeBroadcastCode(broadcastCode)
    ? encodeBase64Utf8(normalizeBroadcastCode(broadcastCode))
    : '';

  if (qrMode === 'advanced') {
    const normalizedAdvertiserAddress = normalizeAdvertiserAddress(advertiserAddress);
    const normalizedAdvertisingSid = normalizeAdvertisingSid(advertisingSid);

    if (!normalizedAdvertiserAddress || !normalizedAdvertisingSid) {
      return '';
    }

    const payloadParts = [
      'BLUETOOTH:UUID:184F',
      `BN:${encodedName}`,
      `AT:${advertiserAddressType}`,
      `AD:${normalizedAdvertiserAddress}`,
      `AS:${normalizedAdvertisingSid}`,
      `BI:${normalizedBroadcastId}`,
    ];

    if (encodedBroadcastCode) {
      payloadParts.push(`BC:${encodedBroadcastCode}`);
    }

    const normalizedPaInterval = normalizePaInterval(paInterval);

    if (normalizedPaInterval) {
      payloadParts.push(`PI:${normalizedPaInterval}`);
    }

    const normalizedSubgroups = normalizeNumSubgroups(numSubgroups);

    if (normalizedSubgroups) {
      payloadParts.push(`NS:${normalizedSubgroups}`);
    }

    return `${payloadParts.join(';')};;`;
  }

  if (encodedBroadcastCode) {
    return `BLUETOOTH:UUID:184F;BN:${encodedName};BI:${normalizedBroadcastId};BC:${encodedBroadcastCode};;`;
  }

  return `BLUETOOTH:UUID:184F;BN:${encodedName};BI:${normalizedBroadcastId};;`;
}
