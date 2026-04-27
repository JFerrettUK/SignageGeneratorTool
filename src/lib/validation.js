import { isValidBroadcastId } from './qr';

export function getValidationState({ broadcastName, broadcastId }) {
  const trimmedBroadcastName = broadcastName.trim();
  const trimmedBroadcastId = broadcastId.trim();
  const hasValidBroadcastNameLength = trimmedBroadcastName.length <= 16;
  const hasValidBroadcastId = isValidBroadcastId(trimmedBroadcastId);

  return {
    errors: {
      broadcastName: !trimmedBroadcastName
        ? 'Broadcast name is required for custom signage and QR generation.'
        : hasValidBroadcastNameLength
          ? ''
          : 'Broadcast name must be 16 characters or fewer.',
      broadcastId: !trimmedBroadcastId
        ? 'Broadcast ID is required for QR generation.'
        : hasValidBroadcastId
          ? ''
          : 'Enter the six-character hexadecimal Broadcast ID, for example DE51E9.',
    },
    canDownloadCustom: Boolean(trimmedBroadcastName && hasValidBroadcastNameLength),
    canDownloadQr: Boolean(trimmedBroadcastName && hasValidBroadcastNameLength && hasValidBroadcastId),
    canDownloadStandard: true,
  };
}
