import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  Collapse,
  IconButton,
  Tooltip,
  LinearProgress,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import RefreshIcon from '@mui/icons-material/Refresh'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import ErrorIcon from '@mui/icons-material/Error'
import SkipNextIcon from '@mui/icons-material/SkipNext'
import { getRunResults, RunResults, TestResult, getRuns, ValidationRun } from '../services/api'

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { color: 'success' | 'error' | 'warning' | 'default'; icon: React.ReactNode; label: string }> = {
    PASS: { color: 'success', icon: <CheckCircleIcon fontSize="small" />, label: 'PASS' },
    FAIL: { color: 'error', icon: <CancelIcon fontSize="small" />, label: 'FAIL' },
    ERROR: { color: 'warning', icon: <ErrorIcon fontSize="small" />, label: 'ERROR' },
    SKIPPED: { color: 'default', icon: <SkipNextIcon fontSize="small" />, label: 'SKIPPED' },
  }
  const cfg = config[status] || config['SKIPPED']
  return (
    <Chip
      icon={cfg.icon as React.ReactElement}
      label={cfg.label}
      color={cfg.color}
      size="small"
      variant="filled"
      sx={{ fontWeight: 700, fontSize: 11 }}
    />
  )
}

function SummaryCard({ label, value, color }: { label: string; value: number | string; color: string }) {
  return (
    <Paper
      elevation={2}
      sx={{
        p: 2,
        textAlign: 'center',
        borderTop: `4px solid ${color}`,
        minWidth: 120,
        flex: 1,
      }}
    >
      <Typography variant="h4" fontWeight={700} color={color}>
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing={0.5}>
        {label}
      </Typography>
    </Paper>
  )
}

function ResultRow({ result }: { result: TestResult }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <>
      <TableRow
        sx={{
          cursor: 'pointer',
          '&:hover': { bgcolor: 'action.hover' },
          bgcolor: result.status === 'FAIL' ? '#fff5f5' : result.status === 'ERROR' ? '#fff8e1' : 'inherit',
        }}
        onClick={() => setExpanded(!expanded)}
      >
        <TableCell>
          <Box display="flex" alignItems="center" gap={1}>
            <StatusBadge status={result.status} />
            <Typography variant="body2" fontWeight={600} sx={{ fontFamily: 'monospace', fontSize: 12 }}>
              {result.test_name}
            </Typography>
          </Box>
        </TableCell>
        <TableCell>
          <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: 12, color: 'text.secondary' }}>
            {result.expected ?? '—'}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography
            variant="body2"
            sx={{
              fontFamily: 'monospace',
              fontSize: 12,
              color: result.status === 'FAIL' ? 'error.main' : 'text.secondary',
              fontWeight: result.status === 'FAIL' ? 700 : 400,
            }}
          >
            {result.actual ?? '—'}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="body2" fontSize={12} color="text.secondary">
            {result.execution_time_ms != null ? `${result.execution_time_ms} ms` : '—'}
          </Typography>
        </TableCell>
        <TableCell padding="checkbox">
          <IconButton size="small">
            {expanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
          </IconButton>
        </TableCell>
      </TableRow>
      {expanded && (
        <TableRow>
          <TableCell colSpan={5} sx={{ p: 0, borderBottom: 'none' }}>
            <Collapse in={expanded}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: '#f8f9fa',
                  borderLeft: '4px solid',
                  borderColor: result.status === 'FAIL' ? 'error.main' : result.status === 'ERROR' ? 'warning.main' : 'success.main',
                }}
              >
                {result.message && (
                  <Alert severity={result.status === 'FAIL' ? 'error' : 'warning'} sx={{ mb: 1 }}>
                    {result.message}
                  </Alert>
                )}
                {result.details && Object.keys(result.details).length > 0 && (
                  <Box
                    component="pre"
                    sx={{
                      m: 0,
                      p: 1.5,
                      bgcolor: '#1e1e1e',
                      color: '#d4d4d4',
                      borderRadius: 1,
                      fontSize: 12,
                      fontFamily: 'monospace',
                      overflow: 'auto',
                      maxHeight: 200,
                    }}
                  >
                    {JSON.stringify(result.details, null, 2)}
                  </Box>
                )}
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      )}
    </>
  )
}

function RunHistoryPage() {
  const navigate = useNavigate()
  const [runs, setRuns] = useState<ValidationRun[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getRuns().then(setRuns).finally(() => setLoading(false))
  }, [])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <AppBar position="static" elevation={1} sx={{ bgcolor: '#1565c0' }}>
        <Toolbar variant="dense">
          <IconButton color="inherit" onClick={() => navigate('/')} size="small" sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" fontWeight={700} fontSize={16}>
            🔍 Run History
          </Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ flex: 1, p: 3, overflow: 'auto' }}>
        {loading ? (
          <Box display="flex" justifyContent="center" pt={4}>
            <CircularProgress />
          </Box>
        ) : runs.length === 0 ? (
          <Alert severity="info">No validation runs found. Run a validation from the builder.</Alert>
        ) : (
          <TableContainer component={Paper} elevation={2}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.100' }}>
                  <TableCell><Typography variant="caption" fontWeight={700}>Run ID</Typography></TableCell>
                  <TableCell><Typography variant="caption" fontWeight={700}>Status</Typography></TableCell>
                  <TableCell><Typography variant="caption" fontWeight={700}>Started</Typography></TableCell>
                  <TableCell><Typography variant="caption" fontWeight={700}>Actions</Typography></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {runs.map((run) => (
                  <TableRow key={run.run_id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {run.run_id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={run.status.toUpperCase()} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontSize={12} color="text.secondary">
                        {new Date(run.created_at).toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Button size="small" onClick={() => navigate(`/runs/${run.run_id}`)}>
                        View Results
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    </Box>
  )
}

function SingleRunPage({ runId }: { runId: string }) {
  const navigate = useNavigate()
  const [results, setResults] = useState<RunResults | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchResults = () => {
    setLoading(true)
    setError(null)
    getRunResults(runId)
      .then(setResults)
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchResults()
  }, [runId])

  const passRate = results
    ? Math.round((results.summary.passed / (results.summary.total || 1)) * 100)
    : 0

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <AppBar position="static" elevation={1} sx={{ bgcolor: '#1565c0' }}>
        <Toolbar variant="dense" sx={{ gap: 1 }}>
          <IconButton color="inherit" onClick={() => navigate('/')} size="small">
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" fontWeight={700} fontSize={16} flex={1}>
            🔍 Validation Results
          </Typography>
          <Typography variant="caption" color="rgba(255,255,255,0.7)" sx={{ fontFamily: 'monospace' }}>
            {runId}
          </Typography>
          <Tooltip title="Refresh">
            <IconButton color="inherit" size="small" onClick={fetchResults}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Box sx={{ flex: 1, p: 3, overflow: 'auto', bgcolor: '#f8f9fa' }}>
        {loading && (
          <Box display="flex" justifyContent="center" pt={4}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {results && !loading && (
          <>
            {/* Summary Cards */}
            <Box display="flex" gap={2} mb={3} flexWrap="wrap">
              <SummaryCard label="Total Tests" value={results.summary.total} color="#1976d2" />
              <SummaryCard label="Passed" value={results.summary.passed} color="#388e3c" />
              <SummaryCard label="Failed" value={results.summary.failed} color="#d32f2f" />
              <SummaryCard label="Skipped" value={results.summary.skipped} color="#757575" />
              <SummaryCard label="Errors" value={results.summary.errors} color="#f57c00" />
              <SummaryCard
                label="Execution Time"
                value={`${(results.summary.execution_time_ms / 1000).toFixed(2)}s`}
                color="#7b1fa2"
              />
            </Box>

            {/* Pass Rate */}
            <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
              <Box display="flex" justifyContent="space-between" mb={0.5}>
                <Typography variant="body2" fontWeight={600}>
                  Pass Rate
                </Typography>
                <Typography variant="body2" fontWeight={700} color={passRate >= 80 ? 'success.main' : 'error.main'}>
                  {passRate}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={passRate}
                color={passRate >= 80 ? 'success' : 'error'}
                sx={{ height: 8, borderRadius: 4 }}
              />
            </Paper>

            {/* Target info */}
            <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
              <Typography variant="caption" fontWeight={700} color="text.secondary" textTransform="uppercase" letterSpacing={0.5}>
                Target
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', mt: 0.5 }}>
                {results.config.project}/{results.config.dataset}/{results.config.table}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                File: {results.config.file_path}
              </Typography>
            </Paper>

            {/* Results Table */}
            <Paper elevation={2}>
              <Box p={2} borderBottom="1px solid" borderColor="divider">
                <Typography variant="subtitle2" fontWeight={700}>
                  Test Results
                </Typography>
              </Box>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell><Typography variant="caption" fontWeight={700}>Test / Status</Typography></TableCell>
                      <TableCell><Typography variant="caption" fontWeight={700}>Expected</Typography></TableCell>
                      <TableCell><Typography variant="caption" fontWeight={700}>Actual</Typography></TableCell>
                      <TableCell><Typography variant="caption" fontWeight={700}>Duration</Typography></TableCell>
                      <TableCell padding="checkbox" />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {results.results.map((result, i) => (
                      <ResultRow key={i} result={result} />
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </>
        )}
      </Box>
    </Box>
  )
}

export function ValidationResultsPage() {
  const { runId } = useParams<{ runId?: string }>()

  if (!runId) {
    return <RunHistoryPage />
  }
  return <SingleRunPage runId={runId} />
}