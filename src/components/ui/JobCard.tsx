import { Job } from '@/lib/types'
import { JOB_CATEGORIES } from '@/lib/constants'
import { formatPay, formatRelativeTime, isDeadlinePassed, formatDate } from '@/lib/utils'
import Link from 'next/link'
import { MapPin, Clock, Users, Calendar, ArrowRight } from 'lucide-react'

interface JobCardProps {
  job: Job
  basePath: string
  showHost?: boolean
}

export default function JobCard({ job, basePath, showHost }: JobCardProps) {
  const category = JOB_CATEGORIES[job.category]
  const deadlinePassed = isDeadlinePassed(job.deadline)
  const slotsAvailable = job.slots - job.slots_filled

  return (
    <Link
      href={`${basePath}/jobs/${job.id}`}
      className="group block bg-gray-900/50 border border-white/5 rounded-2xl p-5 hover:border-violet-500/30 hover:bg-gray-900/80 transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/5"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${category.color}`}>
              {category.emoji} {category.label}
            </span>
            {deadlinePassed && (
              <span className="px-2 py-0.5 rounded text-xs bg-red-500/20 text-red-400">Expired</span>
            )}
          </div>
          <h3 className="text-white font-semibold text-base group-hover:text-violet-300 transition-colors line-clamp-1">
            {job.title}
          </h3>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-violet-400 font-semibold text-sm">
            {formatPay(job.pay_amount, job.pay_type)}
          </p>
        </div>
      </div>

      <p className="text-gray-400 text-sm line-clamp-2 mb-4 leading-relaxed">{job.description}</p>

      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mb-4">
        {job.location && (
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" /> {job.location}
          </span>
        )}
        {job.duration && (
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {job.duration}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Users className="w-3.5 h-3.5" />
          {slotsAvailable > 0 ? `${slotsAvailable} slot${slotsAvailable > 1 ? 's' : ''} left` : 'Full'}
        </span>
        {job.deadline && (
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> {formatDate(job.deadline)}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-white/5">
        <div className="flex items-center gap-2">
          {showHost && job.host && (
            <span className="text-xs text-gray-500">
              by <span className="text-gray-400">{job.host.full_name}</span>
              {job.host.department && <span className="text-gray-600"> · {job.host.department}</span>}
            </span>
          )}
          {!showHost && (
            <span className="text-xs text-gray-600">
              {formatRelativeTime(job.created_at)}
            </span>
          )}
        </div>
        <span className="flex items-center gap-1 text-xs text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity">
          View Details <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </Link>
  )
}
