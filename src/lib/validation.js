import {
  isValidAdvertiserAddress,
  isValidAdvertisingSid,
  isValidBroadcastId,
  normalizeNumSubgroups,
  normalizePaInterval,
} from './qr';

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function getValidationState({
  qrMode,
  broadcastName,
  broadcastId,
  email,
  advertiserAddress,
  advertisingSid,
  paInterval,
  numSubgroups,
}) {
  const trimmedBroadcastName = broadcastName.trim();
  const trimmedBroadcastId = broadcastId.trim();
  const trimmedEmail = email.trim();
  const hasValidEmail = !trimmedEmail || isValidEmail(trimmedEmail);
  const hasValidBroadcastId = isValidBroadcastId(trimmedBroadcastId);
  const trimmedAdvertiserAddress = advertiserAddress.trim();
  const trimmedAdvertisingSid = advertisingSid.trim();
  const isAdvanced = qrMode === 'advanced';
  const hasValidAdvertiserAddress = isValidAdvertiserAddress(trimmedAdvertiserAddress);
  const hasValidAdvertisingSid = isValidAdvertisingSid(trimmedAdvertisingSid);
  const hasValidPaInterval = !paInterval.trim() || Boolean(normalizePaInterval(paInterval));
  const hasValidNumSubgroups =
    !numSubgroups.trim() || Boolean(normalizeNumSubgroups(numSubgroups));
  const hasValidQrFields = isAdvanced
    ? hasValidBroadcastId && hasValidAdvertiserAddress && hasValidAdvertisingSid
    : hasValidBroadcastId;

  return {
    errors: {
      broadcastName: trimmedBroadcastName
        ? ''
        : 'Broadcast name is required for custom signage and QR generation.',
      broadcastId: !trimmedBroadcastId
        ? 'Broadcast ID is required for QR generation and email delivery.'
        : hasValidBroadcastId
          ? ''
          : 'Enter the six-character hexadecimal Broadcast ID, for example DE51E9.',
      advertiserAddress: !isAdvanced
        ? ''
        : !trimmedAdvertiserAddress
          ? 'Advertiser address is required in Advanced setup.'
          : hasValidAdvertiserAddress
            ? ''
            : 'Enter the advertiser address as six hexadecimal byte pairs, for example AABBCC001122.',
      advertisingSid: !isAdvanced
        ? ''
        : !trimmedAdvertisingSid
          ? 'Advertising SID is required in Advanced setup.'
          : hasValidAdvertisingSid
            ? ''
            : 'Enter an Advertising SID from 0 to 15.',
      paInterval: hasValidPaInterval
        ? ''
        : 'Use a four-character hexadecimal PA Interval, for example FFFF.',
      numSubgroups: hasValidNumSubgroups
        ? ''
        : 'Enter a subgroup count from 1 to 31.',
      email:
        !trimmedEmail || hasValidEmail
          ? ''
          : 'Enter a valid email address for the send flow.',
    },
    requirements: {
      custom: trimmedBroadcastName
        ? 'Custom signage is ready to export.'
        : 'Custom signage export unlocks when a broadcast name is provided.',
      qr:
        trimmedBroadcastName && hasValidQrFields && hasValidPaInterval && hasValidNumSubgroups
          ? 'QR generation is active and synced to the latest broadcast values.'
          : isAdvanced
            ? 'QR export requires a broadcast name, a valid Broadcast ID, advertiser address, and Advertising SID in Advanced setup.'
            : 'QR export requires a broadcast name and a valid six-character hexadecimal Broadcast ID.',
      send:
        trimmedBroadcastName
        && hasValidQrFields
        && hasValidPaInterval
        && hasValidNumSubgroups
        && trimmedEmail
        && hasValidEmail
          ? 'Send is enabled with a valid delivery email.'
          : isAdvanced
            ? 'Send requires the full Advanced setup details and a valid delivery email.'
            : 'Send requires a broadcast name, a valid six-character hexadecimal Broadcast ID, and a valid delivery email.',
    },
    canDownloadCustom: Boolean(trimmedBroadcastName),
    canDownloadQr: Boolean(
      trimmedBroadcastName
      && hasValidQrFields
      && hasValidPaInterval
      && hasValidNumSubgroups,
    ),
    canDownloadStandard: true,
    canSend: Boolean(
      trimmedBroadcastName
      && hasValidQrFields
      && hasValidPaInterval
      && hasValidNumSubgroups
      && trimmedEmail
      && hasValidEmail,
    ),
  };
}
