import { create } from 'zustand'

export type AggregateFunction = 'sum' | 'min' | 'max' | 'avg' | 'distinct_count'

export interface AggregateColumn {
  column: string
  functions: AggregateFunction[]
}

export interface FileFormat {
  file_type?: 'csv' | 'json' | 'jsonl'
  delimiter?: string
  enclosed_by?: string
  escape_char?: string | null
  has_header?: boolean
  skip_rows?: number
  null_values?: string[]
  encoding?: string
}

// Layer 11 — Data Type Validation
export interface DataTypeColumn {
  column: string
  expected_type: 'integer' | 'float' | 'string' | 'boolean' | 'date' | 'timestamp'
}

// Layer 12 — Enum Validation
export interface EnumColumn {
  column: string
  allowed_values: string[]
}

// Layer 13 — Range Validation
export interface RangeColumn {
  column: string
  min?: number
  max?: number
}

// Layer 14 — Regex Validation
export interface RegexColumn {
  column: string
  pattern: string
}

// Layer 16 — JSON Schema Validation
export interface JsonSchemaColumn {
  column: string
  required_keys: string[]
}

export interface ValidationConfig {
  project: string
  dataset: string
  table: string
  file_path: string
  file_format?: FileFormat
  primary_keys: string[]
  partition: {
    enabled: boolean
    column: string
    type: string
  }
  random_sample_size: number
  validation_layers: {
    metadata_validation: boolean
    row_count_validation: boolean
    primary_key_uniqueness: boolean
    aggregate_validation: boolean
    partition_validation: boolean
    hash_validation: boolean
    random_sampling: boolean
    column_distribution: boolean
    null_validation: boolean
    column_checksum: boolean
    datatype_validation: boolean
    enum_validation: boolean
    range_validation: boolean
    regex_validation: boolean
    duplicate_row_validation: boolean
    json_schema_validation: boolean
    non_negative_validation: boolean
  }
  aggregate_columns: AggregateColumn[]
  distribution_columns: string[]
  null_check_columns: string[]
  column_checksum_columns: string[]
  datatype_columns: DataTypeColumn[]
  enum_columns: EnumColumn[]
  range_columns: RangeColumn[]
  regex_columns: RegexColumn[]
  json_schema_columns: JsonSchemaColumn[]
  non_negative_columns: string[]
}

export type ValidationLayerType =
  | 'metadata_validation'
  | 'row_count_validation'
  | 'primary_key_uniqueness'
  | 'aggregate_validation'
  | 'partition_validation'
  | 'hash_validation'
  | 'random_sampling'
  | 'column_distribution'
  | 'null_validation'
  | 'column_checksum'
  | 'datatype_validation'
  | 'enum_validation'
  | 'range_validation'
  | 'regex_validation'
  | 'duplicate_row_validation'
  | 'json_schema_validation'
  | 'non_negative_validation'

export interface CanvasBlock {
  id: string
  type: ValidationLayerType
  label: string
}

export interface ValidationRun {
  run_id: string
  status: 'running' | 'completed' | 'failed'
  created_at: string
}

interface ValidationStore {
  config: ValidationConfig
  updateConfig: (updates: Partial<ValidationConfig>) => void
  updateValidationLayer: (layer: keyof ValidationConfig['validation_layers'], value: boolean) => void
  updatePartition: (updates: Partial<ValidationConfig['partition']>) => void
  updateFileFormat: (updates: Partial<FileFormat>) => void
  canvasBlocks: CanvasBlock[]
  addBlock: (block: CanvasBlock) => void
  removeBlock: (id: string) => void
  reorderBlocks: (activeId: string, overId: string) => void
  selectedBlockId: string | null
  setSelectedBlockId: (id: string | null) => void
  addAggregateColumn: (col: AggregateColumn) => void
  updateAggregateColumn: (index: number, col: AggregateColumn) => void
  removeAggregateColumn: (index: number) => void
  setDistributionColumns: (cols: string[]) => void
  setNullCheckColumns: (cols: string[]) => void
  setChecksumColumns: (cols: string[]) => void
  setPrimaryKeys: (keys: string[]) => void
  addDatatypeColumn: (col: DataTypeColumn) => void
  updateDatatypeColumn: (index: number, col: DataTypeColumn) => void
  removeDatatypeColumn: (index: number) => void
  addEnumColumn: (col: EnumColumn) => void
  updateEnumColumn: (index: number, col: EnumColumn) => void
  removeEnumColumn: (index: number) => void
  addRangeColumn: (col: RangeColumn) => void
  updateRangeColumn: (index: number, col: RangeColumn) => void
  removeRangeColumn: (index: number) => void
  addRegexColumn: (col: RegexColumn) => void
  updateRegexColumn: (index: number, col: RegexColumn) => void
  removeRegexColumn: (index: number) => void
  addJsonSchemaColumn: (col: JsonSchemaColumn) => void
  updateJsonSchemaColumn: (index: number, col: JsonSchemaColumn) => void
  removeJsonSchemaColumn: (index: number) => void
  setNonNegativeColumns: (cols: string[]) => void
  currentRunId: string | null
  setCurrentRunId: (id: string | null) => void
  currentConfigId: string | null
  setCurrentConfigId: (id: string | null) => void
  resetConfig: () => void
  loadConfig: (config: ValidationConfig, blocks: CanvasBlock[]) => void
}

const defaultConfig: ValidationConfig = {
  project: '',
  dataset: '',
  table: '',
  file_path: '',
  primary_keys: [],
  partition: { enabled: false, column: '', type: 'DATE' },
  random_sample_size: 100,
  validation_layers: {
    metadata_validation: false,
    row_count_validation: false,
    primary_key_uniqueness: false,
    aggregate_validation: false,
    partition_validation: false,
    hash_validation: false,
    random_sampling: false,
    column_distribution: false,
    null_validation: false,
    column_checksum: false,
    datatype_validation: false,
    enum_validation: false,
    range_validation: false,
    regex_validation: false,
    duplicate_row_validation: false,
    json_schema_validation: false,
    non_negative_validation: false,
  },
  aggregate_columns: [],
  distribution_columns: [],
  null_check_columns: [],
  column_checksum_columns: [],
  datatype_columns: [],
  enum_columns: [],
  range_columns: [],
  regex_columns: [],
  json_schema_columns: [],
  non_negative_columns: [],
}

export const useValidationStore = create<ValidationStore>((set) => ({
  config: { ...defaultConfig },
  canvasBlocks: [],
  selectedBlockId: null,
  currentRunId: null,
  currentConfigId: null,

  updateConfig: (updates) =>
    set((state) => ({ config: { ...state.config, ...updates } })),

  updateValidationLayer: (layer, value) =>
    set((state) => ({
      config: {
        ...state.config,
        validation_layers: { ...state.config.validation_layers, [layer]: value },
      },
    })),

  updatePartition: (updates) =>
    set((state) => ({
      config: { ...state.config, partition: { ...state.config.partition, ...updates } },
    })),

  updateFileFormat: (updates) =>
    set((state) => ({
      config: { ...state.config, file_format: { ...(state.config.file_format || {}), ...updates } },
    })),

  addBlock: (block) =>
    set((state) => {
      if (state.canvasBlocks.find((b) => b.type === block.type)) return state
      const newBlocks = [...state.canvasBlocks, block]
      const newLayers = { ...state.config.validation_layers, [block.type]: true }
      return { canvasBlocks: newBlocks, config: { ...state.config, validation_layers: newLayers } }
    }),

  removeBlock: (id) =>
    set((state) => {
      const block = state.canvasBlocks.find((b) => b.id === id)
      const newBlocks = state.canvasBlocks.filter((b) => b.id !== id)
      if (!block) return { canvasBlocks: newBlocks }
      const newLayers = { ...state.config.validation_layers, [block.type]: false }
      return {
        canvasBlocks: newBlocks,
        config: { ...state.config, validation_layers: newLayers },
        selectedBlockId: state.selectedBlockId === id ? null : state.selectedBlockId,
      }
    }),

  reorderBlocks: (activeId, overId) =>
    set((state) => {
      const oldIndex = state.canvasBlocks.findIndex((b) => b.id === activeId)
      const newIndex = state.canvasBlocks.findIndex((b) => b.id === overId)
      if (oldIndex === -1 || newIndex === -1) return state
      const newBlocks = [...state.canvasBlocks]
      const [moved] = newBlocks.splice(oldIndex, 1)
      newBlocks.splice(newIndex, 0, moved)
      return { canvasBlocks: newBlocks }
    }),

  setSelectedBlockId: (id) => set({ selectedBlockId: id }),

  addAggregateColumn: (col) =>
    set((state) => ({
      config: { ...state.config, aggregate_columns: [...state.config.aggregate_columns, col] },
    })),
  updateAggregateColumn: (index, col) =>
    set((state) => {
      const cols = [...state.config.aggregate_columns]
      cols[index] = col
      return { config: { ...state.config, aggregate_columns: cols } }
    }),
  removeAggregateColumn: (index) =>
    set((state) => ({
      config: { ...state.config, aggregate_columns: state.config.aggregate_columns.filter((_, i) => i !== index) },
    })),

  setDistributionColumns: (cols) =>
    set((state) => ({ config: { ...state.config, distribution_columns: cols } })),
  setNullCheckColumns: (cols) =>
    set((state) => ({ config: { ...state.config, null_check_columns: cols } })),
  setChecksumColumns: (cols) =>
    set((state) => ({ config: { ...state.config, column_checksum_columns: cols } })),
  setPrimaryKeys: (keys) =>
    set((state) => ({ config: { ...state.config, primary_keys: keys } })),

  // Layer 11
  addDatatypeColumn: (col) =>
    set((state) => ({
      config: { ...state.config, datatype_columns: [...state.config.datatype_columns, col] },
    })),
  updateDatatypeColumn: (index, col) =>
    set((state) => {
      const cols = [...state.config.datatype_columns]
      cols[index] = col
      return { config: { ...state.config, datatype_columns: cols } }
    }),
  removeDatatypeColumn: (index) =>
    set((state) => ({
      config: { ...state.config, datatype_columns: state.config.datatype_columns.filter((_, i) => i !== index) },
    })),

  // Layer 12
  addEnumColumn: (col) =>
    set((state) => ({
      config: { ...state.config, enum_columns: [...state.config.enum_columns, col] },
    })),
  updateEnumColumn: (index, col) =>
    set((state) => {
      const cols = [...state.config.enum_columns]
      cols[index] = col
      return { config: { ...state.config, enum_columns: cols } }
    }),
  removeEnumColumn: (index) =>
    set((state) => ({
      config: { ...state.config, enum_columns: state.config.enum_columns.filter((_, i) => i !== index) },
    })),

  // Layer 13
  addRangeColumn: (col) =>
    set((state) => ({
      config: { ...state.config, range_columns: [...state.config.range_columns, col] },
    })),
  updateRangeColumn: (index, col) =>
    set((state) => {
      const cols = [...state.config.range_columns]
      cols[index] = col
      return { config: { ...state.config, range_columns: cols } }
    }),
  removeRangeColumn: (index) =>
    set((state) => ({
      config: { ...state.config, range_columns: state.config.range_columns.filter((_, i) => i !== index) },
    })),

  // Layer 14
  addRegexColumn: (col) =>
    set((state) => ({
      config: { ...state.config, regex_columns: [...state.config.regex_columns, col] },
    })),
  updateRegexColumn: (index, col) =>
    set((state) => {
      const cols = [...state.config.regex_columns]
      cols[index] = col
      return { config: { ...state.config, regex_columns: cols } }
    }),
  removeRegexColumn: (index) =>
    set((state) => ({
      config: { ...state.config, regex_columns: state.config.regex_columns.filter((_, i) => i !== index) },
    })),

  // Layer 16
  addJsonSchemaColumn: (col) =>
    set((state) => ({
      config: { ...state.config, json_schema_columns: [...state.config.json_schema_columns, col] },
    })),
  updateJsonSchemaColumn: (index, col) =>
    set((state) => {
      const cols = [...state.config.json_schema_columns]
      cols[index] = col
      return { config: { ...state.config, json_schema_columns: cols } }
    }),
  removeJsonSchemaColumn: (index) =>
    set((state) => ({
      config: {
        ...state.config,
        json_schema_columns: state.config.json_schema_columns.filter((_, i) => i !== index),
      },
    })),

  // Layer 17
  setNonNegativeColumns: (cols) =>
    set((state) => ({ config: { ...state.config, non_negative_columns: cols } })),

  setCurrentRunId: (id) => set({ currentRunId: id }),
  setCurrentConfigId: (id) => set({ currentConfigId: id }),

  resetConfig: () =>
    set({ config: { ...defaultConfig }, canvasBlocks: [], selectedBlockId: null, currentConfigId: null }),

  loadConfig: (config, blocks) =>
    set({ config, canvasBlocks: blocks, selectedBlockId: null }),
}))