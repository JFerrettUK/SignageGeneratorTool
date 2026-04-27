import { isValidBroadcastId } from './qr';

export function getValidationState({ broadcastName, broadcastId }) {
  const trimmedBroadcastName = broadcastName.trim();
  const trimmedBroadcastId = broadcastId.trim();
  const hasValidBroadcastId = isValidBroadcastId(trimmedBroadcastId);

  return {
    errors: {
      broadcastName: trimmedBroadcastName
        ? ''
        : 'Broadcast name is required for custom signage and QR generation.',
      broadcastId: !trimmedBroadcastId
        ? 'Broadcast ID is required for QR generation.'
        : hasValidBroadcastId
          ? ''
          : 'Enter the six-character hexadecimal Broadcast ID, for example DE51E9.',
    },
    canDownloadCustom: Boolean(trimmedBroadcastName),
    canDownloadQr: Boolean(trimmedBroadcastName && hasValidBroadcastId),
    canDownloadStandard: true,
  };
}
