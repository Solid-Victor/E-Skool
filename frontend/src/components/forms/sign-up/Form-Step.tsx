// components/FormSteps.tsx
import React, { useState, useCallback, useRef } from 'react';
import {
  Building2, Mail, Phone, Users, Calendar,
  User, Lock, Eye, EyeOff, AlertCircle, CheckCircle, Loader2, Info
} from 'lucide-react';
import { FieldError, FieldErrors, UseFormRegister, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { FormInput, FormSelect, FormTextarea } from './Form-Element';
import { PasswordStrengthIndicator } from '@/components/forms/sign-up/PasswordStrenghtIdicator';
import { SCHOOL_TYPE_OPTIONS } from '@/constants/create-school-form';
import { useSchoolRegistration } from '@/hooks/authentication/useSchoolRegistration'; // Import the custom hook

// Type guard to check if an error is a FieldError
const isFieldError = (error: any): error is FieldError => {
  return error && typeof error === 'object' && 'type' in error && 'message' in error;
};

interface FormStepProps {
  register: UseFormRegister<any>;
  errors: FieldErrors<{
    name: string;
    subdomain: string;
    email: string;
    phone: string;
    address: string;
    school_type: string;
    student_capacity: number;
    established_year: number;
    admin_email: string;
    admin_first_name: string;
    admin_last_name: string;
    admin_phone: string;
    admin_password: string;
    confirm_password: string;
  }>;
  watch: UseFormWatch<any>;
  setValue?: UseFormSetValue<any>;
  onRegistration?: (formData: any) => void; // Add callback for registration
}

// Enhanced error messages for better UX
const ERROR_MESSAGES = {
  SUBDOMAIN: {
    REQUIRED: 'Please enter a subdomain for your school',
    TOO_SHORT: 'Subdomain must be at least 3 characters long',
    TOO_LONG: 'Subdomain must be no more than 63 characters long',
    INVALID_CHARACTERS: 'Subdomain can only contain lowercase letters (a-z), numbers (0-9), and hyphens (-)',
    STARTS_WITH_HYPHEN: 'Subdomain cannot start with a hyphen (-)',
    ENDS_WITH_HYPHEN: 'Subdomain cannot end with a hyphen (-)',
    CONSECUTIVE_HYPHENS: 'Subdomain cannot contain consecutive hyphens (--)',
    RESERVED: 'This subdomain is reserved. Please choose a different one',
    GENERIC_INVALID: 'Please enter a valid subdomain following the requirements below',
    INAPPROPRIATE: 'Please choose a unique, professional subdomain for your school',
    ALREADY_TAKEN: 'This subdomain is already taken. Please try a different one',
    CHECK_FAILED: 'Unable to verify subdomain availability. Please check your connection and try again'
  },
  NETWORK: {
    TIMEOUT: 'Request timed out. Please check your internet connection and try again',
    RATE_LIMIT: 'Too many requests. Please wait a moment before trying again',
    SERVER_ERROR: 'Our servers are experiencing issues. Please try again in a few minutes',
    CONNECTION_ERROR: 'Connection failed. Please check your internet connection'
  }
};

// Enhanced subdomain validation
const RESERVED_SUBDOMAINS = [
  'www', 'admin', 'api', 'app', 'mail', 'email', 'support', 'help',
  'blog', 'news', 'store', 'shop', 'payment', 'billing', 'account',
  'dashboard', 'login', 'register', 'signup', 'signin', 'auth',
  'cdn', 'static', 'assets', 'files', 'download', 'upload',
  'test', 'staging', 'dev', 'development', 'prod', 'production',
  'root', 'system', 'config', 'secure', 'ssl', 'ftp', 'smtp'
];

const validateSubdomain = (subdomain: string): { isValid: boolean; error?: string } => {
  if (!subdomain || !subdomain.trim()) {
    return { isValid: false, error: ERROR_MESSAGES.SUBDOMAIN.REQUIRED };
  }

  const cleanSubdomain = subdomain.trim().toLowerCase();

  // Length validation
  if (cleanSubdomain.length < 3) {
    return { isValid: false, error: ERROR_MESSAGES.SUBDOMAIN.TOO_SHORT };
  }

  if (cleanSubdomain.length > 63) {
    return { isValid: false, error: ERROR_MESSAGES.SUBDOMAIN.TOO_LONG };
  }

  // Character validation - only lowercase letters, numbers, and hyphens
  if (!/^[a-z0-9-]+$/.test(cleanSubdomain)) {
    return { 
      isValid: false, 
      error: ERROR_MESSAGES.SUBDOMAIN.INVALID_CHARACTERS
    };
  }

  // Cannot start with hyphen
  if (cleanSubdomain.startsWith('-')) {
    return { isValid: false, error: ERROR_MESSAGES.SUBDOMAIN.STARTS_WITH_HYPHEN };
  }

  // Cannot end with hyphen
  if (cleanSubdomain.endsWith('-')) {
    return { isValid: false, error: ERROR_MESSAGES.SUBDOMAIN.ENDS_WITH_HYPHEN };
  }

  // Check for consecutive hyphens
  if (cleanSubdomain.includes('--')) {
    return { isValid: false, error: ERROR_MESSAGES.SUBDOMAIN.CONSECUTIVE_HYPHENS };
  }

  // Check reserved words
  if (RESERVED_SUBDOMAINS.includes(cleanSubdomain)) {
    return { isValid: false, error: ERROR_MESSAGES.SUBDOMAIN.RESERVED };
  }

  // Check for common inappropriate patterns
  if (/^(test|demo|sample|example)\d*$/.test(cleanSubdomain)) {
    return { isValid: false, error: ERROR_MESSAGES.SUBDOMAIN.INAPPROPRIATE };
  }

  // Must start with alphanumeric, can contain hyphens in middle, must end with alphanumeric
  if (cleanSubdomain.length === 1) {
    // Single character must be alphanumeric
    if (!/^[a-z0-9]$/.test(cleanSubdomain)) {
      return { isValid: false, error: ERROR_MESSAGES.SUBDOMAIN.INVALID_CHARACTERS };
    }
  } else {
    // Multi-character validation
    if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(cleanSubdomain)) {
      return { 
        isValid: false, 
        error: ERROR_MESSAGES.SUBDOMAIN.GENERIC_INVALID
      };
    }
  }

  return { isValid: true };
};

// Enhanced error display component
const ErrorDisplay: React.FC<{ 
  error: string; 
  type?: 'error' | 'warning' | 'info';
  showIcon?: boolean;
}> = ({ error, type = 'error', showIcon = true }) => {
  const getIconAndColor = () => {
    switch (type) {
      case 'warning':
        return { icon: AlertCircle, color: 'text-yellow-600' };
      case 'info':
        return { icon: Info, color: 'text-blue-600' };
      default:
        return { icon: AlertCircle, color: 'text-red-600' };
    }
  };

  const { icon: Icon, color } = getIconAndColor();

  return (
    <div className="flex items-start gap-2 mt-2">
      {showIcon && <Icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${color}`} />}
      <p className={`text-sm font-medium ${color}`}>
        {error}
      </p>
    </div>
  );
};

// Enhanced success display component
const SuccessDisplay: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex items-center gap-2 mt-2">
    <CheckCircle className="h-4 w-4 text-green-500" />
    <p className="text-sm font-medium text-green-600">
      {message}
    </p>
  </div>
);

// Enhanced loading display component
const LoadingDisplay: React.FC<{ message: string; attempt?: number; maxAttempts?: number }> = ({ 
  message, 
  attempt, 
  maxAttempts 
}) => (
  <div className="flex items-center gap-2 mt-2">
    <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
    <p className="text-sm font-medium text-blue-600">
      {message}{attempt && maxAttempts ? ` (attempt ${attempt}/${maxAttempts})` : ''}...
    </p>
  </div>
);

// 1. Basic Information Step - Updated to use custom hook
export const BasicInformationStep: React.FC<FormStepProps> = ({ register, errors, setValue, watch }) => {
  const {
    checkSubdomainAvailability,
    generateSubdomain,
    isCheckingSubdomain,
    subdomainAvailable,
    subdomain: hookSubdomain
  } = useSchoolRegistration();

  const [subdomainStatus, setSubdomainStatus] = useState<{
    available: boolean | null;
    error?: string;
    validationError?: string;
  }>({ available: null });
  
  const subdomain: string = watch('subdomain') || '';
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  const handleSchoolNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    if (setValue) {
      setValue('name', name);
      // Use the hook's generateSubdomain function
      const generatedSubdomain = generateSubdomain(name);
      setValue('subdomain', generatedSubdomain);
    }
  };

  const handleSubdomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (setValue) {
      setValue('subdomain', value);
    }
  };

  const checkSubdomainWithValidation = useCallback(async (subdomainToCheck: string): Promise<void> => {
    // First validate subdomain format
    const validation = validateSubdomain(subdomainToCheck);
    if (!validation.isValid) {
      setSubdomainStatus({ 
        available: false, 
        validationError: validation.error 
      });
      return;
    }

    // Clear validation errors if format is valid
    setSubdomainStatus({ available: null });

    try {
      // Use the hook's checkSubdomainAvailability function
      const isAvailable = await checkSubdomainAvailability(subdomainToCheck);
      
      setSubdomainStatus({ 
        available: isAvailable,
        error: isAvailable ? undefined : ERROR_MESSAGES.SUBDOMAIN.ALREADY_TAKEN
      });
    } catch (error: any) {
      console.error('Subdomain check error:', error);
      setSubdomainStatus({ 
        available: false,
        error: error.message || ERROR_MESSAGES.SUBDOMAIN.CHECK_FAILED
      });
    }
  }, []); // Remove checkSubdomainAvailability from dependencies

  React.useEffect(() => {
    // Clear previous timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (subdomain && subdomain.trim()) {
      // Debounce the subdomain check by 500ms
      debounceTimer.current = setTimeout(async () => {
        const subdomainToCheck = subdomain.trim().toLowerCase();
        
        // First validate subdomain format
        const validation = validateSubdomain(subdomainToCheck);
        if (!validation.isValid) {
          setSubdomainStatus({ 
            available: false, 
            validationError: validation.error 
          });
          return;
        }

        // Clear validation errors if format is valid
        setSubdomainStatus({ available: null });

        try {
          // Use the hook's checkSubdomainAvailability function
          const isAvailable = await checkSubdomainAvailability(subdomainToCheck);
          
          setSubdomainStatus({ 
            available: isAvailable,
            error: isAvailable ? undefined : ERROR_MESSAGES.SUBDOMAIN.ALREADY_TAKEN
          });
        } catch (error: any) {
          console.error('Subdomain check error:', error);
          setSubdomainStatus({ 
            available: false,
            error: error.message || ERROR_MESSAGES.SUBDOMAIN.CHECK_FAILED
          });
        }
      }, 500);
    } else {
      setSubdomainStatus({ available: null });
    }

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [subdomain]); // Only depend on subdomain, not the callback

  const getSubdomainStatusDisplay = () => {
    // Show loading state from hook
    if (isCheckingSubdomain) {
      return <LoadingDisplay message="Checking availability" />;
    }

    // Show validation errors (client-side)
    if (subdomainStatus.validationError) {
      return <ErrorDisplay error={subdomainStatus.validationError} />;
    }

    // Show success state
    if (subdomainStatus.available === true) {
      return <SuccessDisplay message="Great! This subdomain is available" />;
    }

    // Show availability errors (server-side)
    if (subdomainStatus.available === false && subdomainStatus.error) {
      return <ErrorDisplay error={subdomainStatus.error} />;
    }

    return null;
  };

  const getSubdomainFieldClassName = () => {
    let baseClass = "flex-1 px-4 py-3 border border-r-0 rounded-l-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm";
    
    if (subdomain && subdomain.trim()) {
      if (subdomainStatus.validationError || (subdomainStatus.available === false && subdomainStatus.error)) {
        baseClass += " border-red-300 focus:ring-red-500 focus:border-red-500";
      } else if (subdomainStatus.available === true) {
        baseClass += " border-green-300 focus:ring-green-500 focus:border-green-500";
      } else {
        baseClass += " border-gray-300";
      }
    } else {
      baseClass += " border-gray-300";
    }
    
    return baseClass;
  };

  return (
    <div className="space-y-6">
      <FormInput
        label="School Name"
        name="name"
        placeholder="Enter your school name (e.g., Lincoln High School)"
        required
        icon={Building2}
        register={register}
        error={isFieldError(errors.name) ? errors.name : undefined}
        onChange={handleSchoolNameChange}
      />

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">
          Subdomain <span className="text-red-500">*</span>
        </label>
        <div className="flex rounded-xl shadow-sm overflow-hidden">
          <input
            type="text"
            {...register('subdomain')}
            onChange={handleSubdomainChange}
            className={getSubdomainFieldClassName()}
            placeholder="Enter your school subdomain"
            maxLength={63}
            aria-describedby="subdomain-help"
          />
          <div className="px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-300 border-l-0 rounded-r-xl text-gray-600 font-medium">
            .schoolms.com
          </div>
        </div>
        
        {/* Form validation errors (from react-hook-form) */}
        {errors.subdomain && (
          <ErrorDisplay error={errors.subdomain.message || 'Invalid subdomain'} />
        )}
        
        {/* Custom validation and availability status */}
        {subdomain && subdomain.trim() && getSubdomainStatusDisplay()}
        
        {/* Enhanced guidelines */}
        <div className="mt-3 p-4 bg-blue-50 border border-blue-200 rounded-lg" id="subdomain-help">
          <p className="text-sm font-semibold text-blue-800 mb-3">Subdomain Requirements:</p>
          <div className="text-sm text-blue-700 space-y-2">
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
              <span><strong>Length:</strong> Between 3-63 characters</span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
              <span><strong>Characters:</strong> Lowercase letters (a-z), numbers (0-9), and hyphens (-) only</span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
              <span><strong>Format:</strong> Must start and end with a letter or number</span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
              <span><strong>Hyphens:</strong> Cannot use consecutive hyphens (--)</span>
            </div>
          </div>
          <div className="mt-3 p-2 bg-blue-100 rounded text-xs text-blue-600">
            <strong>Tip:</strong> Choose something memorable and professional that represents your school
          </div>
        </div>
      </div>

      <FormInput
        label="School Email"
        name="email"
        type="email"
        placeholder="Enter your official school email (e.g., contact@yourschool.com)"
        required
        icon={Mail}
        register={register}
        error={isFieldError(errors.email) ? errors.email : undefined}
      />

      <FormInput
        label="Phone Number"
        name="phone"
        type="tel"
        placeholder="Enter school phone number (e.g., +1 (555) 000-0000)"
        icon={Phone}
        register={register}
        error={isFieldError(errors.phone) ? errors.phone : undefined}
      />
    </div>
  );
};

// 2. School Details Step
export const SchoolDetailsStep: React.FC<FormStepProps> = ({ register, errors, setValue }) => {
  return (
    <div className="space-y-6">
      <FormTextarea
      label="Address"
      name="address"
      placeholder="Enter your school's complete address including street, city, state, and zip code"
      register={register}
      error={isFieldError(errors.address) ? errors.address : undefined}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <FormSelect
        label="School Type"
        name="school_type"
        options={[...SCHOOL_TYPE_OPTIONS]}
        placeholder="Select your school type"
        register={register}
        error={isFieldError(errors.school_type) ? errors.school_type : undefined}
      />

      <FormInput
        label="Student Capacity"
        name="student_capacity"
        type="number"
        min={1}
        max={50000}
        placeholder="Enter maximum number of students (e.g., 1000)"
        icon={Users}
        register={register}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
        const value: string = e.target.value;
        setValue &&
          setValue(
          'student_capacity',
          value === '' ? undefined : parseInt(value, 10)
          );
        }}
        error={isFieldError(errors.student_capacity) ? errors.student_capacity : undefined}
      />
      </div>

      <FormInput
      label="Established Year"
      name="established_year"
      type="number"
      min={1800}
      max={new Date().getFullYear()}
      placeholder={`Year your school was established (e.g., ${new Date().getFullYear() - 10})`}
      icon={Calendar}
      register={register}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
        const value: number = parseInt(e.target.value, 10);
        if (!isNaN(value)) {
        setValue && setValue('established_year', value);
        }
      }}
      error={isFieldError(errors.established_year) ? errors.established_year : undefined}
      />
    </div>
  );
};

// 3. Administrator Step - Updated to use custom hook for email checking
export const AdministratorStep: React.FC<FormStepProps> = ({ register, errors, watch, setValue }) => {
  const {
    checkAdminEmailAvailability,
    isCheckingAdminEmail,
    adminEmailAvailable
  } = useSchoolRegistration();

  const [emailStatus, setEmailStatus] = useState<{
    available: boolean | null;
    error?: string;
  }>({ available: null });

  const adminEmail: string = watch('admin_email') || '';
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  const checkEmailWithValidation = useCallback(async (email: string): Promise<void> => {
    if (!email || !email.includes('@')) {
      setEmailStatus({ available: null });
      return;
    }

    try {
      const isAvailable = await checkAdminEmailAvailability(email);
      setEmailStatus({ 
        available: isAvailable,
        error: isAvailable ? undefined : 'This email is already registered. Please use a different email address.'
      });
    } catch (error: any) {
      console.error('Email check error:', error);
      setEmailStatus({ 
        available: false,
        error: 'Unable to verify email availability. Please try again.'
      });
    }
  }, [checkAdminEmailAvailability]);

  React.useEffect(() => {
    // Clear previous timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (adminEmail && adminEmail.includes('@')) {
      // Debounce the email check by 500ms
      debounceTimer.current = setTimeout(() => {
        checkEmailWithValidation(adminEmail.trim().toLowerCase());
      }, 500);
    } else {
      setEmailStatus({ available: null });
    }

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [adminEmail, checkEmailWithValidation]);

  const getEmailStatusDisplay = () => {
    if (isCheckingAdminEmail) {
      return <LoadingDisplay message="Checking email availability" />;
    }

    if (emailStatus.available === true) {
      return <SuccessDisplay message="Email is available!" />;
    }

    if (emailStatus.available === false && emailStatus.error) {
      return <ErrorDisplay error={emailStatus.error} />;
    }

    return null;
  };

  const getEmailFieldClassName = () => {
    let baseClass = "w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm";
    
    if (adminEmail && adminEmail.includes('@')) {
      if (emailStatus.available === false && emailStatus.error) {
        baseClass = baseClass.replace('border-gray-300', 'border-red-300 focus:ring-red-500 focus:border-red-500');
      } else if (emailStatus.available === true) {
        baseClass = baseClass.replace('border-gray-300', 'border-green-300 focus:ring-green-500 focus:border-green-500');
      }
    }
    
    return baseClass;
  };

  return (
    <div className="space-y-6">
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-amber-800">
            <p className="font-medium mb-1">Administrator Account</p>
            <p>This person will have full administrative access to manage your school's system. Make sure to provide accurate contact information.</p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">
          Administrator Email <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <Mail size={18} />
          </div>
          <input
            type="email"
            {...register('admin_email')}
            className={getEmailFieldClassName()}
            placeholder="Enter the administrator's email address (e.g., admin@yourschool.com)"
          />
        </div>
        
        {/* Form validation errors (from react-hook-form) */}
        {errors.admin_email && (
          <ErrorDisplay error={errors.admin_email.message || 'Admin email is required'} />
        )}
        
        {/* Email availability status */}
        {adminEmail && adminEmail.includes('@') && getEmailStatusDisplay()}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormInput
          label="First Name"
          name="admin_first_name"
          placeholder="Administrator's first name"
          required
          icon={User}
          register={register}
          error={isFieldError(errors.admin_first_name) ? errors.admin_first_name : undefined}
        />

        <FormInput
          label="Last Name"
          name="admin_last_name"
          placeholder="Administrator's last name"
          required
          icon={User}
          register={register}
          error={isFieldError(errors.admin_last_name) ? errors.admin_last_name : undefined}
        />
      </div>

      <FormInput
        label="Administrator Phone"
        name="admin_phone"
        type="tel"
        placeholder="Administrator's phone number (e.g., +1 (555) 000-0000)"
        icon={Phone}
        register={register}
        error={isFieldError(errors.admin_phone) ? errors.admin_phone : undefined}
      />
    </div>
  );
};

// 4. Security Step
export const SecurityStep: React.FC<FormStepProps> = ({ register, errors, watch }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const password: string = watch('admin_password');
  const confirmPassword: string = watch('confirm_password');

  return (
    <div className="space-y-6">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Lock className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-green-800">
            <p className="font-medium mb-1">Secure Your Account</p>
            <p>Create a strong password to protect your administrator account. We recommend using a mix of letters, numbers, and symbols.</p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">
          Administrator Password <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <Lock size={18} />
          </div>
          <input
            type={showPassword ? 'text' : 'password'}
            {...register('admin_password')}
            className="w-full pl-10 pr-12 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm"
            placeholder="Create a strong password (min. 8 characters)"
            aria-describedby="password-help password-strength"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {errors.admin_password && (
          <ErrorDisplay error={errors.admin_password.message || 'Password is required'} />
        )}
        {password && <PasswordStrengthIndicator password={password} />}
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">
          Confirm Password <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <Lock size={18} />
          </div>
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            {...register('confirm_password')}
            className="w-full pl-10 pr-12 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/50 backdrop-blur-sm"
            placeholder="Re-enter your password to confirm"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
            aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
          >
            {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {errors.confirm_password && (
          <ErrorDisplay error={errors.confirm_password.message || 'Please confirm your password'} />
        )}
        
        {/* Show password match status */}
        {password && confirmPassword && (
          <div className="mt-2">
            {password === confirmPassword ? (
              <SuccessDisplay message="Passwords match!" />
            ) : (
              <ErrorDisplay error="Passwords do not match" />
            )}
          </div>
        )}
      </div>

      {/* Password requirements */}
      <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg" id="password-help">
        <p className="text-sm font-semibold text-gray-800 mb-3">Password Requirements:</p>
        <div className="text-sm text-gray-700 space-y-2">
          <div className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-500 mt-2 flex-shrink-0"></div>
            <span>Use at least 8 characters</span>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-500 mt-2 flex-shrink-0"></div>
            <span>Include uppercase and lowercase letters</span>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-500 mt-2 flex-shrink-0"></div>
            <span>Add numbers and special characters (!@#$%^&*)</span>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-500 mt-2 flex-shrink-0"></div>
            <span>Avoid common words and personal information</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Registration Form Component that uses the hook for form submission
export const SchoolRegistrationForm: React.FC<{
  currentStep: number;
  formProps: FormStepProps;
}> = ({ currentStep, formProps }) => {
  const { handleRegistration, isLoading, registrationError } = useSchoolRegistration();

  const onSubmit = async (formData: any) => {
    await handleRegistration(formData);
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return <BasicInformationStep {...formProps} />;
      case 2:
        return <SchoolDetailsStep {...formProps} />;
      case 3:
        return <AdministratorStep {...formProps} />;
      case 4:
        return <SecurityStep {...formProps} />;
      default:
        return <BasicInformationStep {...formProps} />;
    }
  };

  return (
    <div className="space-y-6">
      {renderCurrentStep()}
      
      {/* Show registration error if any */}
      {registrationError && (
        <div className="mt-4">
          <ErrorDisplay error={registrationError} />
        </div>
      )}
      
      {/* Show loading state during registration */}
      {isLoading && (
        <div className="mt-4">
          <LoadingDisplay message="Creating your school account" />
        </div>
      )}
      
      {/* Submit button (typically would be in parent component) */}
      {currentStep === 4 && (
        <button
          type="submit"
          disabled={isLoading}
          onClick={() => {
            // This would typically be handled by the parent form component
            // onSubmit(formData);
          }}
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Creating School...' : 'Create School Account'}
        </button>
      )}
    </div>
  );
};