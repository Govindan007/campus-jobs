import { JOB_CATEGORIES } from '@/lib/constants'
import { JobCategory } from '@/lib/types'

export default function CategoryBadge({ category }: { category: JobCategory }) {
  const config = JOB_CATEGORIES[category]
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${config.color}`}>
      {config.emoji} {config.label}
    </span>
  )
}
