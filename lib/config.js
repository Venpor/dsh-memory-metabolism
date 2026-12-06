import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expandHome } from './shared/text.js'

export const DEFAULT_CONFIG = Object.freeze({
  enabled: true,
  dataDir: '~/.dsh/memory-metabolism',
  projectMap: [],
  writeThreshold: 0.65,
  candidateThreshold: 0.45,
  mergeSimilarity: 0.8,
  consolidateStability: 9,
  maxInjectionChars: 6000,
  retrieveTopK: 8,
  staleDays: 30,
  archiveRetrievability: 0.2,
  autoProject: true,
  globalNoForget: true,
  projectStorage: 'local',
  autoOrganize: false,
  autoOrganizeModel: '',
  autoOrganizeDelayMs: 2500,
  autoOrganizeMaxChars: 12000,
  autoOrganizeMinChars: 40,
  assistantModel: '',
  assistantMaxInputChars: 120000,
  chatHistoryChars: 24000,
  chatMaxRounds: 6,
})

export function normalizeConfig(input = {}) {
  const merged = { ...DEFAULT_CONFIG, ...(input ?? {}) }
  merged.dataDir = expandHome(String(merged.dataDir || DEFAULT_CONFIG.dataDir))
  merged.projectMap = (Array.isArray(merged.projectMap) ? merged.projectMap : []).map((item) => {
    if (!item || typeof item !== 'object') return item
    return { ...item, prefix: typeof item.prefix === 'string' ? expandHome(item.prefix) : item.prefix }
  })
  for (const key of ['writeThreshold', 'candidateThreshold', 'mergeSimilarity', 'archiveRetrievability']) {
    const value = Number(merged[key])
    merged[key] = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : DEFAULT_CONFIG[key]
  }
  for (const key of ['maxInjectionChars', 'retrieveTopK', 'staleDays', 'consolidateStability', 'assistantMaxInputChars', 'chatHistoryChars', 'chatMaxRounds', 'autoOrganizeDelayMs', 'autoOrganizeMaxChars', 'autoOrganizeMinChars']) {
    const value = Number(merged[key])
    merged[key] = Number.isFinite(value) && value > 0 ? Math.floor(value) : DEFAULT_CONFIG[key]
  }
  merged.globalNoForget = merged.globalNoForget !== false
  merged.projectStorage = merged.projectStorage === 'central' ? 'central' : 'local'
  merged.autoOrganize = merged.autoOrganize === true
  merged.autoOrganizeModel = typeof merged.autoOrganizeModel === 'string' ? merged.autoOrganizeModel : ''
  merged.assistantModel = typeof merged.assistantModel === 'string' ? merged.assistantModel : ''
  return merged
}

export function loadConfig(dataDir) {
  const file = join(dataDir, 'config.json')
  if (!existsSync(file)) return normalizeConfig({ dataDir })
  try {
    const doc = JSON.parse(readFileSync(file, 'utf8'))
    return normalizeConfig({ ...doc, dataDir })
  } catch {
    return normalizeConfig({ dataDir })
  }
}