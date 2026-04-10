'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { isCollegeEmail } from '@/lib/utils'
import { APP_NAME, COLLEGE_DOMAIN, DEPARTMENTS } from '@/lib/constants'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Mail, Lock, User, ArrowRight, AlertCircle, Eye, EyeOff,
  GraduationCap, Briefcase, Building, Check,
} from 'lucide-react'

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '' as 'student' | 'host' | '',
    department: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1) // 1: role, 2: details
  const router = useRouter()
  const supabase = createClient()

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!isCollegeEmail(formData.email)) {
      setError(`Please use your college email (${COLLEGE_DOMAIN})`)
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    const { error: signUpError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          full_name: formData.full_name,
          role: formData.role,
          department: formData.department,
        },
      },
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    // Auto-login after signup
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: formData.email,
      password: formData.password,
    })

    if (signInError) {
      // Email confirmation might be required
      setError('Account created! Please check your email to verify your account, then sign in.')
      setLoading(false)
      return
    }

    router.push(formData.role === 'host' ? '/host/dashboard' : '/student/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4 hero-gradient grid-pattern">
      {/* Floating orbs */}
      <div className="fixed top-1/4 left-1/4 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl animate-float pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-float stagger-3 pointer-events-none" />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
            C
          </div>
          <span className="text-2xl font-bold text-white">{APP_NAME}</span>
        </Link>

        {/* Card */}
        <div className="bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          {step === 1 ? (
            <>
              <h1 className="text-2xl font-bold text-white mb-2">Join {APP_NAME}</h1>
              <p className="text-gray-400 mb-8">Choose how you want to use the platform</p>

              <div className="space-y-4">
                <button
                  onClick={() => {
                    updateField('role', 'student')
                    setStep(2)
                  }}
                  className="w-full group flex items-center gap-4 p-5 bg-gray-800/50 border border-white/10 rounded-2xl hover:border-violet-500/30 hover:bg-violet-500/5 transition-all duration-300 text-left"
                >
                  <div className="w-14 h-14 rounded-xl bg-violet-500/20 text-violet-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <GraduationCap className="w-7 h-7" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-semibold mb-1">I&apos;m a Student</h3>
                    <p className="text-sm text-gray-400">Browse and apply for campus jobs</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-600 group-hover:text-violet-400 group-hover:translate-x-1 transition-all" />
                </button>

                <button
                  onClick={() => {
                    updateField('role', 'host')
                    setStep(2)
                  }}
                  className="w-full group flex items-center gap-4 p-5 bg-gray-800/50 border border-white/10 rounded-2xl hover:border-amber-500/30 hover:bg-amber-500/5 transition-all duration-300 text-left"
                >
                  <div className="w-14 h-14 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Briefcase className="w-7 h-7" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-semibold mb-1">I&apos;m Staff / Faculty</h3>
                    <p className="text-sm text-gray-400">Post jobs and find student helpers</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-600 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-6">
                <button
                  onClick={() => setStep(1)}
                  className="text-gray-400 hover:text-white transition-colors text-sm"
                >
                  ← Back
                </button>
                <span className="text-white/10">|</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-violet-500/20 text-violet-400 capitalize">
                  {formData.role === 'student' ? <GraduationCap className="w-3.5 h-3.5" /> : <Briefcase className="w-3.5 h-3.5" />}
                  {formData.role}
                </span>
              </div>

              <h1 className="text-2xl font-bold text-white mb-2">Create your account</h1>
              <p className="text-gray-400 mb-6">Fill in your details to get started</p>

              {error && (
                <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-6">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="text"
                      value={formData.full_name}
                      onChange={(e) => updateField('full_name', e.target.value)}
                      placeholder="Enter your full name"
                      required
                      className="w-full pl-11 pr-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">College Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder={`yourname${COLLEGE_DOMAIN}`}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all"
                    />
                  </div>
                  <p className="text-xs text-gray-600 mt-1.5 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Must be a {COLLEGE_DOMAIN} email
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Department</label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <select
                      value={formData.department}
                      onChange={(e) => updateField('department', e.target.value)}
                      required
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
                  <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => updateField('password', e.target.value)}
                      placeholder="Min 6 characters"
                      required
                      minLength={6}
                      className="w-full pl-11 pr-11 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={(e) => updateField('confirmPassword', e.target.value)}
                      placeholder="Re-enter your password"
                      required
                      minLength={6}
                      className="w-full pl-11 pr-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-600/50 text-white rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/25 flex items-center justify-center gap-2 mt-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Create Account <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>

        <p className="text-center mt-6 text-gray-400 text-sm">
          Already have an account?{' '}
          <Link href="/login" className="text-violet-400 hover:text-violet-300 font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
