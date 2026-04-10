'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/providers/AuthProvider'
import { Job, Application } from '@/lib/types'
import { JOB_CATEGORIES, JOB_STATUSES } from '@/lib/constants'
import { formatPay, formatDate, formatRelativeTime, getInitials, isDeadlinePassed } from '@/lib/utils'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import Modal from '@/components/ui/Modal'
import {
  MapPin, Clock, Users, Calendar, DollarSign,
  ArrowLeft, Send, CheckCircle, XCircle, AlertCircle,
  User, Building,
} from 'lucide-react'

export default function JobDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { profile } = useAuth()
  const [job, setJob] = useState<Job | null>(null)
  const [existingApp, setExistingApp] = useState<Application | null>(null)
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [message, setMessage] = useState('')
  const [applying, setApplying] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const supabase = createClient()

  useEffect(() => {
    const fetchJob = async () => {
      const { data: jobData } = await supabase
        .from('jobs')
        .select('*, host:profiles!jobs_host_id_fkey(*)')
        .eq('id', params.id)
        .single()

      setJob(jobData as Job)

      // Check if student already applied
      if (profile) {
        const { data: appData } = await supabase
          .from('applications')
          .select('*')
          .eq('job_id', params.id)
          .eq('student_id', profile.id)
          .single()

        setExistingApp(appData as Application | null)
      }

      setLoading(false)
    }

    fetchJob()
  }, [params.id, profile, supabase])

  const handleApply = async () => {
    if (!profile || !job) return
    setApplying(true)
    setError('')

    const { error: insertError } = await supabase
      .from('applications')
      .insert({
        job_id: job.id,
        student_id: profile.id,
        message,
      })

    if (insertError) {
      setError(insertError.message)
      setApplying(false)
      return
    }

    // Create notification for host
    await supabase.from('notifications').insert({
      user_id: job.host_id,
      title: 'New Application',
      message: `${profile.full_name} applied to "${job.title}"`,
      type: 'application_received',
      link: `/host/jobs/${job.id}`,
    })

    // Refresh application status
    const { data: appData } = await supabase
      .from('applications')
      .select('*')
      .eq('job_id', job.id)
      .eq('student_id', profile.id)
      .single()

    setExistingApp(appData as Application)
    setShowApplyModal(false)
    setApplying(false)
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
  const deadlinePassed = isDeadlinePassed(job.deadline)
  const slotsAvailable = job.slots - job.slots_filled
  const canApply = job.status === 'open' && !deadlinePassed && slotsAvailable > 0 && !existingApp

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1 text-sm text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className="bg-gray-900/50 border border-white/5 rounded-2xl p-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${category.color}`}>
                {category.emoji} {category.label}
              </span>
              <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border ${statusConfig.color}`}>
                {statusConfig.label}
              </span>
              {deadlinePassed && (
                <span className="px-2.5 py-1 rounded-lg text-xs bg-red-500/20 text-red-400 border border-red-500/30">
                  Deadline Passed
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-4">{job.title}</h1>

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
                <Users className="w-4 h-4 text-gray-500" /> {slotsAvailable} of {job.slots} slots open
              </span>
              {job.deadline && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-gray-500" /> Deadline: {formatDate(job.deadline)}
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="bg-gray-900/50 border border-white/5 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Job Description</h2>
            <div className="text-gray-300 leading-relaxed whitespace-pre-wrap text-sm">
              {job.description}
            </div>
          </div>

          {/* Posted by */}
          {job.host && (
            <div className="bg-gray-900/50 border border-white/5 rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Posted By</h2>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-semibold">
                  {getInitials(job.host.full_name)}
                </div>
                <div>
                  <p className="text-white font-medium">{job.host.full_name}</p>
                  <div className="flex items-center gap-3 text-sm text-gray-400 mt-0.5">
                    {job.host.department && (
                      <span className="flex items-center gap-1">
                        <Building className="w-3.5 h-3.5" /> {job.host.department}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5" /> {job.host.role}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-600 mt-3">
                Posted {formatRelativeTime(job.created_at)}
              </p>
            </div>
          )}
        </div>

        {/* Sidebar - Apply */}
        <div className="space-y-4">
          <div className="bg-gray-900/50 border border-white/5 rounded-2xl p-6 sticky top-20">
            <div className="text-center mb-4">
              <p className="text-2xl font-bold text-violet-400">
                {formatPay(job.pay_amount, job.pay_type)}
              </p>
              <p className="text-xs text-gray-500 mt-1">{job.pay_type === 'hourly' ? 'per hour' : job.pay_type === 'volunteer' ? '' : 'fixed pay'}</p>
            </div>

            {existingApp ? (
              <div className="space-y-3">
                <div className={`flex items-center gap-2 p-3 rounded-xl text-sm ${
                  existingApp.status === 'accepted'
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                    : existingApp.status === 'rejected'
                    ? 'bg-red-500/10 border border-red-500/20 text-red-400'
                    : 'bg-yellow-500/10 border border-yellow-500/20 text-yellow-400'
                }`}>
                  {existingApp.status === 'accepted' ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : existingApp.status === 'rejected' ? (
                    <XCircle className="w-4 h-4" />
                  ) : (
                    <Clock className="w-4 h-4" />
                  )}
                  Application {existingApp.status}
                </div>
                <p className="text-xs text-gray-500 text-center">
                  Applied {formatRelativeTime(existingApp.created_at)}
                </p>
              </div>
            ) : canApply ? (
              <button
                onClick={() => setShowApplyModal(true)}
                className="w-full py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/25 flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Apply Now
              </button>
            ) : (
              <div className="flex items-center gap-2 p-3 rounded-xl text-sm bg-gray-800/50 text-gray-400">
                <AlertCircle className="w-4 h-4" />
                {deadlinePassed ? 'Deadline has passed' : slotsAvailable <= 0 ? 'All slots filled' : 'Not accepting applications'}
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-white/5 space-y-2 text-sm">
              <div className="flex justify-between text-gray-400">
                <span>Slots</span>
                <span className="text-white">{job.slots_filled}/{job.slots} filled</span>
              </div>
              <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-violet-500 rounded-full transition-all"
                  style={{ width: `${(job.slots_filled / job.slots) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <Modal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        title={`Apply to "${job.title}"`}
      >
        <div className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Why are you interested? <span className="text-gray-600">(optional)</span>
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell the host why you'd be a great fit..."
              rows={4}
              className="w-full px-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setShowApplyModal(false)}
              className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              disabled={applying}
              className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-600/50 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
            >
              {applying ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4" /> Submit
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
