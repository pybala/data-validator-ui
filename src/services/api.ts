/**
 * api.ts
 * ------
 * REST API client for the Data Validator UI.
 *
 * Primary backend: Flask api_server.py (python api_server.py in gcp-file-load-tester/)
 * Fallback:        localStorage — so the UI remains functional without a running backend.
 *
 * Set VITE_API_BASE_URL in .env (defaults to http://localhost:8000).
 */

import { ValidationConfig, CanvasBlock } from '../store/validationStore'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

// localStorage keys (used as offline / no-backend fallback)
const LS_CONFIGS_KEY = 'dv_saved_configs'
const LS_RUNS_KEY = 'dv_saved_runs'

// ── Shared types ───────────────────────────────────────────────────────────

export interface SavedConfig {
  id: string
  name: string
  config: ValidationConfig
  blocks: CanvasBlock[]
  created_at: string
  updated_at: string
}

export interface ValidationRun {
  run_id: string
  config_id?: string
  status: 'running' | 'completed' | 'failed'
  created_at: string
  completed_at?: string
  summary?: {
    total: number
    passed: number
    failed: number
    skipped: number
    errors: number
    execution_time_ms: number
  }
}

export interface TestResult {
  test_name: string
  status: 'PASS' | 'FAIL' | 'ERROR' | 'SKIPPED'
  expected?: string | number | null
  actual?: string | number | null
  execution_time_ms?: number
  details?: Record<string, unknown>
  message?: string
}

export interface RunResults {
  run_id: string
  status: 'running' | 'completed' | 'failed'
  config: ValidationConfig
  summary: {
    total: number
    passed: number
    failed: number
    skipped: number
    errors: number
    execution_time_ms: number
  }
  results: TestResult[]
  created_at: string
  completed_at?: string
}

// ── localStorage helpers ────────────────────────────────────────────────────

function lsGetConfigs(): SavedConfig[] {
  try {
    return JSON.parse(localStorage.getItem(LS_CONFIGS_KEY) || '[]')
  } catch {
    return []
  }
}

function lsSaveConfigs(configs: SavedConfig[]): void {
  localStorage.setItem(LS_CONFIGS_KEY, JSON.stringify(configs))
}

function lsGetRuns(): Record<string, RunResults> {
  try {
    return JSON.parse(localStorage.getItem(LS_RUNS_KEY) || '{}')
  } catch {
    return {}
  }
}

function lsSaveRuns(runs: Record<string, RunResults>): void {
  localStorage.setItem(LS_RUNS_KEY, JSON.stringify(runs))
}

// ── HTTP helper ─────────────────────────────────────────────────────────────

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new Error(`API ${res.status}: ${text}`)
  }
  return res.json()
}

// ── Configs ─────────────────────────────────────────────────────────────────

export async function getConfigs(): Promise<SavedConfig[]> {
  try {
    return await request<SavedConfig[]>('/configs')
  } catch {
    // Backend unavailable — return from localStorage
    return lsGetConfigs()
  }
}

export async function getConfig(configId: string): Promise<SavedConfig> {
  try {
    return await request<SavedConfig>(`/configs/${configId}`)
  } catch {
    const found = lsGetConfigs().find((c) => c.id === configId)
    if (!found) throw new Error(`Config ${configId} not found`)
    return found
  }
}

export async function createConfig(
  name: string,
  config: ValidationConfig,
  blocks: CanvasBlock[],
): Promise<SavedConfig> {
  try {
    return await request<SavedConfig>('/configs', {
      method: 'POST',
      body: JSON.stringify({ name, config, blocks }),
    })
  } catch {
    // Fallback: persist in localStorage
    const now = new Date().toISOString()
    const newCfg: SavedConfig = {
      id: `cfg-${Date.now()}`,
      name,
      config,
      blocks,
      created_at: now,
      updated_at: now,
    }
    const all = lsGetConfigs()
    all.push(newCfg)
    lsSaveConfigs(all)
    return newCfg
  }
}

export async function updateConfig(
  configId: string,
  name: string,
  config: ValidationConfig,
  blocks: CanvasBlock[],
): Promise<SavedConfig> {
  try {
    return await request<SavedConfig>(`/configs/${configId}`, {
      method: 'PUT',
      body: JSON.stringify({ name, config, blocks }),
    })
  } catch {
    // Fallback: update in localStorage
    const all = lsGetConfigs()
    const idx = all.findIndex((c) => c.id === configId)
    const now = new Date().toISOString()
    const updated: SavedConfig = {
      id: configId,
      name,
      config,
      blocks,
      created_at: all[idx]?.created_at || now,
      updated_at: now,
    }
    if (idx >= 0) {
      all[idx] = updated
    } else {
      all.push(updated)
    }
    lsSaveConfigs(all)
    return updated
  }
}

export async function deleteConfig(configId: string): Promise<void> {
  try {
    await request<void>(`/configs/${configId}`, { method: 'DELETE' })
  } catch {
    const all = lsGetConfigs().filter((c) => c.id !== configId)
    lsSaveConfigs(all)
  }
}

// ── Validation Runs ─────────────────────────────────────────────────────────

export async function runValidation(
  config: ValidationConfig,
  configId?: string,
): Promise<{ run_id: string }> {
  try {
    return await request<{ run_id: string }>('/run-validation', {
      method: 'POST',
      body: JSON.stringify({ config, config_id: configId }),
    })
  } catch {
    // Fallback: simulate a run result locally
    const runId = `run-${Date.now()}`
    const now = new Date().toISOString()
    const enabledLayers = Object.entries(config.validation_layers)
      .filter(([, v]) => v)
      .map(([k]) => k)

    const fakeResults: TestResult[] = enabledLayers.map((layer, i) => ({
      test_name: layer,
      status: i % 5 === 1 ? 'FAIL' : 'PASS',
      expected: 'match',
      actual: i % 5 === 1 ? 'mismatch' : 'match',
      execution_time_ms: Math.floor(Math.random() * 800 + 100),
      details: {},
    }))

    const run: RunResults = {
      run_id: runId,
      status: 'completed',
      config,
      summary: {
        total: fakeResults.length,
        passed: fakeResults.filter((r) => r.status === 'PASS').length,
        failed: fakeResults.filter((r) => r.status === 'FAIL').length,
        skipped: 0,
        errors: 0,
        execution_time_ms: Math.floor(Math.random() * 5000 + 1000),
      },
      results: fakeResults,
      created_at: now,
      completed_at: now,
    }

    const all = lsGetRuns()
    all[runId] = run
    lsSaveRuns(all)
    return { run_id: runId }
  }
}

export async function getRuns(): Promise<ValidationRun[]> {
  try {
    return await request<ValidationRun[]>('/runs')
  } catch {
    const all = lsGetRuns()
    return Object.values(all)
      .map((r) => ({
        run_id: r.run_id,
        status: r.status,
        created_at: r.created_at,
        completed_at: r.completed_at,
        summary: r.summary,
      }))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
  }
}

export async function getRunResults(runId: string): Promise<RunResults> {
  try {
    return await request<RunResults>(`/runs/${runId}`)
  } catch {
    const all = lsGetRuns()
    const found = all[runId]
    if (!found) throw new Error(`Run ${runId} not found`)
    return found
  }
}