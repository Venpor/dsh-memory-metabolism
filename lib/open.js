import { spawn } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { dirname } from 'node:path'
import { platform } from 'node:os'

function isDirectory(path) {
  try { return statSync(path).isDirectory() } catch { return false }
}

export function revealPath(target, { reveal = false } = {}) {
  if (typeof target !== 'string' || target === '') return { ok: false, error: 'path is empty' }
  const kind = platform()
  let launch
  let args
  if (kind === 'win32') {
    launch = 'explorer.exe'
    args = reveal && !isDirectory(target) ? ['/select,' + target] : [target]
  } else if (kind === 'darwin') {
    launch = 'open'
    args = reveal && !isDirectory(target) ? ['-R', target] : [target]
  } else {
    launch = 'xdg-open'
    args = [reveal && !isDirectory(target) ? dirname(target) : target]
  }
  try {
    const child = spawn(launch, args, { detached: true, stdio: 'ignore', windowsHide: true })
    child.on('error', () => { /* the caller still gets the path */ })
    child.unref()
    return { ok: true, path: target, reveal }
  } catch (error) {
    return { ok: false, error: error?.message || String(error), path: target }
  }
}

export function existingTarget(target) {
  if (existsSync(target)) return target
  const parent = dirname(target)
  return existsSync(parent) ? parent : null
}
