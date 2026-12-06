import { spawn } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { platform } from 'node:os'

function isDirectory(path) {
  try { return statSync(path).isDirectory() } catch { return false }
}

export function revealPath(target, { reveal = false } = {}) {
  if (typeof target !== 'string' || target === '') return Promise.resolve({ ok: false, error: 'path is empty' })
  const kind = platform()
  let launch
  let args
  if (kind === 'win32') {
    launch = join(process.env.SystemRoot || 'C:\\Windows', 'explorer.exe')
    args = reveal && !isDirectory(target) ? ['/select,' + target] : [target]
  } else if (kind === 'darwin') {
    launch = 'open'
    args = reveal && !isDirectory(target) ? ['-R', target] : [target]
  } else {
    launch = 'xdg-open'
    args = [reveal && !isDirectory(target) ? dirname(target) : target]
  }
  return new Promise((resolve) => {
    let settled = false
    const done = (value) => {
      if (settled) return
      settled = true
      resolve(value)
    }
    try {
      const child = spawn(launch, args, { detached: true, stdio: 'ignore', windowsHide: true })
      child.once('error', (error) => done({ ok: false, error: error?.message || String(error), path: target }))
      child.once('spawn', () => {
        try { child.unref() } catch { /* noop */ }
        done({ ok: true, path: target, reveal })
      })
      setTimeout(() => done({ ok: true, path: target, reveal }), 3000).unref?.()
    } catch (error) {
      done({ ok: false, error: error?.message || String(error), path: target })
    }
  })
}

export function existingTarget(target) {
  if (existsSync(target)) return target
  const parent = dirname(target)
  return existsSync(parent) ? parent : null
}
