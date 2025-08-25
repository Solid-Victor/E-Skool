// constants/registration.ts
import { Building2, User, Lock, MapPin, LucideIcon } from 'lucide-react';

export const SCHOOL_TYPES = [
  'Primary School',
  'Secondary School',
  'High School',
  'College',
  'University',
  'Vocational School',
  'Other'
] as const;

// Helper type for form elements
export type SchoolType = typeof SCHOOL_TYPES[number];

// Mutable version for select components
export const SCHOOL_TYPE_OPTIONS = [...SCHOOL_TYPES];

export interface RegistrationStep {
  id: number;
  title: string;
  description: string;
  icon: LucideIcon;
  fields: string[];
}

export const REGISTRATION_STEPS: RegistrationStep[] = [
  {
    id: 1,
    title: 'Basic Information',
    description: 'Tell us about your school',
    icon: Building2,
    fields: ['name', 'subdomain', 'email', 'phone']
  },
  {
    id: 2,
    title: 'School Details',
    description: 'Additional school information',
    icon: MapPin,
    fields: ['address', 'school_type', 'student_capacity', 'established_year']
  },
  {
    id: 3,
    title: 'Administrator',
    description: 'Set up admin account',
    icon: User,
    fields: ['admin_email', 'admin_first_name', 'admin_last_name', 'admin_phone']
  },
  {
    id: 4,
    title: 'Security',
    description: 'Create secure password',
    icon: Lock,
    fields: ['admin_password', 'confirm_password']
  }
];
