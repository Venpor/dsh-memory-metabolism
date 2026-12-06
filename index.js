import Schema from '@deepseek-ai/schemastery'
import { createStore } from './lib/store.js'
import { createService } from './lib/service.js'
import { loadConfig, normalizeConfig } from './lib/config.js'
import { registerTools } from './lib/tools.js'
import { registerContext } from './lib/context.js'
import { registerRoutes } from './lib/api.js'
import { createChatStore } from './lib/chat/store.js'
import { createAutoOrganizer } from './lib/organizer.js'

export const name = 'memory-metabolism'

export const inject = ['systemPrompt', 'tools', 'llm']

export const Config = Schema.object({
  enabled: Schema.boolean().default(true).description('Enable memory injection, tools and the console API.'),
  dataDir: Schema.string().default('~/.dsh/memory-metabolism').description('Where Markdown memory, references, backups and metadata live. Shared by every profile.'),
  projectMap: Schema.array(Schema.object({
    prefix: Schema.string(),
    pattern: Schema.string(),
    key: Schema.string(),
  })).default([]).description('Map workspace paths to stable project keys. The first matching prefix or regular expression wins.'),
  writeThreshold: Schema.number().default(0.65).description('Above this score a candidate is written directly.'),
  candidateThreshold: Schema.number().default(0.45).description('Between this and writeThreshold a candidate is stored but not injected.'),
  mergeSimilarity: Schema.number().default(0.8).description('Fold a near-duplicate write into an existing entry at or above this Jaccard similarity.'),
  consolidateStability: Schema.number().default(9).description('Promote a candidate to active when cross-session rehearsal raises FSRS stability S to this value.'),
  maxInjectionChars: Schema.number().default(6000).description('Per-file injection budget, in characters.'),
  retrieveTopK: Schema.number().default(8).description('How many entries to retrieve per query.'),
  staleDays: Schema.number().default(30).description('Soft stale window used by the console and diagnostics.'),
  archiveRetrievability: Schema.number().default(0.2).description('Archive low-importance entries below this retrievability.'),
  autoProject: Schema.boolean().default(true).description('Resolve the project key from the session cwd.'),
  projectStorage: Schema.string().default('local').description('local: project memory inside the project; central: legacy central shards.'),
  globalNoForget: Schema.boolean().default(true).description('User-level entries do not fade by default.'),
  autoOrganize: Schema.boolean().default(false).description('Opt-in background organizer. Off by default: the plugin only acts when a memory tool is called.'),
  autoOrganizeModel: Schema.string().default('').description('Provider/model for the background organizer. Empty = assistantModel.'),
  autoOrganizeDelayMs: Schema.number().default(2500).description('Quiet period before an auto-organizer run.'),
  autoOrganizeMaxChars: Schema.number().default(12000).description('Transcript budget for the auto organizer.'),
  autoOrganizeMinChars: Schema.number().default(40).description('Skip shorter requests.'),
  assistantModel: Schema.string().default('').description('Provider/model for the in-plugin memory chat. Empty = use the last session model, then the first available model.'),
  assistantMaxInputChars: Schema.number().default(120000).description('Maximum document size accepted by the memory chat.'),
  chatHistoryChars: Schema.number().default(24000).description('How much prior chat text to send back to the model.'),
  chatMaxRounds: Schema.number().default(6).description('Maximum tool-call rounds per chat turn.'),
})

function mergeConfig(config, dataDir) {
  const fileConfig = loadConfig(dataDir)
  const input = config && typeof config === 'object' ? config : {}
  return normalizeConfig({
    ...fileConfig,
    ...input,
    dataDir,
    projectMap: Array.isArray(input.projectMap) ? input.projectMap : fileConfig.projectMap,
  })
}

export function apply(ctx, config = {}) {
  const base = normalizeConfig(config)
  const resolved = mergeConfig(config, base.dataDir)
  const store = createStore(resolved.dataDir)
  store.ensure()
  const service = createService({ store, config: resolved })
  const chatStore = createChatStore(resolved.dataDir)
  chatStore.ensure()
  const organizer = createAutoOrganizer({ ctx, service, store, config: resolved })
  if (resolved.autoOrganize === true) {
    organizer.register()
    ctx.on('session/event', (session, event) => {
      if (event?.type === 'plan/mode' && session?.id) service.setPlanMode(session.id, event?.data?.active === true)
    })
  }

  registerTools({ ctx, service })
  registerContext({ ctx, service, store, config: resolved })

  ctx.inject(['webServer'], (webCtx) => {
    registerRoutes({ ctx: webCtx, hostCtx: ctx, service, store, config: resolved, chatStore, organizer })
  })
}