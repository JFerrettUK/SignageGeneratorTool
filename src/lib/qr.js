export function getQrPayload({ broadcastName, broadcastId }) {
  const trimmedName = broadcastName.trim();
  const trimmedId = broadcastId.trim();

  if (!trimmedName || !trimmedId) {
    return '';
  }

  const params = new URLSearchParams({
    broadcastName: trimmedName,
    broadcastId: trimmedId,
  });

  return `https://contacta.example/auracast?${params.toString()}`;
}
