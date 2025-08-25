// validation/schema.ts
import { z } from 'zod';

const currentYear = new Date().getFullYear();

// Define the schema
export const SignUpSchema = z.object({
    name: z
      .string()
      .min(1, { message: 'School name is required' })
      .min(3, { message: 'School name must be at least 3 characters long' })
      .max(100, { message: 'School name must be less than 100 characters' })
      .regex(/^[a-zA-Z0-9\s\-'.&()]+$/, { message: 'School name contains invalid characters' }),

    subdomain: z
      .string()
      .min(1, { message: 'Subdomain is required' })
      .min(3, { message: 'Subdomain must be at least 3 characters long' })
      .max(50, { message: 'Subdomain must be less than 50 characters' })
      .regex(/^[a-z0-9-]+$/, { message: 'Subdomain can only contain lowercase letters, numbers, and hyphens' })
      .regex(/^[a-z0-9]/, { message: 'Subdomain must start with a letter or number' })
      .regex(/[a-z0-9]$/, { message: 'Subdomain must end with a letter or number' }),

    email: z
      .string()
      .min(1, { message: 'School email is required' })
      .email({ message: 'Please enter a valid school email address' })
      .toLowerCase(),

    phone: z
      .string()
      .optional()
      .refine((val) => !val || /^[\+]?[1-9][\d]{0,15}$/.test(val), {
        message: 'Please enter a valid phone number'
      }),

    address: z
      .string()
      .optional()
      .refine((val) => !val || val.length <= 500, {
        message: 'Address must be less than 500 characters'
      }),

    school_type: z.string().optional(),

    student_capacity: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : undefined))
      .pipe(
        z.number()
          .positive({ message: 'Student capacity must be a positive number' })
          .max(100000, { message: 'Student capacity seems unrealistic (max 100,000)' })
          .optional()
      ),

    established_year: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : undefined))
      .pipe(
        z.number()
          .min(1800, { message: 'Established year must be after 1800' })
          .max(currentYear, { message: `Established year cannot be after ${currentYear}` })
          .optional()
      ),

    admin_email: z
      .string()
      .min(1, { message: 'Admin email is required' })
      .email({ message: 'Please enter a valid admin email address' })
      .toLowerCase(),

    admin_password: z
      .string()
      .min(1, { message: 'Password is required' })
      .min(8, { message: 'Password must be at least 8 characters long' })
      .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
      .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
      .regex(/[0-9]/, { message: 'Password must contain at least one number' })
      .regex(/[^A-Za-z0-9]/, { message: 'Password must contain at least one special character' }),

    confirm_password: z
      .string()
      .min(1, { message: 'Please confirm your password' }),

    admin_first_name: z
      .string()
      .min(1, { message: 'First name is required' })
      .min(2, { message: 'First name must be at least 2 characters long' })
      .max(50, { message: 'First name must be less than 50 characters' })
      .regex(/^[a-zA-Z\s\-'.]+$/, { message: 'First name contains invalid characters' }),

    admin_last_name: z
      .string()
      .min(1, { message: 'Last name is required' })
      .min(2, { message: 'Last name must be at least 2 characters long' })
      .max(50, { message: 'Last name must be less than 50 characters' })
      .regex(/^[a-zA-Z\s\-'.]+$/, { message: 'Last name contains invalid characters' }),

    admin_phone: z
      .string()
      .optional()
      .refine((val) => !val || /^[\+]?[1-9][\d]{0,15}$/.test(val), {
        message: 'Please enter a valid phone number'
      }),
  }).refine((data) => data.admin_password === data.confirm_password, {
    message: "Passwords don't match",
    path: ["confirm_password"],
  });

// Infer the schema type
export type RegistrationFormData = z.infer<typeof SignUpSchema>;