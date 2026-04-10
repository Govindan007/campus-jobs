'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/components/providers/AuthProvider'
import {
  LayoutDashboard,
  Search,
  FileText,
  PlusCircle,
  Briefcase,
  User,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useState } from 'react'

interface SidebarLink {
  href: string
  label: string
  icon: React.ReactNode
}

export default function Sidebar() {
  const { profile } = useAuth()
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  if (!profile) return null

  const basePath = profile.role === 'host' ? '/host' : '/student'

  const links: SidebarLink[] = profile.role === 'student'
    ? [
        { href: '/student/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { href: '/student/browse', label: 'Browse Jobs', icon: <Search className="w-5 h-5" /> },
        { href: '/student/applications', label: 'Applications', icon: <FileText className="w-5 h-5" /> },
        { href: '/student/profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
      ]
    : [
        { href: '/host/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { href: '/host/create', label: 'Post a Job', icon: <PlusCircle className="w-5 h-5" /> },
        { href: '/host/jobs', label: 'My Jobs', icon: <Briefcase className="w-5 h-5" /> },
        { href: '/host/profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
      ]

  return (
    <aside className={`hidden lg:flex flex-col ${collapsed ? 'w-16' : 'w-60'} min-h-[calc(100vh-4rem)] bg-gray-950/50 border-r border-white/5 transition-all duration-300`}>
      <div className="flex-1 py-6">
        <div className="space-y-1 px-2">
          {links.map((link) => {
            const isActive = pathname === link.href || (link.href !== basePath + '/dashboard' && pathname.startsWith(link.href))
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-violet-500/15 text-violet-400 shadow-sm shadow-violet-500/10'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
                title={collapsed ? link.label : undefined}
              >
                <span className={`flex-shrink-0 ${isActive ? 'text-violet-400' : 'text-gray-500 group-hover:text-gray-300'}`}>
                  {link.icon}
                </span>
                {!collapsed && <span>{link.label}</span>}
              </Link>
            )
          })}
        </div>
      </div>

      <div className="p-2 border-t border-white/5">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-all text-sm"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  )
}
