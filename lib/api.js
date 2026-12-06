import { writeFileSync } from 'node:fs'
import { listChatModels } from './chat/model.js'
import { runChatTurn } from './chat/agent.js'
import { join } from 'node:path'
import { previewProjections } from './preview.js'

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

function sendEvent(response, event) {
  try { response.write('data: ' + JSON.stringify(event) + '\n\n') } catch { /* client closed */ }
}

function startEventStream(response) {
  response.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache, no-transform',
    connection: 'keep-alive',
    'x-accel-buffering': 'no',
  })
  if (typeof response.flushHeaders === 'function') response.flushHeaders()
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

export function registerRoutes({ ctx, hostCtx, service, store, config, chatStore, organizer }) {
  const activeChats = new Map()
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
    return sendJson(response, 200, { ...service.status(), organizer: organizer?.status?.() || store.readOrganizer?.() || {} })
  })

  register('/diagnostics', async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return sendJson(response, 405, { ok: false, error: 'GET only' })
    const status = service.status()
    const project = queryValue(request.url, 'project') || status.lastProject || ''
    const preview = previewProjections({ store, config, projectKey: project, service })
    const trace = service.trace().filter((row) => row.kind === 'inject').slice(-8).reverse().map((row) => ({
      ...row,
      chars: Number.isFinite(row.chars) ? row.chars : (row.ids || []).reduce((sum, id) => sum + String(service.locate(id)?.text || '').length, 0),
    }))
    return sendJson(response, 200, {
      ok: true,
      project,
      status,
      paths: service.paths(project),
      preview,
      lastInjections: trace,
      organizer: organizer?.status?.() || store.readOrganizer?.() || {},
      errors: store.readErrors?.() || [],
    })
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

  register('/reference', async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return sendJson(response, 405, { ok: false, error: 'GET only' })
    const name = queryValue(request.url, 'name')
    if (!name) return sendJson(response, 400, { ok: false, error: 'name is required' })
    const result = service.reference(name)
    if (!result.ok) return sendJson(response, 404, result)
    return sendJson(response, 200, result)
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

  register('/reclassify', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const body = await readBody(request)
    const result = await service.reclassify(body)
    if (!result.ok) return sendJson(response, 400, result)
    return sendJson(response, 200, result)
  })

  register('/open', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const body = await readBody(request)
    const result = body.kind === 'reference'
      ? await service.openReference(body.name || body.project)
      : await service.openPath(body.kind, body.project)
    if (!result.ok) return sendJson(response, 400, result)
    return sendJson(response, 200, result)
  })

  register('/consolidate', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    return sendJson(response, 200, service.consolidate())
  })

  register('/chat/threads', async (request, response) => {
    if (!chatStore) return sendJson(response, 503, { ok: false, error: 'chat store is unavailable' })
    if (request.method === 'GET' || request.method === 'HEAD') {
      return sendJson(response, 200, { ok: true, threads: chatStore.list() })
    }
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'GET or POST only' })
    const body = await readBody(request)
    const project = body.project || service.status().lastProject || service.projectKey(undefined)
    const result = await chatStore.create({ title: body.title, project })
    return sendJson(response, result.ok ? 200 : 400, result)
  })

  register('/chat/thread', async (request, response) => {
    if (!chatStore) return sendJson(response, 503, { ok: false, error: 'chat store is unavailable' })
    const id = queryValue(request.url, 'id')
    if (!id) return sendJson(response, 400, { ok: false, error: 'id is required' })
    if (request.method === 'GET' || request.method === 'HEAD') {
      const thread = chatStore.get(id)
      return thread ? sendJson(response, 200, { ok: true, thread }) : sendJson(response, 404, { ok: false, error: 'thread not found' })
    }
    if (request.method === 'PATCH') {
      const body = await readBody(request)
      let result
      if (typeof body.title === 'string') result = await chatStore.rename(id, body.title)
      else if (typeof body.project === 'string') result = await chatStore.setProject(id, body.project)
      else return sendJson(response, 400, { ok: false, error: 'title or project is required' })
      return sendJson(response, result.ok ? 200 : 404, result)
    }
    if (request.method === 'DELETE') {
      const result = await chatStore.remove(id)
      return sendJson(response, result.ok ? 200 : 404, result)
    }
    return sendJson(response, 405, { ok: false, error: 'GET, PATCH or DELETE only' })
  })

  register('/chat/fork', async (request, response) => {
    if (!chatStore) return sendJson(response, 503, { ok: false, error: 'chat store is unavailable' })
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const id = queryValue(request.url, 'id')
    if (!id) return sendJson(response, 400, { ok: false, error: 'id is required' })
    const result = await chatStore.fork(id)
    return sendJson(response, result.ok ? 200 : 404, result)
  })

  register('/chat/models', async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return sendJson(response, 405, { ok: false, error: 'GET only' })
    const providers = await listChatModels(hostCtx)
    return sendJson(response, 200, { ok: true, providers, current: config.assistantModel || '' })
  })

  register('/chat/stop', async (request, response) => {
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const id = queryValue(request.url, 'id')
    const controller = id ? activeChats.get(id) : undefined
    if (controller) controller.abort()
    return sendJson(response, 200, { ok: true, stopped: Boolean(controller) })
  })

  register('/chat/message', async (request, response) => {
    if (!chatStore) return sendJson(response, 503, { ok: false, error: 'chat store is unavailable' })
    if (request.method !== 'POST') return sendJson(response, 405, { ok: false, error: 'POST only' })
    const id = queryValue(request.url, 'id')
    if (!id) return sendJson(response, 400, { ok: false, error: 'id is required' })
    const thread = chatStore.get(id)
    if (!thread) return sendJson(response, 404, { ok: false, error: 'thread not found' })
    if (activeChats.has(id)) return sendJson(response, 409, { ok: false, error: 'this conversation is already generating' })
    const body = await readBody(request, 2 * 1024 * 1024)
    const text = String(body.text ?? '').trim()
    const document = String(body.document ?? '')
    if (!text && !document) return sendJson(response, 400, { ok: false, error: 'message or document is required' })

    const controller = new AbortController()
    activeChats.set(id, controller)
    startEventStream(response)
    response.on('close', () => { if (!response.writableEnded) controller.abort() })
    let finished = false
    const finish = () => {
      if (finished) return
      finished = true
      activeChats.delete(id)
      sendEvent(response, { type: 'done' })
      try { response.end() } catch { /* client closed */ }
    }
    const timer = setInterval(() => {
      try { response.write(': ping\n\n') } catch { /* client closed */ }
    }, 15000)

    try {
      const result = await runChatTurn({
        ctx: hostCtx,
        service,
        config,
        chatStore,
        thread,
        text,
        document,
        documentName: body.name,
        signal: controller.signal,
        onEvent: (event) => sendEvent(response, event),
      })
      if (!result.ok) sendEvent(response, { type: 'error', message: result.error || 'chat failed' })
    } catch (error) {
      sendEvent(response, { type: 'error', message: error?.message || String(error) })
    } finally {
      clearInterval(timer)
      finish()
    }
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
    const allowed = ['writeThreshold', 'candidateThreshold', 'mergeSimilarity', 'consolidateStability', 'maxInjectionChars', 'retrieveTopK', 'staleDays', 'archiveRetrievability', 'assistantMaxInputChars', 'chatHistoryChars', 'chatMaxRounds', 'autoOrganizeDelayMs', 'autoOrganizeMaxChars', 'autoOrganizeMinChars']
    const patch = {}
    for (const key of allowed) {
      if (body[key] === undefined) continue
      const value = Number(body[key])
      if (Number.isFinite(value)) patch[key] = value
    }
    if (typeof body.assistantModel === 'string') patch.assistantModel = body.assistantModel.trim()
    if (typeof body.autoOrganizeModel === 'string') patch.autoOrganizeModel = body.autoOrganizeModel.trim()
    if (typeof body.autoOrganize === 'boolean') patch.autoOrganize = body.autoOrganize
    Object.assign(config, patch)
    writeFileSync(join(store.dirs.root, 'config.json'), JSON.stringify(config, null, 2) + '\n', 'utf8')
    return sendJson(response, 200, { ok: true, config: service.status().config })
  })
}