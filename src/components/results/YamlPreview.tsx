import React, { useMemo } from 'react'
import Editor from '@monaco-editor/react'
import { Box, Typography, IconButton, Tooltip, Alert } from '@mui/material'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import DownloadIcon from '@mui/icons-material/Download'
import { useValidationStore } from '../../store/validationStore'
import { configToYaml } from '../../utils/yamlConverter'

export function YamlPreview() {
  const config = useValidationStore((s) => s.config)

  const yamlContent = useMemo(() => {
    try {
      return configToYaml(config)
    } catch (e) {
      return `# Error generating YAML: ${e}`
    }
  }, [config])

  const handleCopy = () => {
    navigator.clipboard.writeText(yamlContent)
  }

  const handleDownload = () => {
    const blob = new Blob([yamlContent], { type: 'text/yaml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'validation_config.yaml'
    a.click()
    URL.revokeObjectURL(url)
  }

  const isEmpty =
    !config.project && !config.dataset && !config.table

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#1e1e1e',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: 2,
          py: 0.75,
          bgcolor: '#252526',
          borderTop: '1px solid #333',
          gap: 1,
        }}
      >
        <Typography
          variant="caption"
          fontWeight={700}
          fontSize={11}
          textTransform="uppercase"
          letterSpacing={0.5}
          color="#ccc"
        >
          YAML Preview
        </Typography>
        <Typography variant="caption" color="#888" sx={{ flex: 1 }}>
          — validation_config.yaml
        </Typography>

        <Tooltip title="Copy YAML">
          <IconButton size="small" onClick={handleCopy} sx={{ color: '#ccc', '&:hover': { color: '#fff' } }}>
            <ContentCopyIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Download YAML">
          <IconButton size="small" onClick={handleDownload} sx={{ color: '#ccc', '&:hover': { color: '#fff' } }}>
            <DownloadIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Monaco Editor */}
      {isEmpty ? (
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          flex={1}
          sx={{ color: '#555' }}
        >
          <Typography variant="body2" color="#555" textAlign="center">
            Fill in BigQuery config and add validation blocks to see YAML
          </Typography>
        </Box>
      ) : (
        <Box flex={1} overflow="hidden">
          <Editor
            height="100%"
            language="yaml"
            value={yamlContent}
            theme="vs-dark"
            options={{
              readOnly: true,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              fontSize: 12,
              lineNumbers: 'on',
              wordWrap: 'on',
              folding: true,
              renderLineHighlight: 'none',
              scrollbar: { vertical: 'auto', horizontal: 'auto' },
            }}
          />
        </Box>
      )}
    </Box>
  )
}