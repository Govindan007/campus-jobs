'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/providers/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { Job, Application, Notification } from '@/lib/types'
import StatsCard from '@/components/ui/StatsCard'
import JobCard from '@/components/ui/JobCard'
import StatusBadge from '@/components/ui/StatusBadge'
import EmptyState from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import Link from 'next/link'
import {
  Briefcase, FileText, CheckCircle, Clock, ArrowRight,
  Bell, Search,
} from 'lucide-react'
import { formatRelativeTime } from '@/lib/utils'

export default function StudentDashboard() {
  const { profile } = useAuth()
  const [recentJobs, setRecentJobs] = useState<Job[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [stats, setStats] = useState({ totalApplied: 0, accepted: 0, pending: 0, openJobs: 0 })
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    if (!profile) return

    const fetchData = async () => {
      // Fetch recent open jobs
      const { data: jobs } = await supabase
        .from('jobs')
        .select('*, host:profiles!jobs_host_id_fkey(*)')
        .eq('status', 'open')
        .order('created_at', { ascending: false })
        .limit(4)

      // Fetch user's applications with job details
      const { data: apps } = await supabase
        .from('applications')
        .select('*, job:jobs(*)')
        .eq('student_id', profile.id)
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
      const { count: totalApplied } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', profile.id)

      const { count: accepted } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', profile.id)
        .eq('status', 'accepted')

      const { count: pending } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', profile.id)
        .eq('status', 'pending')

      const { count: openJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'open')

      setRecentJobs((jobs as Job[]) || [])
      setApplications((apps as Application[]) || [])
      setNotifications((notifs as Notification[]) || [])
      setStats({
        totalApplied: totalApplied || 0,
        accepted: accepted || 0,
        pending: pending || 0,
        openJobs: openJobs || 0,
      })
      setLoading(false)
    }

    fetchData()
  }, [profile, supabase])

  if (loading) return <PageLoader />

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">
          Welcome back, {profile?.full_name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-400">Here&apos;s what&apos;s happening on campus</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Open Jobs"
          value={stats.openJobs}
          icon={<Briefcase className="w-5 h-5" />}
          color="violet"
        />
        <StatsCard
          title="Applications"
          value={stats.totalApplied}
          icon={<FileText className="w-5 h-5" />}
          color="blue"
        />
        <StatsCard
          title="Accepted"
          value={stats.accepted}
          icon={<CheckCircle className="w-5 h-5" />}
          color="emerald"
        />
        <StatsCard
          title="Pending"
          value={stats.pending}
          icon={<Clock className="w-5 h-5" />}
          color="amber"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Jobs */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Recent Job Openings</h2>
            <Link
              href="/student/browse"
              className="flex items-center gap-1 text-sm text-violet-400 hover:text-violet-300 transition-colors"
            >
              Browse all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {recentJobs.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {recentJobs.map((job) => (
                <JobCard key={job.id} job={job} basePath="/student" showHost />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No open jobs yet"
              description="Check back later for new opportunities"
              icon={<Search className="w-8 h-8" />}
            />
          )}
        </div>

        {/* Sidebar: Notifications + Recent Applications */}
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

          {/* Recent Applications */}
          <div className="bg-gray-900/50 border border-white/5 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-violet-400" />
              Recent Applications
            </h3>
            {applications.length > 0 ? (
              <div className="space-y-3">
                {applications.map((app) => (
                  <Link
                    key={app.id}
                    href={`/student/jobs/${app.job_id}`}
                    className="block p-3 rounded-xl bg-gray-800/30 hover:bg-gray-800/50 transition-colors"
                  >
                    <p className="text-gray-300 text-sm font-medium line-clamp-1">{app.job?.title}</p>
                    <div className="flex items-center justify-between mt-2">
                      <StatusBadge status={app.status} />
                      <span className="text-xs text-gray-600">{formatRelativeTime(app.created_at)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 text-sm">No applications yet</p>
            )}
            {applications.length > 0 && (
              <Link
                href="/student/applications"
                className="block mt-3 text-center text-xs text-violet-400 hover:text-violet-300 transition-colors"
              >
                View all applications →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
