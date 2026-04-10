'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/providers/AuthProvider'
import { Job, Application } from '@/lib/types'
import { JOB_CATEGORIES, JOB_STATUSES, APPLICATION_STATUSES } from '@/lib/constants'
import { formatPay, formatDate, formatRelativeTime, getInitials } from '@/lib/utils'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import Modal from '@/components/ui/Modal'
import {
  MapPin, Clock, Users, Calendar, DollarSign,
  ArrowLeft, CheckCircle, XCircle, UserCheck, UserX,
  Edit, Trash2, AlertCircle, Building, Mail, Phone,
} from 'lucide-react'

export default function ManageJobPage() {
  const params = useParams()
  const router = useRouter()
  const { profile } = useAuth()
  const [job, setJob] = useState<Job | null>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const supabase = createClient()

  const fetchData = async () => {
    const { data: jobData } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', params.id)
      .single()

    const { data: appsData } = await supabase
      .from('applications')
      .select('*, student:profiles!applications_student_id_fkey(*)')
      .eq('job_id', params.id)
      .order('created_at', { ascending: false })

    setJob(jobData as Job)
    setApplications((appsData as Application[]) || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id])

  const handleApplicationAction = async (appId: string, action: 'accepted' | 'rejected') => {
    setActionLoading(appId)
    const app = applications.find((a) => a.id === appId)

    const { error } = await supabase
      .from('applications')
      .update({ status: action })
      .eq('id', appId)

    if (!error) {
      // Update slots_filled if accepting
      if (action === 'accepted' && job) {
        await supabase
          .from('jobs')
          .update({ slots_filled: job.slots_filled + 1 })
          .eq('id', job.id)
      }

      // Notify student
      if (app) {
        await supabase.from('notifications').insert({
          user_id: app.student_id,
          title: action === 'accepted' ? 'Application Accepted! 🎉' : 'Application Update',
          message: `Your application for "${job?.title}" has been ${action}`,
          type: `application_${action}`,
          link: `/student/jobs/${job?.id}`,
        })
      }

      await fetchData()
    }

    setActionLoading(null)
  }

  const handleStatusChange = async (newStatus: string) => {
    if (!job) return

    await supabase
      .from('jobs')
      .update({ status: newStatus })
      .eq('id', job.id)

    await fetchData()
  }

  const handleDelete = async () => {
    if (!job) return

    await supabase
      .from('jobs')
      .delete()
      .eq('id', job.id)

    router.push('/host/jobs')
  }

  if (loading) return <PageLoader />
  if (!job) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-semibold text-white mb-2">Job not found</h2>
        <button onClick={() => router.back()} className="text-violet-400 hover:text-violet-300 text-sm">
          ← Go back
        </button>
      </div>
    )
  }

  const category = JOB_CATEGORIES[job.category]
  const statusConfig = JOB_STATUSES[job.status]
  const filteredApps = statusFilter === 'all'
    ? applications
    : applications.filter((a) => a.status === statusFilter)

  return (
    <div className="max-w-5xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1 text-sm text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Jobs
      </button>

      {/* Job Header */}
      <div className="bg-gray-900/50 border border-white/5 rounded-2xl p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${category.color}`}>
                {category.emoji} {category.label}
              </span>
              <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border ${statusConfig.color}`}>
                {statusConfig.label}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white mb-3">{job.title}</h1>
            <div className="flex flex-wrap gap-4 text-sm text-gray-400">
              {job.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-gray-500" /> {job.location}
                </span>
              )}
              {job.duration && (
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-gray-500" /> {job.duration}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-gray-500" /> {formatPay(job.pay_amount, job.pay_type)}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-gray-500" /> {job.slots_filled}/{job.slots} filled
              </span>
              {job.deadline && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-gray-500" /> Deadline: {formatDate(job.deadline)}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <select
              value={job.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="px-3 py-2 bg-gray-800/50 border border-white/10 rounded-xl text-sm text-white focus:border-violet-500/50 transition-all"
            >
              <option value="open" className="bg-gray-900">Open</option>
              <option value="in_progress" className="bg-gray-900">In Progress</option>
              <option value="completed" className="bg-gray-900">Completed</option>
              <option value="closed" className="bg-gray-900">Closed</option>
            </select>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="p-2 rounded-xl text-red-400 hover:bg-red-500/10 border border-white/5 hover:border-red-500/30 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Description */}
        <div className="mt-4 pt-4 border-t border-white/5">
          <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{job.description}</p>
        </div>

        {/* Slots Progress */}
        <div className="mt-4 pt-4 border-t border-white/5">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">Slots filled</span>
            <span className="text-white font-medium">{job.slots_filled}/{job.slots}</span>
          </div>
          <div className="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.min((job.slots_filled / job.slots) * 100, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Applicants Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-xl font-bold text-white">
            Applicants <span className="text-gray-500 text-base font-normal">({applications.length})</span>
          </h2>

          {/* Filter */}
          <div className="flex gap-2">
            {(['all', 'pending', 'accepted', 'rejected'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  statusFilter === status
                    ? 'bg-violet-500/20 text-violet-400 border-violet-500/30'
                    : 'bg-gray-800/50 text-gray-400 border-white/5 hover:border-white/10'
                }`}
              >
                {status === 'all' ? 'All' : APPLICATION_STATUSES[status].label}
              </button>
            ))}
          </div>
        </div>

        {filteredApps.length > 0 ? (
          <div className="space-y-3">
            {filteredApps.map((app) => (
              <div
                key={app.id}
                className="bg-gray-900/50 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all"
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
                    {getInitials(app.student?.full_name || 'U')}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-white font-semibold">{app.student?.full_name}</h3>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border ${
                        APPLICATION_STATUSES[app.status].color
                      }`}>
                        {APPLICATION_STATUSES[app.status].icon} {APPLICATION_STATUSES[app.status].label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mb-2">
                      {app.student?.department && (
                        <span className="flex items-center gap-1">
                          <Building className="w-3.5 h-3.5" /> {app.student.department}
                        </span>
                      )}
                      {app.student?.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" /> {app.student.email}
                        </span>
                      )}
                      {app.student?.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" /> {app.student.phone}
                        </span>
                      )}
                    </div>

                    {app.message && (
                      <div className="mt-2 p-3 bg-gray-800/30 rounded-xl">
                        <p className="text-xs text-gray-500 mb-1">Message:</p>
                        <p className="text-sm text-gray-300">{app.message}</p>
                      </div>
                    )}

                    {app.student?.bio && (
                      <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                        <span className="font-medium">Bio:</span> {app.student.bio}
                      </p>
                    )}

                    <p className="text-xs text-gray-600 mt-2">
                      Applied {formatRelativeTime(app.created_at)}
                    </p>
                  </div>

                  {/* Actions */}
                  {app.status === 'pending' && (
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleApplicationAction(app.id, 'accepted')}
                        disabled={actionLoading === app.id}
                        className="flex items-center gap-1 px-3 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-xl text-sm font-medium transition-all border border-emerald-500/30"
                        title="Accept"
                      >
                        {actionLoading === app.id ? (
                          <div className="w-4 h-4 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" />
                        ) : (
                          <>
                            <UserCheck className="w-4 h-4" />
                            <span className="hidden sm:inline">Accept</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleApplicationAction(app.id, 'rejected')}
                        disabled={actionLoading === app.id}
                        className="flex items-center gap-1 px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-xl text-sm font-medium transition-all border border-red-500/30"
                        title="Reject"
                      >
                        <UserX className="w-4 h-4" />
                        <span className="hidden sm:inline">Reject</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-900/50 border border-white/5 rounded-2xl p-10 text-center">
            <Users className="w-10 h-10 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">
              {statusFilter === 'all' ? 'No applicants yet' : `No ${statusFilter} applications`}
            </p>
            <p className="text-gray-600 text-sm mt-1">
              {statusFilter === 'all' ? 'Applications will appear here when students apply' : 'Try a different filter'}
            </p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Job"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-400 font-medium text-sm">This action cannot be undone</p>
              <p className="text-red-400/70 text-sm mt-1">
                Deleting &quot;{job.title}&quot; will remove all associated applications and notifications.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowDeleteModal(false)}
              className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-semibold transition-all"
            >
              Delete Job
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
