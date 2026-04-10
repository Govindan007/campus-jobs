'use client'

import Navbar from '@/components/layout/Navbar'
import Sidebar from '@/components/layout/Sidebar'
import { useAuth } from '@/components/providers/AuthProvider'
import { PageLoader } from '@/components/ui/LoadingSpinner'

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const { loading } = useAuth()

  if (loading) return <PageLoader />

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <div className="flex pt-16">
        <Sidebar />
        <main className="flex-1 min-h-[calc(100vh-4rem)] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
