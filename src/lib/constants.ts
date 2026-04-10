import { JobCategory, ApplicationStatus, JobStatus } from './types'

export const COLLEGE_NAME = 'Adi Shankara Institute of Engineering and Technology'
export const COLLEGE_SHORT = 'ASIET'
export const COLLEGE_DOMAIN = '@adishankara.ac.in'
export const APP_NAME = 'CampusJobs'

export const JOB_CATEGORIES: Record<JobCategory, { label: string; emoji: string; color: string }> = {
  document_work: { label: 'Document Work', emoji: '📄', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  lab_maintenance: { label: 'Lab Maintenance', emoji: '🔬', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  event_volunteer: { label: 'Event Volunteer', emoji: '🎉', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
  tutoring: { label: 'Tutoring', emoji: '📚', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  office_work: { label: 'Office Work', emoji: '🏢', color: 'bg-rose-500/20 text-rose-400 border-rose-500/30' },
  research_assistant: { label: 'Research Assistant', emoji: '🧪', color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
  other: { label: 'Other', emoji: '💼', color: 'bg-slate-500/20 text-slate-400 border-slate-500/30' },
}

export const APPLICATION_STATUSES: Record<ApplicationStatus, { label: string; color: string; icon: string }> = {
  pending: { label: 'Pending', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: '⏳' },
  accepted: { label: 'Accepted', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: '✅' },
  rejected: { label: 'Rejected', color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: '❌' },
}

export const JOB_STATUSES: Record<JobStatus, { label: string; color: string }> = {
  open: { label: 'Open', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  in_progress: { label: 'In Progress', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  completed: { label: 'Completed', color: 'bg-slate-500/20 text-slate-400 border-slate-500/30' },
  closed: { label: 'Closed', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
}

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Information Technology',
  'Applied Science & Humanities',
  'Master of Business Administration',
  'Master of Computer Applications',
  'Office / Administration',
  'Library',
  'Other',
]
