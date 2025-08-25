import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { setRegistrationStatus, setRegistrationError } from '@/redux/slices/admin-auth';
import { config } from '@/config';



export const useSchoolRegistration = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [subdomain, setSubdomain] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingSubdomain, setIsCheckingSubdomain] = useState(false);
  const [subdomainAvailable, setSubdomainAvailable] = useState(false);
  const [registrationError, setLocalRegistrationError] = useState<string | null>(null);
  const [isCheckingAdminEmail, setIsCheckingAdminEmail] = useState(false);
  const [adminEmailAvailable, setAdminEmailAvailable] = useState(true);

const debounceRef = useRef<NodeJS.Timeout | null>(null);

useEffect(() => {
  if (!subdomain || subdomain.length < 3) return;

  if (debounceRef.current) clearTimeout(debounceRef.current);

  debounceRef.current = setTimeout(() => {
    checkSubdomainAvailability(subdomain);
  }, 500);

  // Clean up on unmount
  return () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
  };
}, [subdomain]);

  // Check subdomain availability
  // const checkSubdomainAvailability = async (subdomain: string) => {
  //   if (!subdomain || subdomain.length < 3 || !/^[a-z0-9-]+$/.test(subdomain)) {
  //     return false;
  //   }

  //   setIsCheckingSubdomain(true);
  //   try {
  //     // const response = await fetch(`/api/tenants/status/${subdomain}/`);
  //     const response = await fetch(`${config.api.baseUrl}/api/tenants/status/${subdomain}/`);
      
  //     // If 404, the subdomain is available
  //     if (response.status === 404) {
  //       setSubdomainAvailable(true);
  //       return true;
  //     }
      
  //     // If we get a 200, the subdomain exists
  //     setSubdomainAvailable(false);
  //     return false;
  //   } catch (error) {
  //     console.error('Error checking subdomain:', error);
  //     // Assume available if we can't check (better UX than blocking)
  //     // setSubdomainAvailable(true);
  //     // return true;
  //   } finally {
  //     setIsCheckingSubdomain(false);
  //   }
  // };

  const checkSubdomainAvailability = async (subdomain: string) => {
  if (!subdomain || subdomain.length < 3 || !/^[a-z0-9-]+$/.test(subdomain)) {
    return false;
  }

  setIsCheckingSubdomain(true);
  try {
    const response = await fetch(`${config.api.baseUrl}/api/tenants/status/${subdomain}/`);

    if (response.status === 404) {
      // Expected: subdomain is available, no need to log
      setSubdomainAvailable(true);
      return true;
    }

    if (response.ok) {
      // Subdomain exists
      setSubdomainAvailable(false);
      return false;
    }

    // Unexpected status (not 200 or 404)
    console.warn(`Unexpected response checking subdomain: ${response.status}`);
    setSubdomainAvailable(false);
    return false;
  } catch (error: any) {
    // Only log unexpected network errors
    console.error('Unexpected error checking subdomain:', error);
    setSubdomainAvailable(false);
    return false;
  } finally {
    setIsCheckingSubdomain(false);
  }
};


  // Check admin email availability
  const checkAdminEmailAvailability = async (email: string) => {
    if (!email || !email.includes('@')) {
      return false;
    }

    setIsCheckingAdminEmail(true);
    try {
      // Use a custom endpoint to check if admin email exists
      const response = await fetch(`${config.api.baseUrl}/api/accounts/check-email/?email=${encodeURIComponent(email)}`);
      
      if (response.ok) {
        const data = await response.json();
        setAdminEmailAvailable(!data.exists);
        return !data.exists;
      }
      
      // If endpoint doesn't exist or errors, assume email is available
      setAdminEmailAvailable(true);
      return true;
    } catch (error) {
      console.error('Error checking admin email:', error);
      // Assume available if we can't check
      setAdminEmailAvailable(true);
      return true;
    } finally {
      setIsCheckingAdminEmail(false);
    }
  };

  const handleRegistration = async (formData: any) => {
    try {
      setIsLoading(true);
      setLocalRegistrationError(null);
      // Reset any previous errors
      dispatch(setRegistrationStatus('pending'));
      dispatch(setRegistrationError(null));
      
      // Check subdomain availability one more time
      const isSubdomainAvailable = await checkSubdomainAvailability(formData.subdomain);
      if (!isSubdomainAvailable) {
        const error = 'This subdomain is already taken. Please choose another one.';
        setLocalRegistrationError(error);
        throw new Error(error);
      }
      
      // Check admin email availability
      const isAdminEmailAvailable = await checkAdminEmailAvailability(formData.admin_email);
      if (!isAdminEmailAvailable) {
        const error = 'This admin email is already registered. Please use a different email address.';
        setLocalRegistrationError(error);
        throw new Error(error);
      }
      
      // Register the tenant with Django backend
      const response = await fetch(`${config.api.baseUrl}/api/tenants/register/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          subdomain: formData.subdomain,
          email: formData.email,
          phone: formData.phone || '',
          address: formData.address || '',
          school_type: formData.school_type || '',
          student_capacity: formData.student_capacity || null,
          established_year: formData.established_year || null,
          admin_email: formData.admin_email,
          admin_password: formData.admin_password,
          admin_first_name: formData.admin_first_name,
          admin_last_name: formData.admin_last_name,
          admin_phone: formData.admin_phone || '',
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        let errorMessage = 'School registration failed';
        
        // Parse specific error messages from the backend
        if (errorData.error) {
          errorMessage = errorData.error;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.admin_email) {
          errorMessage = `Admin email: ${errorData.admin_email[0]}`;
        } else if (errorData.subdomain) {
          errorMessage = `Subdomain: ${errorData.subdomain[0]}`;
        } else if (errorData.name) {
          errorMessage = `School name: ${errorData.name[0]}`;
        }
        
        // Make error messages more user-friendly
        if (errorMessage.includes('already exists')) {
          if (errorMessage.includes('email')) {
            errorMessage = 'This admin email is already registered. Please use a different email address.';
          } else if (errorMessage.includes('subdomain')) {
            errorMessage = 'This subdomain is already taken. Please choose another one.';
          }
        }
        
        setLocalRegistrationError(errorMessage);
        throw new Error(errorMessage);
      }
      
      const data = await response.json();
      
      // Store tenant ID and admin email in localStorage for future reference
      localStorage.setItem('tenantId', data.tenant_id);
      localStorage.setItem('adminEmail', formData.admin_email);
      localStorage.setItem('schoolData', JSON.stringify({
        name: formData.name,
        subdomain: formData.subdomain,
        email: formData.email,
        admin_email: formData.admin_email
      }));
      
      dispatch(setRegistrationStatus('success'));
      
      // Redirect to registration success page
      router.push('/registration-success');
    } catch (error: any) {
      console.error('Registration error:', error);
      dispatch(setRegistrationStatus('error'));
      dispatch(setRegistrationError(
        error.message || 'Registration failed'
      ));
    } finally {
      setIsLoading(false);
    }
  };


  const generateSubdomain = (schoolName: string) => {
  if (!schoolName) return '';

  const newSubdomain = schoolName
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  setSubdomain(newSubdomain);
  return newSubdomain;
};

  // const generateSubdomain = (schoolName: string) => {
  //   if (!schoolName) return '';
    
  //   const newSubdomain = schoolName
  //     .toLowerCase()
  //     .replace(/[^a-z0-9-]/g, '-')
  //     .replace(/-+/g, '-')
  //     .replace(/^-|-$/g, '');
    
  //   setSubdomain(newSubdomain);
    
  //   // Check availability after a short delay
  //   if (newSubdomain.length >= 3) {
  //     setTimeout(() => {
  //       checkSubdomainAvailability(newSubdomain);
  //     }, 500);
  //   }
    
  //   return newSubdomain;
  // };

  return {
    handleRegistration,
    generateSubdomain,
    checkAdminEmailAvailability,
    checkSubdomainAvailability,
    isLoading,
    isCheckingSubdomain,
    isCheckingAdminEmail,
    subdomainAvailable,
    adminEmailAvailable,
    subdomain,
    registrationError,
  };
}; 