/**
 * Role-based permissions system
 * This file defines the Permission enum and related utilities
 */

// Permission enum defines all possible permissions in the system
export enum Permission {
  // Dashboard permissions
  VIEW_DASHBOARD = 'view_dashboard',
  
  // Student management permissions
  VIEW_STUDENTS = 'view_students',
  CREATE_STUDENT = 'create_student',
  EDIT_STUDENT = 'edit_student',
  DELETE_STUDENT = 'delete_student',
  
  // Teacher management permissions
  VIEW_TEACHERS = 'view_teachers',
  CREATE_TEACHER = 'create_teacher',
  EDIT_TEACHER = 'edit_teacher',
  DELETE_TEACHER = 'delete_teacher',
  
  // Class management permissions
  VIEW_CLASSES = 'view_classes',
  CREATE_CLASS = 'create_class',
  EDIT_CLASS = 'edit_class',
  DELETE_CLASS = 'delete_class',
  
  // Course management permissions
  VIEW_COURSES = 'view_courses',
  CREATE_COURSE = 'create_course',
  EDIT_COURSE = 'edit_course',
  DELETE_COURSE = 'delete_course',
  
  // Attendance management permissions
  VIEW_ATTENDANCE = 'view_attendance',
  MARK_ATTENDANCE = 'mark_attendance',
  EDIT_ATTENDANCE = 'edit_attendance',
  
  // Grade management permissions
  VIEW_GRADES = 'view_grades',
  ASSIGN_GRADES = 'assign_grades',
  EDIT_GRADES = 'edit_grades',
  
  // Financial permissions
  VIEW_FINANCES = 'view_finances',
  MANAGE_PAYMENTS = 'manage_payments',
  MANAGE_INVOICES = 'manage_invoices',
  MANAGE_FEES = 'manage_fees',
  RECORD_PAYMENT = 'record_payment',
  GENERATE_INVOICE = 'generate_invoice',
  
  // Report management permissions
  VIEW_REPORTS = 'view_reports',
  GENERATE_REPORTS = 'generate_reports',
  
  // Settings permissions
  VIEW_SETTINGS = 'view_settings',
  EDIT_SETTINGS = 'edit_settings',
  
  // User management permissions
  VIEW_USERS = 'view_users',
  CREATE_USER = 'create_user',
  EDIT_USER = 'edit_user',
  DELETE_USER = 'delete_user',
  MANAGE_USERS = 'manage_users',
  MANAGE_ROLES = 'manage_roles',
  
  // Tenant management permissions (platform level)
  VIEW_TENANTS = 'view_tenants',
  CREATE_TENANT = 'create_tenant',
  EDIT_TENANT = 'edit_tenant',
  DELETE_TENANT = 'delete_tenant',
}

// Define role-based permission mappings
export const ROLE_PERMISSIONS = {
  // Platform roles
  platform_owner: Object.values(Permission),
  platform_admin: [
    // Dashboard
    Permission.VIEW_DASHBOARD,
    
    // Tenant management
    Permission.VIEW_TENANTS,
    Permission.CREATE_TENANT,
    Permission.EDIT_TENANT,
    Permission.DELETE_TENANT,
    
    // User management (platform level)
    Permission.VIEW_USERS,
    Permission.CREATE_USER,
    Permission.EDIT_USER,
    Permission.DELETE_USER,
    Permission.MANAGE_USERS,
    Permission.MANAGE_ROLES,
    
    // Settings
    Permission.VIEW_SETTINGS,
    Permission.EDIT_SETTINGS,
  ],
  
  // Tenant roles
  school_admin: [
    // Dashboard
    Permission.VIEW_DASHBOARD,
    
    // User management
    Permission.VIEW_USERS,
    Permission.CREATE_USER,
    Permission.EDIT_USER,
    Permission.DELETE_USER,
    Permission.MANAGE_USERS,
    Permission.MANAGE_ROLES,
    
    // Student management
    Permission.VIEW_STUDENTS,
    Permission.CREATE_STUDENT,
    Permission.EDIT_STUDENT,
    Permission.DELETE_STUDENT,
    
    // Teacher management
    Permission.VIEW_TEACHERS,
    Permission.CREATE_TEACHER,
    Permission.EDIT_TEACHER,
    Permission.DELETE_TEACHER,
    
    // Class management
    Permission.VIEW_CLASSES,
    Permission.CREATE_CLASS,
    Permission.EDIT_CLASS,
    Permission.DELETE_CLASS,
    
    // Course management
    Permission.VIEW_COURSES,
    Permission.CREATE_COURSE,
    Permission.EDIT_COURSE,
    Permission.DELETE_COURSE,
    
    // Attendance management
    Permission.VIEW_ATTENDANCE,
    Permission.MARK_ATTENDANCE,
    Permission.EDIT_ATTENDANCE,
    
    // Grade management
    Permission.VIEW_GRADES,
    Permission.ASSIGN_GRADES,
    Permission.EDIT_GRADES,
    
    // Financial management
    Permission.VIEW_FINANCES,
    Permission.MANAGE_PAYMENTS,
    Permission.MANAGE_INVOICES,
    Permission.MANAGE_FEES,
    Permission.RECORD_PAYMENT,
    Permission.GENERATE_INVOICE,
    
    // Report management
    Permission.VIEW_REPORTS,
    Permission.GENERATE_REPORTS,
    
    // Settings
    Permission.VIEW_SETTINGS,
    Permission.EDIT_SETTINGS,
  ],
  
  teacher: [
    // Dashboard
    Permission.VIEW_DASHBOARD,
    
    // Student management (limited)
    Permission.VIEW_STUDENTS,
    
    // Class management (limited)
    Permission.VIEW_CLASSES,
    Permission.EDIT_CLASS,
    
    // Course management (limited)
    Permission.VIEW_COURSES,
    
    // Attendance management
    Permission.VIEW_ATTENDANCE,
    Permission.MARK_ATTENDANCE,
    
    // Grade management
    Permission.VIEW_GRADES,
    Permission.ASSIGN_GRADES,
  ],
  
  student: [
    // Dashboard
    Permission.VIEW_DASHBOARD,
    
    // Class and course (view only)
    Permission.VIEW_CLASSES,
    Permission.VIEW_COURSES,
    
    // Attendance (view only)
    Permission.VIEW_ATTENDANCE,
    
    // Grades (view only)
    Permission.VIEW_GRADES,
  ],
  
  parent: [
    // Dashboard
    Permission.VIEW_DASHBOARD,
    
    // Limited views for their children
    Permission.VIEW_CLASSES,
    Permission.VIEW_ATTENDANCE,
    Permission.VIEW_GRADES,
    Permission.VIEW_COURSES,
  ],
  
  accountant: [
    // Dashboard
    Permission.VIEW_DASHBOARD,
    
    // Financial management
    Permission.VIEW_FINANCES,
    Permission.MANAGE_PAYMENTS,
    Permission.MANAGE_INVOICES,
    Permission.MANAGE_FEES,
    Permission.RECORD_PAYMENT,
    Permission.GENERATE_INVOICE,
    
    // Reports (financial)
    Permission.VIEW_REPORTS,
    Permission.GENERATE_REPORTS,
  ],
};

// Helper function to check if a role has a specific permission
export function hasPermission(role: string, permission: Permission): boolean {
  if (!role || !permission) return false;
  
  // Get permissions for the role
  const permissions = ROLE_PERMISSIONS[role as keyof typeof ROLE_PERMISSIONS] || [];
  
  // Check if the permission exists in the role's permissions
  return permissions.includes(permission);
}

// Helper function to check if a role is an admin role
export function isAdminRole(role: string): boolean {
  return ['platform_owner', 'platform_admin', 'school_admin'].includes(role);
}
