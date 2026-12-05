function normalize(value) {
  return String(value ?? '').trim()
}

export function parseModel(value) {
  const raw = normalize(value)
  if (!raw) return null
  if (raw.includes('/')) {
    const [provider, ...rest] = raw.split('/')
    const model = rest.join('/')
    if (provider && model) return { provider, model }
  }
  return { provider: '', model: raw }
}

export async function listChatModels(ctx) {
  const providers = []
  if (typeof ctx?.llm?.listProviders !== 'function') return providers
  for (const provider of ctx.llm.listProviders() ?? []) {
    let models = []
    try {
      models = await ctx.llm.listModels(provider.id)
    } catch {
      models = []
    }
    providers.push({
      id: provider.id,
      name: provider.name || provider.id,
      models: (models ?? []).map((model) => ({ id: model.id, name: model.name || model.id })),
    })
  }
  return providers
}

export async function resolveChatModel(ctx, config, service) {
  const configured = parseModel(config?.assistantModel)
  if (configured?.provider && configured?.model) return configured
  if (configured?.model) {
    const name = configured.model
    for (const provider of await listChatModels(ctx)) {
      const match = provider.models.find((model) => model.id === name)
      if (match) return { provider: provider.id, model: match.id }
    }
  }
  const last = service?.lastModel?.()
  if (last?.provider && last?.model) return last
  for (const provider of await listChatModels(ctx)) {
    const match = provider.models.find((model) => !/embed|vision|image|speech|tts/i.test(model.id))
    if (match) return { provider: provider.id, model: match.id }
  }
  return null
}
