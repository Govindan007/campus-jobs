'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Job, JobCategory } from '@/lib/types'
import { JOB_CATEGORIES } from '@/lib/constants'
import JobCard from '@/components/ui/JobCard'
import EmptyState from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { Search, Filter, X } from 'lucide-react'

export default function BrowseJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [filtered, setFiltered] = useState<Job[]>([])
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<JobCategory | 'all'>('all')
  const [payFilter, setPayFilter] = useState<'all' | 'paid' | 'volunteer'>('all')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchJobs = async () => {
      const { data } = await supabase
        .from('jobs')
        .select('*, host:profiles!jobs_host_id_fkey(*)')
        .eq('status', 'open')
        .order('created_at', { ascending: false })

      setJobs((data as Job[]) || [])
      setFiltered((data as Job[]) || [])
      setLoading(false)
    }

    fetchJobs()
  }, [supabase])

  useEffect(() => {
    let result = [...jobs]

    // Search filter
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (job) =>
          job.title.toLowerCase().includes(q) ||
          job.description.toLowerCase().includes(q) ||
          job.location.toLowerCase().includes(q)
      )
    }

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter((job) => job.category === selectedCategory)
    }

    // Pay filter
    if (payFilter === 'paid') {
      result = result.filter((job) => job.pay_type !== 'volunteer')
    } else if (payFilter === 'volunteer') {
      result = result.filter((job) => job.pay_type === 'volunteer')
    }

    setFiltered(result)
  }, [search, selectedCategory, payFilter, jobs])

  if (loading) return <PageLoader />

  const categories = Object.entries(JOB_CATEGORIES)

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">Browse Jobs</h1>
        <p className="text-gray-400">Find campus opportunities that match your skills</p>
      </div>

      {/* Search & Filters */}
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs by title, description, or location..."
            className="w-full pl-12 pr-4 py-3.5 bg-gray-900/50 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/25 transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Filters Row */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Filter className="w-4 h-4" />
            Filters:
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                selectedCategory === 'all'
                  ? 'bg-violet-500/20 text-violet-400 border-violet-500/30'
                  : 'bg-gray-800/50 text-gray-400 border-white/5 hover:border-white/10'
              }`}
            >
              All Categories
            </button>
            {categories.map(([key, value]) => (
              <button
                key={key}
                onClick={() => setSelectedCategory(key as JobCategory)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  selectedCategory === key
                    ? value.color
                    : 'bg-gray-800/50 text-gray-400 border-white/5 hover:border-white/10'
                }`}
              >
                {value.emoji} {value.label}
              </button>
            ))}
          </div>

          {/* Pay Filter */}
          <div className="flex gap-2 ml-auto">
            {(['all', 'paid', 'volunteer'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setPayFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize ${
                  payFilter === f
                    ? 'bg-violet-500/20 text-violet-400 border-violet-500/30'
                    : 'bg-gray-800/50 text-gray-400 border-white/5 hover:border-white/10'
                }`}
              >
                {f === 'all' ? 'All Types' : f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <p className="text-sm text-gray-500">
        Showing {filtered.length} job{filtered.length !== 1 ? 's' : ''}
        {search && ` for "${search}"`}
      </p>

      {/* Jobs Grid */}
      {filtered.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((job) => (
            <JobCard key={job.id} job={job} basePath="/student" showHost />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No jobs found"
          description={search ? 'Try adjusting your search or filters' : 'Check back later for new opportunities'}
          icon={<Search className="w-8 h-8" />}
        />
      )}
    </div>
  )
}
