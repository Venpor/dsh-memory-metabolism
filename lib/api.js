import { writeFileSync } from 'node:fs'
import { runAssistant, applyOperations } from './assistant.js'
import { join } from 'node:path'

const PREFIX = '/api/memory-metabolism'

function sendJson(response, status, value) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-cache',
  })
  response.end(JSON.stringify(value))
}

function readBody(request, limit = 1_048_576) {
  return new Promise((resolve, reject) => {
    let body = ''
    request.on('data', (chunk) => {
      body += chunk
      if (body.length > limit) {
        request.destroy()
        reject(new Error('request body too large'))
      }
    })
    request.on('error', reject)
    request.on('end', () => {
      if (body === '') return resolve({})
      try { resolve(JSON.parse(body)) } catch { reject(new Error('request body is not valid JSON')) }
    })
  })
}

function fromLoopback(request) {
  const address = request.socket?.remoteAddress || ''
  return address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1'
}

function guardRequest(request) {
  if (request.headers['x-memory-metabolism'] !== '1') return 'missing x-memory-metabolism header'
  if (request.method === 'POST') {
    const type = String(request.headers['content-type'] || '').toLowerCase()
    if (!type.startsWith('application/json')) return 'content-type must be application/json'
  }
  const origin = request.headers.origin
  if (typeof origin === 'string') {
    let parsed
    try { parsed = new URL(origin) } catch { return 'cross-origin request rejected' }
    const sameHost = parsed.host !== '' && parsed.host === request.headers.host
    const appScheme = parsed.protocol === 'dsh-app:' || parsed.protocol === 'app:'
    if (!sameHost && !appScheme) return 'cross-origin request rejected'
  }
  return undefined
}

function absoluteUrl(request) {
  const host = request.headers.host ?? 'localhost'
  const scheme = request.socket?.encrypted === true ? 'https' : 'http'
  try { return new URL(request.url ?? '/', scheme + '://' + host).href } catch { return scheme + '://localhost/' }
}

function admissionStatus(ctx, gateCtx, request) {
  const connection = (gateCtx ?? ctx).get?.('connection')
  if (connection === undefined || connection === null) return undefined
  try {
    const reject = connection.requestRejection
    if (typeof reject === 'function') {
      const status = reject.call(connection, request)
      return typeof status === 'number' ? status : undefined
    }
    const admit = connection.admit
    if (typeof admit === 'function') {
      const answer = admit.call(connection, {
        method: request.method ?? 'GET',
        headers: request.headers ?? {},
        socket: request.socket,
        url: absoluteUrl(request),
      })
      const status = answer?.rejection
      return typeof status === 'number' ? status : undefined
    }
  } catch {
    return 403
  }
  return undefined
}

function queryValue(url, key) {
  try {
    return new URL(url, 'http://localhost').searchParams.get(key) ?? undefined
  } catch {
    return undefined
  }
}

export function registerRoutes({ ctx, hostCtx, service, store, config }) {
  let gateCtx
  const gateScope = ctx.inject(['connection', 'connection.authentication'], (loginCtx) => {
    gateCtx = loginCtx
    return () => { if (gateCtx === loginCtx) gateCtx = undefined }
  })
  ctx.effect(() => () => {
    gateCtx = undefined
    void Promise.resolve(gateScope?.dispose?.()).catch(() => {})
  }, 'dsh-memory-metabolism: admission scope')

  const register = (path, handler) => ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: PREFIX + path,
    handler: async (request, response) => {
      try {
        const refused = admissionStatus(ctx, gateCtx, request)
        if (refused !== undefined) return sendJson(response, refused, { ok: false, error: 'refused by the host request gate' })
        if (gateCtx === undefined && !fromLoopback(request)) return sendJson(response, 403, { ok: false, error: 'loopback requests only' })
        const denied = guardRequest(request)
        if (denied !== undefined) return sendJson(response, 403, { ok: false, error: denied })
        return await handler(request, response)
      } catch (error) {
        return sendJson(response, 500, { ok: false, error: error?.message || String(error) })
      }
    },
  }))

  register('/status', async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return sendJson(response, 405, { ok: false, error: 'GET only' })
    return sendJson(response, 200, service.status())
  })

  register('/entries', async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return sendJson(response, 405, { ok: false, error: 'GET only' })
    const scope = queryValue(request.url, 'scope')
    const project = queryValue(request.url, 'project')
    const status = queryValue(request.url, 'status')
    const section = queryValue(request.url, 'section')
    return sendJson(response, 200, { ok: true, entries: service.read({ scope, project, status, section, limit: 500 }) })
  })

  register('/trace', async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return sendJson(response, 405, { ok: false, error: 'GET only' })
    return sendJson(response, 200, { ok: true, trace: service.trace() })
  })

  register('/write', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const body = await readBody(request)
    const result = await service.write({ ...body, source: 'user', explicit: true })
    if (!result.ok) return sendJson(response, 400, result)
    return sendJson(response, 200, result)
  })

  register('/update', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const body = await readBody(request)
    const result = await service.update(body)
    if (!result.ok) return sendJson(response, 400, result)
    return sendJson(response, 200, result)
  })

  register('/feedback', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const body = await readBody(request)
    const result = service.feedback(body)
    if (!result.ok) return sendJson(response, 400, result)
    return sendJson(response, 200, result)
  })

  register('/approve', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const body = await readBody(request)
    const result = service.approve(body)
    if (!result.ok) return sendJson(response, 400, result)
    return sendJson(response, 200, result)
  })

  register('/archive', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const body = await readBody(request)
    const result = await service.archive(body)
    if (!result.ok) return sendJson(response, 400, result)
    return sendJson(response, 200, result)
  })

  register('/consolidate', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    return sendJson(response, 200, service.consolidate())
  })

  register('/assistant', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const body = await readBody(request)
    const result = await runAssistant({
      ctx: hostCtx,
      service,
      config,
      message: body.message,
      document: body.document,
      project: body.project,
      history: body.history,
    })
    return sendJson(response, result.ok ? 200 : 400, result)
  })

  register('/assistant/apply', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const body = await readBody(request)
    const result = await applyOperations({
      service,
      operations: body.operations,
      defaultProject: body.project || service.status().lastProject || service.projectKey(undefined),
    })
    return sendJson(response, result.ok ? 200 : 400, result)
  })

  register('/import', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const body = await readBody(request)
    return sendJson(response, 200, await service.importLegacy(body))
  })

  register('/config', async (request, response) => {
    if (request.method === 'GET' || request.method === 'HEAD') {
      return sendJson(response, 200, { ok: true, config: service.status().config })
    }
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'GET or POST only' })
    const body = await readBody(request)
    const allowed = ['writeThreshold', 'candidateThreshold', 'maxInjectionChars', 'retrieveTopK', 'staleDays', 'archiveRetrievability', 'assistantMaxInputChars']
    const patch = {}
    for (const key of allowed) {
      if (body[key] === undefined) continue
      const value = Number(body[key])
      if (Number.isFinite(value)) patch[key] = value
    }
    if (typeof body.assistantModel === 'string') patch.assistantModel = body.assistantModel.trim()
    Object.assign(config, patch)
    writeFileSync(join(store.dirs.root, 'config.json'), JSON.stringify(config, null, 2) + '\n', 'utf8')
    return sendJson(response, 200, { ok: true, config: service.status().config })
  })
}