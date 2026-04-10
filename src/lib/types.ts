export interface Profile {
  id: string
  email: string
  full_name: string
  role: 'student' | 'host'
  department: string
  phone: string
  bio: string
  avatar_url: string
  created_at: string
  updated_at: string
}

export interface Job {
  id: string
  host_id: string
  title: string
  description: string
  category: JobCategory
  pay_amount: number
  pay_type: 'fixed' | 'hourly' | 'volunteer'
  duration: string
  location: string
  slots: number
  slots_filled: number
  status: 'open' | 'in_progress' | 'completed' | 'closed'
  deadline: string | null
  created_at: string
  updated_at: string
  // Joined fields
  host?: Profile
}

export interface Application {
  id: string
  job_id: string
  student_id: string
  message: string
  status: 'pending' | 'accepted' | 'rejected'
  created_at: string
  updated_at: string
  // Joined fields
  job?: Job
  student?: Profile
}

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: string
  read: boolean
  link: string
  created_at: string
}

export type JobCategory =
  | 'document_work'
  | 'lab_maintenance'
  | 'event_volunteer'
  | 'tutoring'
  | 'office_work'
  | 'research_assistant'
  | 'other'

export type ApplicationStatus = 'pending' | 'accepted' | 'rejected'
export type JobStatus = 'open' | 'in_progress' | 'completed' | 'closed'
export type UserRole = 'student' | 'host'
