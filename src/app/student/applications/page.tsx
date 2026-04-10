'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/providers/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { Application } from '@/lib/types'
import { JOB_CATEGORIES, APPLICATION_STATUSES } from '@/lib/constants'
import { formatRelativeTime, formatPay } from '@/lib/utils'
import StatusBadge from '@/components/ui/StatusBadge'
import EmptyState from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import Link from 'next/link'
import { FileText, MapPin, Clock, ArrowRight } from 'lucide-react'

type FilterStatus = 'all' | 'pending' | 'accepted' | 'rejected'

export default function ApplicationsPage() {
  const { profile } = useAuth()
  const [applications, setApplications] = useState<Application[]>([])
  const [filter, setFilter] = useState<FilterStatus>('all')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    if (!profile) return

    const fetchApplications = async () => {
      const { data } = await supabase
        .from('applications')
        .select('*, job:jobs(*, host:profiles!jobs_host_id_fkey(*))')
        .eq('student_id', profile.id)
        .order('created_at', { ascending: false })

      setApplications((data as Application[]) || [])
      setLoading(false)
    }

    fetchApplications()
  }, [profile, supabase])

  if (loading) return <PageLoader />

  const filtered = filter === 'all'
    ? applications
    : applications.filter((app) => app.status === filter)

  const statusCounts = {
    all: applications.length,
    pending: applications.filter((a) => a.status === 'pending').length,
    accepted: applications.filter((a) => a.status === 'accepted').length,
    rejected: applications.filter((a) => a.status === 'rejected').length,
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">My Applications</h1>
        <p className="text-gray-400">Track the status of your job applications</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'pending', 'accepted', 'rejected'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all flex items-center gap-2 ${
              filter === status
                ? 'bg-violet-500/20 text-violet-400 border-violet-500/30'
                : 'bg-gray-800/50 text-gray-400 border-white/5 hover:border-white/10'
            }`}
          >
            {status === 'all' ? 'All' : APPLICATION_STATUSES[status].icon + ' ' + APPLICATION_STATUSES[status].label}
            <span className="px-1.5 py-0.5 rounded-md bg-white/5 text-xs">
              {statusCounts[status]}
            </span>
          </button>
        ))}
      </div>

      {/* Applications List */}
      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((app) => (
            <Link
              key={app.id}
              href={`/student/jobs/${app.job_id}`}
              className="group block bg-gray-900/50 border border-white/5 rounded-2xl p-5 hover:border-violet-500/30 hover:bg-gray-900/80 transition-all duration-300"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    {app.job && (
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border ${JOB_CATEGORIES[app.job.category].color}`}>
                        {JOB_CATEGORIES[app.job.category].emoji} {JOB_CATEGORIES[app.job.category].label}
                      </span>
                    )}
                  </div>
                  <h3 className="text-white font-semibold group-hover:text-violet-300 transition-colors line-clamp-1">
                    {app.job?.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-gray-500">
                    {app.job?.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {app.job.location}
                      </span>
                    )}
                    {app.job?.duration && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {app.job.duration}
                      </span>
                    )}
                    {app.job && (
                      <span className="text-violet-400 font-medium">
                        {formatPay(app.job.pay_amount, app.job.pay_type)}
                      </span>
                    )}
                  </div>
                  {app.message && (
                    <p className="text-gray-500 text-xs mt-2 line-clamp-1">&quot;{app.message}&quot;</p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <StatusBadge status={app.status} />
                  <span className="text-xs text-gray-600">{formatRelativeTime(app.created_at)}</span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                {app.job?.host && (
                  <span className="text-xs text-gray-500">
                    by <span className="text-gray-400">{app.job.host.full_name}</span>
                  </span>
                )}
                <span className="flex items-center gap-1 text-xs text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  View Job <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title={filter === 'all' ? 'No applications yet' : `No ${filter} applications`}
          description={filter === 'all' ? 'Start browsing jobs and apply to get started!' : 'Try a different filter'}
          icon={<FileText className="w-8 h-8" />}
          action={
            filter === 'all' ? (
              <Link
                href="/student/browse"
                className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-medium transition-all"
              >
                Browse Jobs
              </Link>
            ) : undefined
          }
        />
      )}
    </div>
  )
}
