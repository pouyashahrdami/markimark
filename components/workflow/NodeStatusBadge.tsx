/**
 * components/workflow/NodeStatusBadge.tsx
 *
 * Status badge showing node state: idle, running, complete, error, etc.
 */

import type { NodeStatus } from '@/types/workflow'

interface NodeStatusBadgeProps {
  status: NodeStatus
}

const STATUS_CONFIG: Record<
  NodeStatus,
  {
    icon: string
    label: string
    className: string
  }
> = {
  idle: {
    icon: '⭕',
    label: 'Waiting',
    className: 'bg-muted text-muted-foreground',
  },
  queued: {
    icon: '⏳',
    label: 'Queued',
    className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  },
  running: {
    icon: '🔄',
    label: 'Running',
    className: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 animate-pulse',
  },
  complete: {
    icon: '✅',
    label: 'Complete',
    className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  },
  error: {
    icon: '❌',
    label: 'Error',
    className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  },
  skipped: {
    icon: '⏭️',
    label: 'Skipped',
    className: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
  },
}

export function NodeStatusBadge({ status }: NodeStatusBadgeProps) {
  const config = STATUS_CONFIG[status]

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${config.className}`}>
      <span>{config.icon}</span>
      <span>{config.label}</span>
    </div>
  )
}
