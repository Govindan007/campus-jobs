'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/providers/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { Job, Application, Notification } from '@/lib/types'
import { JOB_CATEGORIES } from '@/lib/constants'
import StatsCard from '@/components/ui/StatsCard'
import EmptyState from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import Link from 'next/link'
import {
  Briefcase, Users, CheckCircle, Clock, PlusCircle,
  ArrowRight, Bell, FileText,
} from 'lucide-react'
import { formatRelativeTime, getInitials } from '@/lib/utils'

export default function HostDashboard() {
  const { profile } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [recentApps, setRecentApps] = useState<Application[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [stats, setStats] = useState({ totalJobs: 0, openJobs: 0, totalApplicants: 0, accepted: 0 })
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    if (!profile) return

    const fetchData = async () => {
      // Fetch host's jobs
      const { data: jobsData } = await supabase
        .from('jobs')
        .select('*')
        .eq('host_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(5)

      // Fetch recent applications to host's jobs
      const { data: appsData } = await supabase
        .from('applications')
        .select('*, job:jobs!inner(*), student:profiles!applications_student_id_fkey(*)')
        .eq('job.host_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(5)

      // Fetch notifications
      const { data: notifs } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(5)

      // Get stats
      const { count: totalJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('host_id', profile.id)

      const { count: openJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('host_id', profile.id)
        .eq('status', 'open')

      // Count total applicants
      const { data: hostJobs } = await supabase
        .from('jobs')
        .select('id')
        .eq('host_id', profile.id)

      let totalApplicants = 0
      let accepted = 0
      if (hostJobs && hostJobs.length > 0) {
        const jobIds = hostJobs.map((j) => j.id)
        const { count: appCount } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true })
          .in('job_id', jobIds)

        const { count: acceptedCount } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true })
          .in('job_id', jobIds)
          .eq('status', 'accepted')

        totalApplicants = appCount || 0
        accepted = acceptedCount || 0
      }

      setJobs((jobsData as Job[]) || [])
      setRecentApps((appsData as Application[]) || [])
      setNotifications((notifs as Notification[]) || [])
      setStats({
        totalJobs: totalJobs || 0,
        openJobs: openJobs || 0,
        totalApplicants,
        accepted,
      })
      setLoading(false)
    }

    fetchData()
  }, [profile, supabase])

  if (loading) return <PageLoader />

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">
            Welcome back, {profile?.full_name?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-400">Manage your job postings and applicants</p>
        </div>
        <Link
          href="/host/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-medium transition-all hover:shadow-lg hover:shadow-violet-500/25"
        >
          <PlusCircle className="w-4 h-4" /> Post a Job
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Jobs"
          value={stats.totalJobs}
          icon={<Briefcase className="w-5 h-5" />}
          color="violet"
        />
        <StatsCard
          title="Open Jobs"
          value={stats.openJobs}
          icon={<Clock className="w-5 h-5" />}
          color="blue"
        />
        <StatsCard
          title="Total Applicants"
          value={stats.totalApplicants}
          icon={<Users className="w-5 h-5" />}
          color="amber"
        />
        <StatsCard
          title="Accepted"
          value={stats.accepted}
          icon={<CheckCircle className="w-5 h-5" />}
          color="emerald"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Jobs */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Your Recent Jobs</h2>
            <Link
              href="/host/jobs"
              className="flex items-center gap-1 text-sm text-violet-400 hover:text-violet-300 transition-colors"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {jobs.length > 0 ? (
            <div className="space-y-3">
              {jobs.map((job) => {
                const category = JOB_CATEGORIES[job.category]
                return (
                  <Link
                    key={job.id}
                    href={`/host/jobs/${job.id}`}
                    className="group block bg-gray-900/50 border border-white/5 rounded-2xl p-5 hover:border-violet-500/30 hover:bg-gray-900/80 transition-all duration-300"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border ${category.color}`}>
                            {category.emoji} {category.label}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            job.status === 'open' ? 'bg-emerald-500/20 text-emerald-400' :
                            job.status === 'closed' ? 'bg-red-500/20 text-red-400' :
                            'bg-blue-500/20 text-blue-400'
                          }`}>
                            {job.status}
                          </span>
                        </div>
                        <h3 className="text-white font-semibold group-hover:text-violet-300 transition-colors">
                          {job.title}
                        </h3>
                      </div>
                      <div className="text-right text-sm text-gray-400 flex-shrink-0">
                        <p>{job.slots_filled}/{job.slots} filled</p>
                        <p className="text-xs text-gray-600">{formatRelativeTime(job.created_at)}</p>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <EmptyState
              title="No jobs posted yet"
              description="Create your first job posting to start finding student helpers"
              icon={<Briefcase className="w-8 h-8" />}
              action={
                <Link
                  href="/host/create"
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-medium transition-all"
                >
                  Post a Job
                </Link>
              }
            />
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Notifications */}
          <div className="bg-gray-900/50 border border-white/5 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Bell className="w-4 h-4 text-violet-400" />
              Notifications
            </h3>
            {notifications.length > 0 ? (
              <div className="space-y-3">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-3 rounded-xl text-sm ${
                      notif.read ? 'bg-gray-800/30' : 'bg-violet-500/5 border border-violet-500/10'
                    }`}
                  >
                    <p className="text-gray-300 font-medium text-xs">{notif.title}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{notif.message}</p>
                    <p className="text-gray-600 text-xs mt-1">{formatRelativeTime(notif.created_at)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 text-sm">No notifications yet</p>
            )}
          </div>

          {/* Recent Applicants */}
          <div className="bg-gray-900/50 border border-white/5 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-violet-400" />
              Recent Applicants
            </h3>
            {recentApps.length > 0 ? (
              <div className="space-y-3">
                {recentApps.map((app) => (
                  <Link
                    key={app.id}
                    href={`/host/jobs/${app.job_id}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/30 hover:bg-gray-800/50 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                      {getInitials(app.student?.full_name || 'U')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-300 font-medium truncate">{app.student?.full_name}</p>
                      <p className="text-xs text-gray-500 truncate">{app.job?.title}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      app.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                      app.status === 'accepted' ? 'bg-emerald-500/20 text-emerald-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {app.status}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 text-sm">No applicants yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
