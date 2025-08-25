import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { SignUpSchema, RegistrationFormData } from './schema';
import { StepIndicator } from './Step-Indicator';
import { BasicInformationStep, SchoolDetailsStep, AdministratorStep, SecurityStep } from './Form-Step';
import { REGISTRATION_STEPS } from '../../../constants/create-school-form';
import { useSchoolRegistration } from '@/hooks/authentication';

// Enhanced numeric validation utility
const validateAndConvertToNumber = (value: any, fieldName: string): number | undefined => {
  // If value is undefined, null, or empty string, return undefined (optional field)
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  // Convert to number
  const numericValue = Number(value);
  
  // Check if conversion resulted in NaN
  if (isNaN(numericValue)) {
    throw new Error(`${fieldName} must be a valid number. Please enter only numeric values.`);
  }
  
  // Check if it's a positive integer for these specific fields
  if (numericValue <= 0) {
    throw new Error(`${fieldName} must be a positive number greater than 0.`);
  }
  
  // Check if it's a whole number (no decimals)
  if (!Number.isInteger(numericValue)) {
    throw new Error(`${fieldName} must be a whole number (no decimal places).`);
  }
  
  return numericValue;
};

// Specific validation for established year
const validateEstablishedYear = (value: any): number | undefined => {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  
  const year = validateAndConvertToNumber(value, 'Established Year');
  
  if (year) {
    const currentYear = new Date().getFullYear();
    const minYear = 1800; // Reasonable minimum year for school establishment
    
    if (year < minYear || year > currentYear) {
      throw new Error(`Established Year must be between ${minYear} and ${currentYear}.`);
    }
  }
  
  return year;
};

// Specific validation for student capacity
const validateStudentCapacity = (value: any): number | undefined => {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  
  const capacity = validateAndConvertToNumber(value, 'Student Capacity');
  
  if (capacity) {
    const maxCapacity = 50000; // Reasonable maximum capacity
    const minCapacity = 1;
    
    if (capacity < minCapacity || capacity > maxCapacity) {
      throw new Error(`Student Capacity must be between ${minCapacity} and ${maxCapacity}.`);
    }
  }
  
  return capacity;
};

// Main School Registration Form Component
export const SchoolRegistrationForm = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const steps = REGISTRATION_STEPS;

  const {
    handleRegistration,
    isLoading,
    registrationError
  } = useSchoolRegistration();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(SignUpSchema),
    mode: 'onBlur',
  });

  const onSubmit = async (data: RegistrationFormData) => {
    setApiError(null);
    
    // Only submit on the last step
    if (currentStep !== steps.length) {
      handleNext();
      return;
    }

    try {
      // Enhanced numeric validation and conversion
      let establishedYear: number | undefined;
      let studentCapacity: number | undefined;
      
      try {
        establishedYear = validateEstablishedYear(data.established_year);
      } catch (error: any) {
        throw new Error(`Validation Error: ${error.message}`);
      }
      
      try {
        studentCapacity = validateStudentCapacity(data.student_capacity);
      } catch (error: any) {
        throw new Error(`Validation Error: ${error.message}`);
      }

      // Create formatted data with validated numeric fields
      const formattedData = {
        ...data,
        established_year: establishedYear,
        student_capacity: studentCapacity
      };

      await handleRegistration(formattedData);
      setCompletedSteps((prev) => [...prev, currentStep]);
      // Success handled by hook (redirect)
    } catch (error: any) {
      setApiError(error.message || registrationError || 'Registration failed');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInformationStep
            register={register}
            errors={errors}
            setValue={setValue}
            watch={watch}
          />
        );
      case 2:
        return (
          <SchoolDetailsStep
            register={register}
            errors={errors}
            setValue={setValue}
            watch={watch}
          />
        );
      case 3:
        return (
          <AdministratorStep
            register={register}
            errors={errors}
            setValue={setValue}
            watch={watch}
          />
        );
      case 4:
        return (
          <SecurityStep
            register={register}
            errors={errors}
            setValue={setValue}
            watch={watch}
          />
        );
      default:
        return null;
    }
  };

  const validateCurrentStep = async () => {
    const fields = watch();
    
    try {
      // Validate fields based on current step
      switch (currentStep) {
        case 1:
          // Basic Information validation
          if (!fields.name || !fields.subdomain || !fields.email) {
            setApiError('Please fill in all required fields');
            return false;
          }
          break;
          
        case 2:
          // School Details validation (including numeric fields)
          if (!fields.school_type) {
            setApiError('Please select a school type');
            return false;
          }
          
          // Validate numeric fields if they have values
          try {
            if (fields.established_year) {
              validateEstablishedYear(fields.established_year);
            }
            if (fields.student_capacity) {
              validateStudentCapacity(fields.student_capacity);
            }
          } catch (error: any) {
            setApiError(error.message);
            return false;
          }
          break;
          
        case 3:
          // Administrator validation
          if (!fields.admin_email || !fields.admin_first_name || !fields.admin_last_name) {
            setApiError('Please fill in all administrator information');
            return false;
          }
          break;
          
        case 4:
          // Security validation
          if (!fields.admin_password || !fields.confirm_password) {
            setApiError('Please fill in all password fields');
            return false;
          }
          if (fields.admin_password !== fields.confirm_password) {
            setApiError('Passwords do not match');
            return false;
          }
          break;
      }
      
      setApiError(null);
      return true;
    } catch (error) {
      console.error('Validation error:', error);
      setApiError('An unexpected validation error occurred. Please try again.');
      return false;
    }
  };

  const handleNext = async () => {
    if (currentStep < steps.length) {
      const isValid = await validateCurrentStep();
      if (!isValid) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setCompletedSteps((prev) => [...prev, currentStep]);
      setCurrentStep((prev) => prev + 1);
      setApiError(null);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      setApiError(null);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <StepIndicator steps={steps} currentStep={currentStep} completedSteps={completedSteps} />
      
      {apiError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg flex items-start gap-3">
          <span className="text-red-500 font-bold text-lg">⚠️</span>
          <div>
            <p className="font-semibold">Validation Error</p>
            <p className="text-sm">{apiError}</p>
          </div>
        </div>
      )}
      
      {renderStep()}
      
      <div className="flex justify-between mt-8">
        <button
          type="button"
          onClick={handleBack}
          disabled={currentStep === 1 || isLoading}
          className="flex items-center px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="mr-2" size={20} /> Back
        </button>
        
        {currentStep < steps.length ? (
          <button
            type="button"
            onClick={handleNext}
            disabled={isLoading}
            className="flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Validating...
              </>
            ) : (
              <>Next <ChevronRight className="ml-2" size={20} /></>
            )}
          </button>
        ) : (
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting...
              </>
            ) : (
              'Create School'
            )}
          </button>
        )}
      </div>
    </form>
  );
};














// import React, { useState } from 'react';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { ChevronLeft, ChevronRight } from 'lucide-react';

// import { SignUpSchema, RegistrationFormData } from './sign-up/schema';
// import { StepIndicator } from './sign-up/Step-Indicator';
// import { BasicInformationStep, SchoolDetailsStep, AdministratorStep, SecurityStep } from './sign-up/Form-Step';
// import { REGISTRATION_STEPS } from '../../constants/create-school-form';
// import { useSchoolRegistration } from '@/hooks/authentication';

// // Main School Registration Form Component
// export const SchoolRegistrationForm = () => {
//   const [currentStep, setCurrentStep] = useState(1);
//   const [completedSteps, setCompletedSteps] = useState<number[]>([]);
//   const [apiError, setApiError] = useState<string | null>(null);
//   const steps = REGISTRATION_STEPS;

//   const {
//     handleRegistration,
//     isLoading,
//     registrationError
//   } = useSchoolRegistration();

//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//     watch,
//     setValue,
//     reset,
//   } = useForm<RegistrationFormData>({
//     resolver: zodResolver(SignUpSchema),
//     mode: 'onBlur',
//   });

//   const onSubmit = async (data: RegistrationFormData) => {
//     setApiError(null);
//     // Only submit on the last step
//     if (currentStep !== steps.length) {
//       handleNext();
//       return;
//     }

//     try {
//       // Ensure numeric fields are properly typed
//       const formattedData = {
//         ...data,
//         established_year: data.established_year ? parseInt(String(data.established_year), 10) : undefined,
//         student_capacity: data.student_capacity ? parseInt(String(data.student_capacity), 10) : undefined
//       };

//       if (formattedData.established_year && isNaN(formattedData.established_year)) {
//         throw new Error('Invalid established year');
//       }

//       if (formattedData.student_capacity && isNaN(formattedData.student_capacity)) {
//         throw new Error('Invalid student capacity');
//       }

//       await handleRegistration(formattedData);
//       setCompletedSteps((prev) => [...prev, currentStep]);
//       // Success handled by hook (redirect)
//     } catch (error: any) {
//       setApiError(error.message || registrationError || 'Registration failed');
//       window.scrollTo({ top: 0, behavior: 'smooth' });
//     }
//   };

//   const renderStep = () => {
//     switch (currentStep) {
//       case 1:
//         return (
//           <BasicInformationStep
//             register={register}
//             errors={errors}
//             setValue={setValue}
//             watch={watch}
//           />
//         );
//       case 2:
//         return (
//           <SchoolDetailsStep
//             register={register}
//             errors={errors}
//             setValue={setValue}
//             watch={watch}
//           />
//         );
//       case 3:
//         return (
//           <AdministratorStep
//             register={register}
//             errors={errors}
//             setValue={setValue}
//             watch={watch}
//           />
//         );
//       case 4:
//         return (
//           <SecurityStep
//             register={register}
//             errors={errors}
//             setValue={setValue}
//             watch={watch}
//           />
//         );
//       default:
//         return null;
//     }
//   };

//   const validateCurrentStep = async () => {
//     const fields = watch();
    
//     try {
//       // Validate fields based on current step
//       switch (currentStep) {
//         case 1:
//           // Basic Information validation
//           if (!fields.name || !fields.subdomain || !fields.email) {
//             setApiError('Please fill in all required fields');
//             return false;
//           }
//           break;
//         case 2:
//           // School Details validation
//           if (!fields.school_type) {
//             setApiError('Please select a school type');
//             return false;
//           }
//           break;
//         case 3:
//           // Administrator validation
//           if (!fields.admin_email || !fields.admin_first_name || !fields.admin_last_name) {
//             setApiError('Please fill in all administrator information');
//             return false;
//           }
//           break;
//         case 4:
//           // Security validation
//           if (!fields.admin_password || !fields.confirm_password) {
//             setApiError('Please fill in all password fields');
//             return false;
//           }
//           if (fields.admin_password !== fields.confirm_password) {
//             setApiError('Passwords do not match');
//             return false;
//           }
//           break;
//       }
      
//       setApiError(null);
//       return true;
//     } catch (error) {
//       console.error('Validation error:', error);
//       return false;
//     }
//   };

//   const handleNext = async () => {
//     if (currentStep < steps.length) {
//       const isValid = await validateCurrentStep();
//       if (!isValid) {
//         window.scrollTo({ top: 0, behavior: 'smooth' });
//         return;
//       }

//       setCompletedSteps((prev) => [...prev, currentStep]);
//       setCurrentStep((prev) => prev + 1);
//       setApiError(null);
//     }
//   };

//   const handleBack = () => {
//     if (currentStep > 1) {
//       setCurrentStep((prev) => prev - 1);
//       setApiError(null);
//     }
//   };

//   return (
//     <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
//       <StepIndicator steps={steps} currentStep={currentStep} completedSteps={completedSteps} />
//       {apiError && (
//         <div className="bg-red-100 text-red-700 p-3 rounded-lg flex items-center gap-2">
//           <span>⚠️</span> {apiError}
//         </div>
//       )}
//       {renderStep()}
//       <div className="flex justify-between mt-8">
//         <button
//           type="button"
//           onClick={handleBack}
//           disabled={currentStep === 1 || isLoading}
//           className="flex items-center px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:opacity-50"
//         >
//           <ChevronLeft className="mr-2" size={20} /> Back
//         </button>
//         {currentStep < steps.length ? (
//           <button
//             type="button"
//             onClick={handleNext}
//             disabled={isLoading}
//             className="flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
//           >
//             {isLoading ? (
//               <>
//                 <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                 </svg>
//                 Validating...
//               </>
//             ) : (
//               <>Next <ChevronRight className="ml-2" size={20} /></>
//             )}
//           </button>
//         ) : (
//           <button
//             type="submit"
//             disabled={isLoading}
//             className="flex items-center px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
//           >
//             {isLoading ? (
//               <>
//                 <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                 </svg>
//                 Submitting...
//               </>
//             ) : (
//               'Create School'
//             )}
//           </button>
//         )}
//       </div>
//     </form>
//   );
// };