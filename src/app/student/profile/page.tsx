'use client'

import { useState } from 'react'
import { useAuth } from '@/components/providers/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { DEPARTMENTS } from '@/lib/constants'
import { getInitials } from '@/lib/utils'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import {
  User, Mail, Building, Phone, FileText,
  Save, CheckCircle, AlertCircle,
} from 'lucide-react'

export default function StudentProfilePage() {
  const { profile, loading, refreshProfile } = useAuth()
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    department: profile?.department || '',
    phone: profile?.phone || '',
    bio: profile?.bio || '',
  })
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  // Update form when profile loads
  useState(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        department: profile.department || '',
        phone: profile.phone || '',
        bio: profile.bio || '',
      })
    }
  })

  if (loading) return <PageLoader />

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess(false)

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        full_name: formData.full_name,
        department: formData.department,
        phone: formData.phone,
        bio: formData.bio,
      })
      .eq('id', profile!.id)

    if (updateError) {
      setError(updateError.message)
    } else {
      setSuccess(true)
      await refreshProfile()
      setTimeout(() => setSuccess(false), 3000)
    }

    setSaving(false)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">Profile</h1>
        <p className="text-gray-400">Manage your account information</p>
      </div>

      {/* Profile Header */}
      <div className="bg-gray-900/50 border border-white/5 rounded-2xl p-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold">
          {getInitials(profile?.full_name || 'U')}
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">{profile?.full_name}</h2>
          <p className="text-sm text-gray-400">{profile?.email}</p>
          <span className="inline-block mt-1 px-2 py-0.5 text-xs rounded-full bg-violet-500/20 text-violet-400 capitalize">
            {profile?.role}
          </span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSave} className="bg-gray-900/50 border border-white/5 rounded-2xl p-6 space-y-5">
        {error && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
            <CheckCircle className="w-4 h-4" />
            Profile updated successfully!
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="email"
              value={profile?.email || ''}
              disabled
              className="w-full pl-11 pr-4 py-3 bg-gray-800/30 border border-white/5 rounded-xl text-gray-500 cursor-not-allowed"
            />
          </div>
          <p className="text-xs text-gray-600 mt-1">Email cannot be changed</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="w-full pl-11 pr-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Department</label>
          <div className="relative">
            <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <select
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full pl-11 pr-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all appearance-none"
            >
              <option value="" className="bg-gray-900">Select department</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept} className="bg-gray-900">{dept}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Phone</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="Your phone number"
              className="w-full pl-11 pr-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Bio</label>
          <div className="relative">
            <FileText className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Tell us about yourself, your skills, and interests..."
              rows={4}
              className="w-full pl-11 pr-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all resize-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-600/50 text-white rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/25 flex items-center justify-center gap-2"
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Save className="w-4 h-4" /> Save Changes
            </>
          )}
        </button>
      </form>
    </div>
  )
}
