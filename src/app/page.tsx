'use client'

import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { ArrowRight, Briefcase, Users, Shield, Clock, Sparkles, GraduationCap } from 'lucide-react'
import { COLLEGE_NAME, APP_NAME } from '@/lib/constants'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden hero-gradient grid-pattern">
        {/* Floating orbs */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-float stagger-3" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-500/8 rounded-full blur-3xl animate-glow" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center pt-20">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm font-medium mb-8 animate-slide-up">
            <Sparkles className="w-4 h-4" />
            Exclusively for {COLLEGE_NAME.split(' ').slice(0, 3).join(' ')}
          </div>

          {/* Heading */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6 animate-slide-up stagger-1">
            Your Campus.
            <br />
            <span className="gradient-text">Your Opportunities.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 animate-slide-up stagger-2 leading-relaxed">
            {APP_NAME} connects students with professors, lab staff, and office workers who need help — earn money, gain experience, and grow your skills without leaving campus.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up stagger-3">
            <Link
              href="/register"
              className="group px-8 py-4 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-semibold text-lg transition-all duration-300 hover:shadow-2xl hover:shadow-violet-500/25 flex items-center gap-2"
            >
              Get Started
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/login"
              className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white rounded-xl font-semibold text-lg border border-white/10 hover:border-white/20 transition-all duration-300"
            >
              Sign In
            </Link>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 sm:gap-16 mt-16 animate-slide-up stagger-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-white">100%</p>
              <p className="text-sm text-gray-500">Campus Verified</p>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div className="text-center">
              <p className="text-3xl font-bold text-white">Safe</p>
              <p className="text-sm text-gray-500">College Email Only</p>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div className="text-center">
              <p className="text-3xl font-bold text-white">Free</p>
              <p className="text-sm text-gray-500">For Everyone</p>
            </div>
          </div>
        </div>

        {/* Bottom gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-950 to-transparent" />
      </section>

      {/* How It Works */}
      <section className="py-24 px-4 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              How It Works
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Simple, fast, and completely within your campus community
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: <GraduationCap className="w-6 h-6" />,
                title: 'Sign Up with College Email',
                description: 'Register using your @adishankara.ac.in email. Students browse jobs, staff post opportunities.',
                color: 'from-violet-500/20 to-violet-600/5 border-violet-500/20',
                iconBg: 'bg-violet-500/20 text-violet-400',
              },
              {
                step: '02',
                icon: <Briefcase className="w-6 h-6" />,
                title: 'Post or Apply',
                description: 'Staff post tasks with details and pay. Students browse, filter, and apply with one click.',
                color: 'from-indigo-500/20 to-indigo-600/5 border-indigo-500/20',
                iconBg: 'bg-indigo-500/20 text-indigo-400',
              },
              {
                step: '03',
                icon: <Users className="w-6 h-6" />,
                title: 'Connect & Work',
                description: 'Hosts review applicants and select students. Track everything from your dashboard.',
                color: 'from-purple-500/20 to-purple-600/5 border-purple-500/20',
                iconBg: 'bg-purple-500/20 text-purple-400',
              },
            ].map((item, i) => (
              <div
                key={i}
                className={`bg-gradient-to-br ${item.color} border rounded-2xl p-8 hover:scale-[1.02] transition-all duration-300`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl ${item.iconBg} flex items-center justify-center`}>
                    {item.icon}
                  </div>
                  <span className="text-4xl font-bold text-white/10">{item.step}</span>
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{item.title}</h3>
                <p className="text-gray-400 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4 relative mesh-gradient">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Built for Campus Life
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Everything you need to find or offer campus work opportunities
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Shield className="w-5 h-5" />, title: 'Verified Users', desc: 'College email authentication ensures trust' },
              { icon: <Briefcase className="w-5 h-5" />, title: 'Diverse Jobs', desc: 'From lab work to events to tutoring' },
              { icon: <Clock className="w-5 h-5" />, title: 'Flexible Hours', desc: 'Part-time tasks that fit your schedule' },
              { icon: <Users className="w-5 h-5" />, title: 'Easy Management', desc: 'Dashboards for both hosts and students' },
            ].map((feature, i) => (
              <div
                key={i}
                className="group bg-gray-900/50 border border-white/5 rounded-2xl p-6 hover:border-violet-500/30 hover:bg-gray-900/80 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-violet-500/20 text-violet-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-white font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For Students & Hosts */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Students Card */}
            <div className="bg-gradient-to-br from-violet-500/10 to-indigo-500/5 border border-violet-500/20 rounded-2xl p-8 lg:p-10">
              <div className="w-14 h-14 rounded-2xl bg-violet-500/20 text-violet-400 flex items-center justify-center mb-6">
                <GraduationCap className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">For Students</h3>
              <ul className="space-y-3 text-gray-300 mb-8">
                {[
                  'Browse and search campus jobs',
                  'Apply with one click',
                  'Track application status in real-time',
                  'Build your campus work portfolio',
                  'Earn money between classes',
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-medium transition-all hover:shadow-lg hover:shadow-violet-500/25"
              >
                Join as Student <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Hosts Card */}
            <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/20 rounded-2xl p-8 lg:p-10">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-6">
                <Briefcase className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">For Staff & Faculty</h3>
              <ul className="space-y-3 text-gray-300 mb-8">
                {[
                  'Post jobs in minutes',
                  'Choose from categories like lab work, events, tutoring',
                  'Review and select applicants from your dashboard',
                  'Set pay, duration, and number of slots',
                  'Find reliable student help quickly',
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-medium transition-all hover:shadow-lg hover:shadow-amber-500/25"
              >
                Join as Staff <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 relative">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-gray-400 mb-10 text-lg">
            Join {APP_NAME} today and discover opportunities right inside your campus.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-4 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-semibold text-lg transition-all duration-300 hover:shadow-2xl hover:shadow-violet-500/25"
          >
            Create Your Account <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs">
              C
            </div>
            <span className="text-sm text-gray-400">{APP_NAME} — {COLLEGE_NAME}</span>
          </div>
          <p className="text-sm text-gray-600">
            © {new Date().getFullYear()} Internal use only. Not for public distribution.
          </p>
        </div>
      </footer>
    </div>
  )
}
