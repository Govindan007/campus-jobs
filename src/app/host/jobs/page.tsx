'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/providers/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { Job, JobStatus } from '@/lib/types'
import { JOB_CATEGORIES, JOB_STATUSES } from '@/lib/constants'
import { formatRelativeTime, formatPay } from '@/lib/utils'
import EmptyState from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import Link from 'next/link'
import { Briefcase, PlusCircle, ArrowRight, Users, MapPin } from 'lucide-react'

export default function HostJobsPage() {
  const { profile } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [filter, setFilter] = useState<JobStatus | 'all'>('all')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    if (!profile) return

    const fetchJobs = async () => {
      const { data } = await supabase
        .from('jobs')
        .select('*')
        .eq('host_id', profile.id)
        .order('created_at', { ascending: false })

      setJobs((data as Job[]) || [])
      setLoading(false)
    }

    fetchJobs()
  }, [profile, supabase])

  if (loading) return <PageLoader />

  const filtered = filter === 'all' ? jobs : jobs.filter((j) => j.status === filter)

  const statusCounts = {
    all: jobs.length,
    open: jobs.filter((j) => j.status === 'open').length,
    in_progress: jobs.filter((j) => j.status === 'in_progress').length,
    completed: jobs.filter((j) => j.status === 'completed').length,
    closed: jobs.filter((j) => j.status === 'closed').length,
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">My Jobs</h1>
          <p className="text-gray-400">Manage all your job postings</p>
        </div>
        <Link
          href="/host/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-medium transition-all hover:shadow-lg hover:shadow-violet-500/25"
        >
          <PlusCircle className="w-4 h-4" /> New Job
        </Link>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'open', 'in_progress', 'completed', 'closed'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all flex items-center gap-2 ${
              filter === status
                ? 'bg-violet-500/20 text-violet-400 border-violet-500/30'
                : 'bg-gray-800/50 text-gray-400 border-white/5 hover:border-white/10'
            }`}
          >
            {status === 'all' ? 'All' : JOB_STATUSES[status].label}
            <span className="px-1.5 py-0.5 rounded-md bg-white/5 text-xs">
              {statusCounts[status]}
            </span>
          </button>
        ))}
      </div>

      {/* Jobs list */}
      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((job) => {
            const category = JOB_CATEGORIES[job.category]
            const statusConfig = JOB_STATUSES[job.status]
            return (
              <Link
                key={job.id}
                href={`/host/jobs/${job.id}`}
                className="group block bg-gray-900/50 border border-white/5 rounded-2xl p-5 hover:border-violet-500/30 hover:bg-gray-900/80 transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border ${category.color}`}>
                        {category.emoji} {category.label}
                      </span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${statusConfig.color}`}>
                        {statusConfig.label}
                      </span>
                    </div>
                    <h3 className="text-white font-semibold group-hover:text-violet-300 transition-colors line-clamp-1">
                      {job.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-gray-500">
                      {job.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {job.location}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> {job.slots_filled}/{job.slots} filled
                      </span>
                      <span className="text-violet-400 font-medium">
                        {formatPay(job.pay_amount, job.pay_type)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <span className="text-xs text-gray-600">{formatRelativeTime(job.created_at)}</span>
                    <span className="flex items-center gap-1 text-xs text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      Manage <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <EmptyState
          title={filter === 'all' ? 'No jobs posted yet' : `No ${filter.replace('_', ' ')} jobs`}
          description={filter === 'all' ? 'Create your first job posting' : 'Try a different filter'}
          icon={<Briefcase className="w-8 h-8" />}
          action={
            filter === 'all' ? (
              <Link
                href="/host/create"
                className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-medium transition-all"
              >
                Post a Job
              </Link>
            ) : undefined
          }
        />
      )}
    </div>
  )
}
