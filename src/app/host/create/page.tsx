'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/providers/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { JOB_CATEGORIES } from '@/lib/constants'
import { JobCategory } from '@/lib/types'
import {
  FileText, MapPin, Clock, DollarSign, Users, Calendar,
  ArrowRight, AlertCircle, Sparkles,
} from 'lucide-react'

export default function CreateJobPage() {
  const { profile } = useAuth()
  const router = useRouter()
  const supabase = createClient()

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '' as JobCategory | '',
    pay_amount: '',
    pay_type: 'fixed' as 'fixed' | 'hourly' | 'volunteer',
    duration: '',
    location: '',
    slots: '1',
    deadline: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return
    setError('')

    if (!formData.category) {
      setError('Please select a job category')
      return
    }

    setLoading(true)

    const { data, error: insertError } = await supabase
      .from('jobs')
      .insert({
        host_id: profile.id,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        pay_amount: formData.pay_type === 'volunteer' ? 0 : parseFloat(formData.pay_amount) || 0,
        pay_type: formData.pay_type,
        duration: formData.duration,
        location: formData.location,
        slots: parseInt(formData.slots) || 1,
        deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null,
      })
      .select()
      .single()

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    router.push(`/host/jobs/${data.id}`)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1 flex items-center gap-2">
          <Sparkles className="w-7 h-7 text-violet-400" />
          Post a New Job
        </h1>
        <p className="text-gray-400">Create a job listing to find student helpers</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        {/* Title */}
        <div className="bg-gray-900/50 border border-white/5 rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Basic Info</h2>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Job Title *</label>
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                value={formData.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g., Help organizing lab equipment"
                required
                className="w-full pl-11 pr-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description *</label>
            <textarea
              value={formData.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Describe the work in detail — what the student will do, skills needed, etc."
              required
              rows={5}
              className="w-full px-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all resize-none"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Category *</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.entries(JOB_CATEGORIES).map(([key, value]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateField('category', key)}
                  className={`p-3 rounded-xl text-sm font-medium border transition-all text-left ${
                    formData.category === key
                      ? value.color + ' ring-1 ring-current'
                      : 'bg-gray-800/50 text-gray-400 border-white/5 hover:border-white/10'
                  }`}
                >
                  <span className="text-base">{value.emoji}</span>
                  <p className="mt-1 text-xs">{value.label}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Pay & Details */}
        <div className="bg-gray-900/50 border border-white/5 rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Pay & Details</h2>

          {/* Pay Type */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Pay Type *</label>
            <div className="flex gap-2">
              {[
                { value: 'fixed', label: 'Fixed Pay', desc: 'One-time payment' },
                { value: 'hourly', label: 'Hourly', desc: 'Per hour rate' },
                { value: 'volunteer', label: 'Volunteer', desc: 'No pay' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => updateField('pay_type', opt.value)}
                  className={`flex-1 p-3 rounded-xl text-sm font-medium border transition-all ${
                    formData.pay_type === opt.value
                      ? 'bg-violet-500/20 text-violet-400 border-violet-500/30'
                      : 'bg-gray-800/50 text-gray-400 border-white/5 hover:border-white/10'
                  }`}
                >
                  <p className="font-medium">{opt.label}</p>
                  <p className="text-xs opacity-60 mt-0.5">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Pay Amount (if not volunteer) */}
          {formData.pay_type !== 'volunteer' && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Pay Amount (₹) *
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="number"
                  value={formData.pay_amount}
                  onChange={(e) => updateField('pay_amount', e.target.value)}
                  placeholder={formData.pay_type === 'hourly' ? 'e.g., 100' : 'e.g., 500'}
                  required
                  min="0"
                  className="w-full pl-11 pr-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all"
                />
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Duration</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  value={formData.duration}
                  onChange={(e) => updateField('duration', e.target.value)}
                  placeholder="e.g., 2 hours, 1 week"
                  className="w-full pl-11 pr-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="e.g., CS Lab 2, Main Office"
                  className="w-full pl-11 pr-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all"
                />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Number of Slots *</label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="number"
                  value={formData.slots}
                  onChange={(e) => updateField('slots', e.target.value)}
                  min="1"
                  max="50"
                  required
                  className="w-full pl-11 pr-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Application Deadline</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="datetime-local"
                  value={formData.deadline}
                  onChange={(e) => updateField('deadline', e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-600/50 text-white rounded-xl font-semibold text-lg transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/25 flex items-center justify-center gap-2"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              Post Job <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </form>
    </div>
  )
}
