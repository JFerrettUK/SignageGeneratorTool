function wait(duration) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, duration);
  });
}

export async function sendSignageEmail(payload) {
  await wait(900);

  if (!payload.email || !payload.broadcastName || !payload.broadcastId) {
    throw new Error('Email payload is incomplete.');
  }

  return {
    status: 'queued',
    payload,
  };
}
