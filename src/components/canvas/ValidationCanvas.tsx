import React from 'react'
import {
  useDroppable,
  useDraggable,
  DragOverlay,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Box,
  Typography,
  Card,
  CardContent,
  IconButton,
  Chip,
  Tooltip,
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import DragIndicatorIcon from '@mui/icons-material/DragIndicator'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'
import { useValidationStore, CanvasBlock } from '../../store/validationStore'
import { TOOLBAR_ITEMS } from '../toolbar/ValidationToolbar'

function getItemMeta(type: string) {
  return TOOLBAR_ITEMS.find((i) => i.type === type)
}

interface SortableBlockProps {
  block: CanvasBlock
  isSelected: boolean
  onSelect: () => void
  onRemove: () => void
}

function SortableBlock({ block, isSelected, onSelect, onRemove }: SortableBlockProps) {
  const meta = getItemMeta(block.type)
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  }

  return (
    <Box ref={setNodeRef} style={style} sx={{ mb: 1 }}>
      <Card
        onClick={onSelect}
        sx={{
          border: `2px solid ${isSelected ? meta?.color || '#1976d2' : 'transparent'}`,
          borderRadius: 2,
          cursor: 'pointer',
          bgcolor: isSelected ? `${meta?.color}10` : 'background.paper',
          boxShadow: isSelected ? 3 : 1,
          transition: 'all 0.15s ease',
          '&:hover': { boxShadow: 2, bgcolor: `${meta?.color}08` },
        }}
      >
        <CardContent sx={{ py: 1, px: 1.5, '&:last-child': { pb: 1 } }}>
          <Box display="flex" alignItems="center" gap={1}>
            {/* Drag handle */}
            <Box
              {...attributes}
              {...listeners}
              sx={{
                cursor: 'grab',
                color: 'text.disabled',
                display: 'flex',
                alignItems: 'center',
                '&:active': { cursor: 'grabbing' },
              }}
            >
              <DragIndicatorIcon fontSize="small" />
            </Box>

            {/* Icon */}
            <Box sx={{ color: meta?.color || '#666', display: 'flex', alignItems: 'center' }}>
              {meta?.icon}
            </Box>

            {/* Label */}
            <Box flex={1}>
              <Typography variant="body2" fontWeight={600} fontSize={13}>
                {block.label}
              </Typography>
              <Typography variant="caption" color="text.secondary" fontSize={11}>
                {meta?.description}
              </Typography>
            </Box>

            {/* Status chip */}
            <Chip
              label="Active"
              size="small"
              sx={{
                bgcolor: `${meta?.color}20`,
                color: meta?.color,
                fontWeight: 600,
                fontSize: 10,
                height: 20,
              }}
            />

            {/* Remove button */}
            <Tooltip title="Remove from canvas">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation()
                  onRemove()
                }}
                sx={{ color: 'text.disabled', '&:hover': { color: 'error.main' } }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}

// Overlay card shown while dragging from toolbar
export function DragOverlayCard({ type }: { type: string }) {
  const meta = getItemMeta(type)
  if (!meta) return null
  return (
    <Card
      sx={{
        border: `2px solid ${meta.color}`,
        borderRadius: 2,
        boxShadow: 8,
        minWidth: 280,
        opacity: 0.9,
      }}
    >
      <CardContent sx={{ py: 1, px: 1.5, '&:last-child': { pb: 1 } }}>
        <Box display="flex" alignItems="center" gap={1}>
          <Box sx={{ color: meta.color, display: 'flex', alignItems: 'center' }}>{meta.icon}</Box>
          <Typography variant="body2" fontWeight={600} fontSize={13}>
            {meta.label}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  )
}

export function ValidationCanvas() {
  const canvasBlocks = useValidationStore((s) => s.canvasBlocks)
  const selectedBlockId = useValidationStore((s) => s.selectedBlockId)
  const setSelectedBlockId = useValidationStore((s) => s.setSelectedBlockId)
  const removeBlock = useValidationStore((s) => s.removeBlock)

  const { setNodeRef, isOver } = useDroppable({ id: 'canvas-drop-zone' })

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: '#f8f9fa',
        overflow: 'hidden',
      }}
    >
      {/* Canvas header */}
      <Box
        sx={{
          p: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <Typography variant="subtitle2" fontWeight={700} color="text.secondary" fontSize={11} textTransform="uppercase" letterSpacing={0.5}>
          Validation Canvas
        </Typography>
        <Typography variant="caption" color="text.disabled">
          {canvasBlocks.length === 0
            ? 'Drag validation blocks here to build your pipeline'
            : `${canvasBlocks.length} validation layer${canvasBlocks.length > 1 ? 's' : ''} configured`}
        </Typography>
      </Box>

      {/* Drop zone */}
      <Box
        ref={setNodeRef}
        sx={{
          flex: 1,
          overflowY: 'auto',
          p: 2,
          border: isOver ? '2px dashed #1976d2' : '2px dashed transparent',
          borderRadius: 2,
          m: 1,
          bgcolor: isOver ? '#e3f2fd' : 'transparent',
          transition: 'all 0.15s ease',
        }}
      >
        {canvasBlocks.length === 0 ? (
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            height="100%"
            gap={2}
            sx={{ minHeight: 300, opacity: 0.5 }}
          >
            <AddCircleOutlineIcon sx={{ fontSize: 64, color: 'text.disabled' }} />
            <Typography variant="h6" color="text.disabled" textAlign="center">
              Drop Validation Blocks Here
            </Typography>
            <Typography variant="body2" color="text.disabled" textAlign="center" maxWidth={300}>
              Drag blocks from the left panel to build your validation pipeline. Blocks can be
              reordered by dragging.
            </Typography>
          </Box>
        ) : (
          <SortableContext items={canvasBlocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            {canvasBlocks.map((block) => (
              <SortableBlock
                key={block.id}
                block={block}
                isSelected={selectedBlockId === block.id}
                onSelect={() =>
                  setSelectedBlockId(selectedBlockId === block.id ? null : block.id)
                }
                onRemove={() => removeBlock(block.id)}
              />
            ))}
          </SortableContext>
        )}
      </Box>
    </Box>
  )
}