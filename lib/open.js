import { spawn, execFile } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { platform } from 'node:os'
import { pathToFileURL } from 'node:url'

function isDirectory(path) {
  try { return statSync(path).isDirectory() } catch { return false }
}

const isWindows = platform() === 'win32'
const systemRoot = process.env.SystemRoot || 'C:\\Windows'
const powershell = isWindows
  ? join(systemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
  : null

function runPowerShell(script, timeout = 6000) {
  return new Promise((resolve) => {
    if (!powershell) return resolve('')
    try {
      const child = execFile(
        powershell,
        ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')],
        { windowsHide: true, timeout, maxBuffer: 1024 * 1024 },
        (error, stdout) => resolve(error ? '' : String(stdout || '').trim()),
      )
      child.on('error', () => resolve(''))
    } catch {
      resolve('')
    }
  })
}

function psQuote(value) {
  return String(value).replace(/'/g, "''")
}

function fileUrlFor(target) {
  return pathToFileURL(target).href
}

export async function findWindow(url) {
  const script = [
    "$ErrorActionPreference = 'SilentlyContinue'",
    '$sh = New-Object -ComObject Shell.Application',
    "$target = '" + psQuote(url) + "'",
    "$w = @($sh.Windows()) | Where-Object { (($_.LocationURL) -replace '/$', '') -ieq $target } | Select-Object -First 1",
    'if ($w) { [Console]::Out.Write([string]$w.HWND) }',
  ].join('\n')
  const output = await runPowerShell(script)
  const hwnd = Number.parseInt(output, 10)
  return Number.isFinite(hwnd) && hwnd > 0 ? hwnd : 0
}

export async function focusWindow(hwnd) {
  if (!hwnd) return false
  const script = [
    'Add-Type @\'',
    'using System;',
    'using System.Runtime.InteropServices;',
    'public class MmWindow {',
    '  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();',
    '  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);',
    '  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);',
    '  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, IntPtr pid);',
    '  [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();',
    '  [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint a, uint b, bool attach);',
    '  [DllImport("user32.dll")] public static extern void keybd_event(byte vk, byte scan, uint flags, UIntPtr extra);',
    '}',
    "\'@",
    '$h = [IntPtr]' + String(hwnd),
    '[MmWindow]::ShowWindow($h, 9) | Out-Null',
    '$fg = [MmWindow]::GetForegroundWindow()',
    '$ft = [MmWindow]::GetWindowThreadProcessId($fg, [IntPtr]::Zero)',
    '$mt = [MmWindow]::GetCurrentThreadId()',
    '$ok = $false',
    'if ($ft -and $mt -and $ft -ne $mt) {',
    '  [MmWindow]::AttachThreadInput($mt, $ft, $true) | Out-Null',
    '  $ok = [MmWindow]::SetForegroundWindow($h)',
    '  if (-not $ok) {',
    '    [MmWindow]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero)',
    '    [MmWindow]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)',
    '    $ok = [MmWindow]::SetForegroundWindow($h)',
    '  }',
    '  [MmWindow]::AttachThreadInput($mt, $ft, $false) | Out-Null',
    '} else {',
    '  $ok = [MmWindow]::SetForegroundWindow($h)',
    '}',
    'if ($ok) { [Console]::Out.Write("1") } else { [Console]::Out.Write("0") }',
  ].join('\n')
  const output = await runPowerShell(script)
  return output === '1'
}

const recentLaunches = new Map()

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function focusWhenReady(url) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const hwnd = await findWindow(url)
    if (hwnd) {
      await focusWindow(hwnd)
      return true
    }
    await delay(350)
  }
  return false
}

function launchExplorer(target, revealFile) {
  const launch = join(systemRoot, 'explorer.exe')
  const args = revealFile ? ['/select,' + target] : [target]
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
        done({ ok: true, path: target, reveal: revealFile })
      })
      setTimeout(() => done({ ok: true, path: target, reveal: revealFile }), 3000).unref?.()
    } catch (error) {
      done({ ok: false, error: error?.message || String(error), path: target })
    }
  })
}

async function revealWindows(target, reveal) {
  const revealFile = reveal && !isDirectory(target)
  const folder = revealFile ? dirname(target) : target
  const url = fileUrlFor(folder)

  // A folder that is already open should be brought back instead of duplicated.
  if (!revealFile) {
    const existing = await findWindow(url)
    if (existing) {
      const focused = await focusWindow(existing)
      return { ok: true, path: target, reveal, reused: true, focused }
    }
    const last = recentLaunches.get(url) || 0
    if (Date.now() - last < 1500) {
      return { ok: true, path: target, reveal, reused: true, pending: true }
    }
    recentLaunches.set(url, Date.now())
    setTimeout(() => recentLaunches.delete(url), 2500).unref?.()
  }

  const result = await launchExplorer(target, revealFile)
  if (result.ok && !revealFile) {
    void focusWhenReady(url)
  }
  return result
}

export function revealPath(target, { reveal = false } = {}) {
  if (typeof target !== 'string' || target === '') return Promise.resolve({ ok: false, error: 'path is empty' })
  if (isWindows) return revealWindows(target, reveal)
  const kind = platform()
  let launch
  let args
  if (kind === 'darwin') {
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
      const child = spawn(launch, args, { detached: true, stdio: 'ignore' })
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
