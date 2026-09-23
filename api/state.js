const allowedKeys = new Set(['reservations', 'change_requests'])

function sendJson(response, status, body) {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json')
  response.end(JSON.stringify(body))
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    return null
  }

  return { serviceKey, url: url.replace(/\/$/, '') }
}

async function readBody(request) {
  const chunks = []

  for await (const chunk of request) {
    chunks.push(chunk)
  }

  if (chunks.length === 0) {
    return {}
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

async function readState(config, key) {
  const response = await fetch(`${config.url}/rest/v1/easy_rent_state?key=eq.${encodeURIComponent(key)}&select=value`, {
    headers: {
      apikey: config.serviceKey,
      Authorization: `Bearer ${config.serviceKey}`,
    },
  })

  if (!response.ok) {
    throw new Error(`Supabase read failed: ${response.status}`)
  }

  const rows = await response.json()

  return rows[0]?.value ?? []
}

async function writeState(config, key, value) {
  const response = await fetch(`${config.url}/rest/v1/easy_rent_state?on_conflict=key`, {
    body: JSON.stringify([{ key, value, updated_at: new Date().toISOString() }]),
    headers: {
      apikey: config.serviceKey,
      Authorization: `Bearer ${config.serviceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates',
    },
    method: 'POST',
  })

  if (!response.ok) {
    throw new Error(`Supabase write failed: ${response.status}`)
  }
}

function assertAdmin(request) {
  const expectedPin = process.env.ADMIN_PIN || '9999'
  const receivedPin = request.headers['x-admin-pin']

  return receivedPin === expectedPin
}

export default async function handler(request, response) {
  const config = getSupabaseConfig()
  const key = request.query?.key

  if (!config) {
    sendJson(response, 503, { error: 'Database environment variables are not configured.' })
    return
  }

  if (!allowedKeys.has(key)) {
    sendJson(response, 400, { error: 'Invalid state key.' })
    return
  }

  try {
    if (request.method === 'GET') {
      sendJson(response, 200, { value: await readState(config, key) })
      return
    }

    if (request.method === 'PUT') {
      if (!assertAdmin(request)) {
        sendJson(response, 401, { error: 'Unauthorized.' })
        return
      }

      const body = await readBody(request)
      await writeState(config, key, Array.isArray(body.value) ? body.value : [])
      sendJson(response, 200, { ok: true })
      return
    }

    if (request.method === 'POST' && key === 'change_requests') {
      const body = await readBody(request)
      const nextRequest = body.value

      if (!nextRequest?.id) {
        sendJson(response, 400, { error: 'Invalid change request.' })
        return
      }

      const currentRequests = await readState(config, key)
      const alreadyExists = currentRequests.some((item) => item.id === nextRequest.id)

      if (!alreadyExists) {
        await writeState(config, key, [nextRequest, ...currentRequests])
      }

      sendJson(response, 200, { ok: true })
      return
    }

    sendJson(response, 405, { error: 'Method not allowed.' })
  } catch (error) {
    sendJson(response, 500, { error: error.message })
  }
}
