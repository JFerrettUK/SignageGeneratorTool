function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function getValidationState({ broadcastName, broadcastId, email }) {
  const trimmedBroadcastName = broadcastName.trim();
  const trimmedBroadcastId = broadcastId.trim();
  const trimmedEmail = email.trim();
  const hasValidEmail = !trimmedEmail || isValidEmail(trimmedEmail);

  return {
    errors: {
      broadcastName: trimmedBroadcastName
        ? ''
        : 'Broadcast name is required for custom signage and QR generation.',
      broadcastId: trimmedBroadcastId
        ? ''
        : 'Broadcast ID is required for QR generation and email delivery.',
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
        trimmedBroadcastName && trimmedBroadcastId
          ? 'QR generation is active and synced to the latest broadcast values.'
          : 'QR export requires both the broadcast name and broadcast ID.',
      send:
        trimmedBroadcastName && trimmedBroadcastId && trimmedEmail && hasValidEmail
          ? 'Send is enabled with a valid delivery email.'
          : 'Send requires broadcast name, broadcast ID, and a valid delivery email.',
    },
    canDownloadCustom: Boolean(trimmedBroadcastName),
    canDownloadQr: Boolean(trimmedBroadcastName && trimmedBroadcastId),
    canDownloadStandard: true,
    canSend: Boolean(
      trimmedBroadcastName && trimmedBroadcastId && trimmedEmail && hasValidEmail,
    ),
  };
}
