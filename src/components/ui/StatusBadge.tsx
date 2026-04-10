import { APPLICATION_STATUSES } from '@/lib/constants'
import { ApplicationStatus } from '@/lib/types'

export default function StatusBadge({ status }: { status: ApplicationStatus }) {
  const config = APPLICATION_STATUSES[status]
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${config.color}`}>
      {config.icon} {config.label}
    </span>
  )
}
