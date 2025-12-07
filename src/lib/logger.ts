export function logEvent(event: string, data?: any) {
  try {
    const payload = { event, data, ts: new Date().toISOString() }
    console.log('[psy-autoagent]', JSON.stringify(payload))
  } catch (e) {}
}
