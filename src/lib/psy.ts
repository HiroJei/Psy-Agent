export async function executePaymentOnPsy(params: {
  identityId: string
  recipient: string
  amount: string
  token: string
  proof: string
}) {
  const baseUrl = process.env.PSY_API_URL
  const apiKey = process.env.PSY_API_KEY
  const rpcUrl = process.env.PSY_TESTNET_RPC

  if (!baseUrl || !apiKey || !rpcUrl) {
    return { ok: false, error: 'Missing PSY_API_URL / PSY_API_KEY / PSY_TESTNET_RPC' }
  }

  try {
    const res = await fetch(`${baseUrl}/payments/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        identity_id: params.identityId,
        recipient: params.recipient,
        amount: params.amount,
        token: params.token,
        proof: params.proof,
        rpc_url: rpcUrl
      })
    })
    if (!res.ok) {
      const text = await res.text()
      return { ok: false, error: text || `HTTP ${res.status}` }
    }
    const json = await res.json()
    return { ok: true, txHash: json.txHash || json.tx_hash || json.transactionHash }
  } catch (e: any) {
    return { ok: false, error: e?.message || 'PSY request failed' }
  }
}

