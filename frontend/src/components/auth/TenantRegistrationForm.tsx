// 'use client';

// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { motion } from 'framer-motion';
// import { registerTenant } from '@/services/api';

// type FormData = {
//   name: string;
//   subdomain: string;
//   email: string;
//   phone: string;
//   address: string;
//   school_type: string;
//   student_capacity: string;
//   established_year: string;
//   admin_email: string;
//   admin_password: string;
//   admin_confirm_password: string;
//   admin_first_name: string;
//   admin_last_name: string;
//   admin_phone: string;
// };

// // Define a separate type for API submission
// type SubmitData = {
//   name: string;
//   subdomain: string;
//   email: string;
//   phone: string | null;
//   address: string | null;
//   school_type: string | null;
//   student_capacity: number | null;
//   established_year: number | null;
//   admin_email: string;
//   admin_password: string;
//   admin_first_name: string;
//   admin_last_name: string;
//   admin_phone: string | null;
// };

// const initialFormData: FormData = {
//   name: '',
//   subdomain: '',
//   email: '',
//   phone: '',
//   address: '',
//   school_type: '',
//   student_capacity: '',
//   established_year: '',
//   admin_email: '',
//   admin_password: '',
//   admin_confirm_password: '',
//   admin_first_name: '',
//   admin_last_name: '',
//   admin_phone: '',
// };

// export function TenantRegistrationForm() {
//   const [formData, setFormData] = useState<FormData>(initialFormData);
//   const [errors, setErrors] = useState<Partial<FormData>>({});
//   const [isLoading, setIsLoading] = useState(false);
//   const [isCheckingEmail, setIsCheckingEmail] = useState(false);
//   const [step, setStep] = useState(1);
//   const router = useRouter();

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
//     const { name, value } = e.target;
    
//     // Generate subdomain from school name
//     if (name === 'name' && !formData.subdomain) {
//       const subdomain = value.toLowerCase().replace(/[^a-z0-9]/g, '-');
//       setFormData({ ...formData, [name]: value, subdomain });
//     } else {
//       setFormData({ ...formData, [name]: value });
//     }
    
//     // Clear error when field is edited
//     if (errors[name as keyof FormData]) {
//       setErrors({ ...errors, [name]: undefined });
//     }
//   };

//   // Check if admin email already exists
//   const checkAdminEmail = async (email: string): Promise<boolean> => {
//     if (!email || !/\S+@\S+\.\S+/.test(email)) return false;
    
//     setIsCheckingEmail(true);
//     try {
//       const response = await fetch(`/api/accounts/check-email/${encodeURIComponent(email)}/`, {
//         method: 'HEAD',
//       });
      
//       return response.status === 200;
//     } catch (error) {
//       console.error('Error checking email:', error);
//       return false;
//     } finally {
//       setIsCheckingEmail(false);
//     }
//   };

//   // Check if subdomain already exists
//   const checkSubdomain = async (subdomain: string): Promise<boolean> => {
//     if (!subdomain || !/^[a-z0-9-]+$/.test(subdomain)) return false;
    
//     try {
//       const response = await fetch(`/api/tenants/status/${encodeURIComponent(subdomain)}/`, {
//         method: 'HEAD',
//       });
      
//       return response.status === 200;
//     } catch (error) {
//       console.error('Error checking subdomain:', error);
//       return false;
//     }
//   };

//   const validateStep = async (currentStep: number) => {
//     const newErrors: Partial<FormData> = {};
    
//     if (currentStep === 1) {
//       if (!formData.name) newErrors.name = 'School name is required';
//       if (!formData.subdomain) newErrors.subdomain = 'Subdomain is required';
//       else if (!/^[a-z0-9-]+$/.test(formData.subdomain)) {
//         newErrors.subdomain = 'Subdomain can only contain lowercase letters, numbers, and hyphens';
//       } else {
//         // Check if subdomain already exists
//         try {
//           const subdomainExists = await checkSubdomain(formData.subdomain);
//           if (subdomainExists) {
//             newErrors.subdomain = 'This subdomain is already taken';
//           }
//         } catch (error) {
//           console.error('Error checking subdomain:', error);
//         }
//       }
//       if (!formData.email) newErrors.email = 'Email is required';
//       else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
//     } else if (currentStep === 2) {
//       if (!formData.admin_email) newErrors.admin_email = 'Admin email is required';
//       else if (!/\S+@\S+\.\S+/.test(formData.admin_email)) newErrors.admin_email = 'Admin email is invalid';
//       else {
//         // Check if admin email already exists
//         try {
//           const emailExists = await checkAdminEmail(formData.admin_email);
//           if (emailExists) {
//             newErrors.admin_email = 'A user with this email already exists';
//           }
//         } catch (error) {
//           console.error('Error checking admin email:', error);
//         }
//       }
      
//       if (!formData.admin_password) newErrors.admin_password = 'Password is required';
//       else if (formData.admin_password.length < 8) newErrors.admin_password = 'Password must be at least 8 characters';
//       if (formData.admin_password !== formData.admin_confirm_password) {
//         newErrors.admin_confirm_password = 'Passwords do not match';
//       }
//       if (!formData.admin_first_name) newErrors.admin_first_name = 'First name is required';
//       if (!formData.admin_last_name) newErrors.admin_last_name = 'Last name is required';
//     }
    
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleNext = async () => {
//     if (await validateStep(step)) {
//       setStep(step + 1);
//     }
//   };

//   const handlePrevious = () => {
//     setStep(step - 1);
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
    
//     if (!(await validateStep(step))) return;
    
//     setIsLoading(true);
    
//     try {
//       // Remove confirm password as it's not needed in the API
//       const { admin_confirm_password, ...rest } = formData;
      
//       // Create a properly typed object for submission
//       const submitData: SubmitData = {
//         name: rest.name.trim(),
//         subdomain: rest.subdomain.trim(),
//         email: rest.email.trim(),
//         phone: rest.phone.trim() || null,
//         address: rest.address.trim() || null,
//         school_type: rest.school_type || null,
//         admin_email: rest.admin_email.trim(),
//         admin_password: rest.admin_password,
//         admin_first_name: rest.admin_first_name.trim(),
//         admin_last_name: rest.admin_last_name.trim(),
//         admin_phone: rest.admin_phone.trim() || null,
//         student_capacity: null,
//         established_year: null
//       };
      
//       // Convert string values to numbers for numeric fields
//       if (rest.student_capacity && rest.student_capacity.trim() !== '') {
//         const capacity = parseInt(rest.student_capacity, 10);
//         if (!isNaN(capacity) && capacity > 0) {
//           submitData.student_capacity = capacity;
//         }
//       }
      
//       if (rest.established_year && rest.established_year.trim() !== '') {
//         const year = parseInt(rest.established_year, 10);
//         if (!isNaN(year) && year > 0) {
//           submitData.established_year = year;
//         }
//       }
      
//       console.log('Submitting tenant data:', submitData);
      
//       try {
//         // Use the API service
//         const data = await registerTenant(submitData);
//         console.log('Registration successful:', data);
        
//         if (data && data.tenant_id) {
//           // Redirect to success page with tenant ID
//           router.push(`/registration-success?tenant_id=${data.tenant_id}`);
//         } else if (data && data.success) {
//           // Generic success without tenant_id
//           router.push(`/registration-success`);
//         } else {
//           // Unexpected response format
//           console.error('Unexpected response format:', data);
//           setErrors({ name: 'Registration successful but received an unexpected response format' });
//         }
//       } catch (apiError) {
//         // Handle API errors
//         console.error('API error:', apiError);
//         throw apiError; // Re-throw to be caught by the outer catch block
//       }
//     } catch (error) {
//       console.error('Registration error:', error);
      
//       // Parse the error message to extract field-specific errors
//       const errorMessage = error instanceof Error ? error.message : 'An error occurred during registration';
      
//       // Check for field-specific errors in the format "field: message"
//       if (errorMessage.includes(':')) {
//         const newErrors: Partial<FormData> = {};
        
//         // Split by semicolon for multiple field errors
//         const fieldErrors = errorMessage.split(';').map(err => err.trim());
        
//         fieldErrors.forEach(fieldError => {
//           // Split by first colon to separate field name and error message
//           const colonIndex = fieldError.indexOf(':');
//           if (colonIndex > -1) {
//             const field = fieldError.substring(0, colonIndex).trim();
//             const message = fieldError.substring(colonIndex + 1).trim();
            
//             // Map backend field names to frontend form fields
//             switch (field) {
//               case 'name':
//               case 'subdomain':
//               case 'email':
//               case 'phone':
//               case 'address':
//               case 'school_type':
//               case 'student_capacity':
//               case 'established_year':
//                 newErrors[field as keyof FormData] = message;
//                 break;
//               case 'admin_email':
//               case 'admin_password':
//               case 'admin_first_name':
//               case 'admin_last_name':
//               case 'admin_phone':
//                 newErrors[field as keyof FormData] = message;
//                 // If we're on step 1 but get admin field errors, move to step 2
//                 if (step === 1 && field.startsWith('admin_')) {
//                   setStep(2);
//                 }
//                 break;
//               default:
//                 // For any other errors, show on the name field
//                 newErrors.name = `${field}: ${message}`;
//             }
//           }
//         });
        
//         if (Object.keys(newErrors).length > 0) {
//           setErrors(newErrors);
//         } else {
//           // Fallback for general errors
//           setErrors({ name: errorMessage });
//         }
//       } else {
//         // General error not in field:message format
//         setErrors({ name: errorMessage });
//       }
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="bg-white rounded-lg shadow-lg p-8 max-w-3xl mx-auto">
//       <h2 className="heading-3 mb-6 text-center">Register Your School</h2>
      
//       <div className="mb-8">
//         <div className="flex items-center justify-between">
//           <div className={`flex-1 h-1 ${step >= 1 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
//           <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}>1</div>
//           <div className={`flex-1 h-1 ${step >= 2 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
//           <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}>2</div>
//           <div className={`flex-1 h-1 ${step >= 3 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
//           <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}>3</div>
//           <div className={`flex-1 h-1 ${step >= 3 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
//         </div>
//         <div className="flex justify-between mt-2 text-sm text-gray-600">
//           <span>School Details</span>
//           <span>Admin Account</span>
//           <span>Confirmation</span>
//         </div>
//       </div>

//       <form onSubmit={handleSubmit}>
//         {step === 1 && (
//           <motion.div
//             initial={{ opacity: 0, x: 20 }}
//             animate={{ opacity: 1, x: 0 }}
//             exit={{ opacity: 0, x: -20 }}
//             className="space-y-4"
//           >
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
//                   School Name*
//                 </label>
//                 <input
//                   type="text"
//                   id="name"
//                   name="name"
//                   value={formData.name}
//                   onChange={handleChange}
//                   className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
//                     errors.name ? 'border-red-500' : 'border-gray-300'
//                   }`}
//                 />
//                 {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
//               </div>
              
//               <div>
//                 <label htmlFor="subdomain" className="block text-sm font-medium text-gray-700 mb-1">
//                   Subdomain* (yourschool.example.com)
//                 </label>
//                 <input
//                   type="text"
//                   id="subdomain"
//                   name="subdomain"
//                   value={formData.subdomain}
//                   onChange={handleChange}
//                   className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
//                     errors.subdomain ? 'border-red-500' : 'border-gray-300'
//                   }`}
//                 />
//                 {errors.subdomain && <p className="mt-1 text-sm text-red-600">{errors.subdomain}</p>}
//               </div>
//             </div>
            
//             <div>
//               <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
//                 School Email Address*
//               </label>
//               <input
//                 type="email"
//                 id="email"
//                 name="email"
//                 value={formData.email}
//                 onChange={handleChange}
//                 className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
//                   errors.email ? 'border-red-500' : 'border-gray-300'
//                 }`}
//               />
//               {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
//             </div>
            
//             <div>
//               <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
//                 School Phone Number
//               </label>
//               <input
//                 type="tel"
//                 id="phone"
//                 name="phone"
//                 value={formData.phone}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
//               />
//             </div>
            
//             <div>
//               <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
//                 School Address
//               </label>
//               <textarea
//                 id="address"
//                 name="address"
//                 value={formData.address}
//                 onChange={handleChange}
//                 rows={3}
//                 className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
//               />
//             </div>
            
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//               <div>
//                 <label htmlFor="school_type" className="block text-sm font-medium text-gray-700 mb-1">
//                   School Type
//                 </label>
//                 <select
//                   id="school_type"
//                   name="school_type"
//                   value={formData.school_type}
//                   onChange={handleChange}
//                   className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
//                 >
//                   <option value="">Select Type</option>
//                   <option value="primary">Primary School</option>
//                   <option value="secondary">Secondary School</option>
//                   <option value="high">High School</option>
//                   <option value="college">College</option>
//                   <option value="university">University</option>
//                   <option value="other">Other</option>
//                 </select>
//               </div>
              
//               <div>
//                 <label htmlFor="student_capacity" className="block text-sm font-medium text-gray-700 mb-1">
//                   Student Capacity
//                 </label>
//                 <input
//                   type="number"
//                   id="student_capacity"
//                   name="student_capacity"
//                   value={formData.student_capacity}
//                   onChange={handleChange}
//                   className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
//                 />
//               </div>
              
//               <div>
//                 <label htmlFor="established_year" className="block text-sm font-medium text-gray-700 mb-1">
//                   Established Year
//                 </label>
//                 <input
//                   type="number"
//                   id="established_year"
//                   name="established_year"
//                   value={formData.established_year}
//                   onChange={handleChange}
//                   className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
//                 />
//               </div>
//             </div>
            
//             <div className="flex justify-end mt-6">
//               <button
//                 type="button"
//                 onClick={handleNext}
//                 className="btn-primary"
//               >
//                 Next Step
//               </button>
//             </div>
//           </motion.div>
//         )}
        
//         {step === 2 && (
//           <motion.div
//             initial={{ opacity: 0, x: 20 }}
//             animate={{ opacity: 1, x: 0 }}
//             exit={{ opacity: 0, x: -20 }}
//             className="space-y-4"
//           >
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label htmlFor="admin_first_name" className="block text-sm font-medium text-gray-700 mb-1">
//                   First Name*
//                 </label>
//                 <input
//                   type="text"
//                   id="admin_first_name"
//                   name="admin_first_name"
//                   value={formData.admin_first_name}
//                   onChange={handleChange}
//                   className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
//                     errors.admin_first_name ? 'border-red-500' : 'border-gray-300'
//                   }`}
//                 />
//                 {errors.admin_first_name && <p className="mt-1 text-sm text-red-600">{errors.admin_first_name}</p>}
//               </div>
              
//               <div>
//                 <label htmlFor="admin_last_name" className="block text-sm font-medium text-gray-700 mb-1">
//                   Last Name*
//                 </label>
//                 <input
//                   type="text"
//                   id="admin_last_name"
//                   name="admin_last_name"
//                   value={formData.admin_last_name}
//                   onChange={handleChange}
//                   className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
//                     errors.admin_last_name ? 'border-red-500' : 'border-gray-300'
//                   }`}
//                 />
//                 {errors.admin_last_name && <p className="mt-1 text-sm text-red-600">{errors.admin_last_name}</p>}
//               </div>
//             </div>
            
//             <div>
//               <label htmlFor="admin_email" className="block text-sm font-medium text-gray-700 mb-1">
//                 Admin Email Address*
//               </label>
//               <input
//                 type="email"
//                 id="admin_email"
//                 name="admin_email"
//                 value={formData.admin_email}
//                 onChange={handleChange}
//                 className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
//                   errors.admin_email ? 'border-red-500' : 'border-gray-300'
//                 }`}
//               />
//               {errors.admin_email && <p className="mt-1 text-sm text-red-600">{errors.admin_email}</p>}
//             </div>
            
//             <div>
//               <label htmlFor="admin_phone" className="block text-sm font-medium text-gray-700 mb-1">
//                 Admin Phone Number
//               </label>
//               <input
//                 type="tel"
//                 id="admin_phone"
//                 name="admin_phone"
//                 value={formData.admin_phone}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
//               />
//             </div>
            
//             <div>
//               <label htmlFor="admin_password" className="block text-sm font-medium text-gray-700 mb-1">
//                 Password*
//               </label>
//               <input
//                 type="password"
//                 id="admin_password"
//                 name="admin_password"
//                 value={formData.admin_password}
//                 onChange={handleChange}
//                 className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
//                   errors.admin_password ? 'border-red-500' : 'border-gray-300'
//                 }`}
//               />
//               {errors.admin_password && <p className="mt-1 text-sm text-red-600">{errors.admin_password}</p>}
//             </div>
            
//             <div>
//               <label htmlFor="admin_confirm_password" className="block text-sm font-medium text-gray-700 mb-1">
//                 Confirm Password*
//               </label>
//               <input
//                 type="password"
//                 id="admin_confirm_password"
//                 name="admin_confirm_password"
//                 value={formData.admin_confirm_password}
//                 onChange={handleChange}
//                 className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
//                   errors.admin_confirm_password ? 'border-red-500' : 'border-gray-300'
//                 }`}
//               />
//               {errors.admin_confirm_password && (
//                 <p className="mt-1 text-sm text-red-600">{errors.admin_confirm_password}</p>
//               )}
//             </div>
            
//             <div className="flex justify-between mt-6">
//               <button
//                 type="button"
//                 onClick={handlePrevious}
//                 className="btn-secondary"
//               >
//                 Previous
//               </button>
//               <button
//                 type="button"
//                 onClick={handleNext}
//                 className="btn-primary"
//               >
//                 Next Step
//               </button>
//             </div>
//           </motion.div>
//         )}
        
//         {step === 3 && (
//           <motion.div
//             initial={{ opacity: 0, x: 20 }}
//             animate={{ opacity: 1, x: 0 }}
//             exit={{ opacity: 0, x: -20 }}
//             className="space-y-6"
//           >
//             <div>
//               <h3 className="text-xl font-semibold mb-4">Review Your Information</h3>
              
//               <div className="bg-gray-50 p-4 rounded-lg space-y-4">
//                 <div>
//                   <h4 className="font-medium text-gray-700">School Information</h4>
//                   <div className="grid grid-cols-2 gap-2 mt-2">
//                     <div className="text-sm text-gray-600">Name:</div>
//                     <div className="text-sm font-medium">{formData.name}</div>
                    
//                     <div className="text-sm text-gray-600">Subdomain:</div>
//                     <div className="text-sm font-medium">{formData.subdomain}</div>
                    
//                     <div className="text-sm text-gray-600">Email:</div>
//                     <div className="text-sm font-medium">{formData.email}</div>
                    
//                     <div className="text-sm text-gray-600">Phone:</div>
//                     <div className="text-sm font-medium">{formData.phone || 'Not provided'}</div>
                    
//                     <div className="text-sm text-gray-600">School Type:</div>
//                     <div className="text-sm font-medium">{formData.school_type || 'Not provided'}</div>
//                   </div>
//                 </div>
                
//                 <div>
//                   <h4 className="font-medium text-gray-700">Admin Information</h4>
//                   <div className="grid grid-cols-2 gap-2 mt-2">
//                     <div className="text-sm text-gray-600">Name:</div>
//                     <div className="text-sm font-medium">
//                       {formData.admin_first_name} {formData.admin_last_name}
//                     </div>
                    
//                     <div className="text-sm text-gray-600">Email:</div>
//                     <div className="text-sm font-medium">{formData.admin_email}</div>
                    
//                     <div className="text-sm text-gray-600">Phone:</div>
//                     <div className="text-sm font-medium">{formData.admin_phone || 'Not provided'}</div>
//                   </div>
//                 </div>
//               </div>
//             </div>
            
//             <div className="bg-blue-50 p-4 rounded-lg">
//               <p className="text-sm text-blue-700">
//                 By submitting this form, you agree to our Terms of Service and Privacy Policy. Your school registration will be reviewed by our team, and you will be notified once it is approved.
//               </p>
//             </div>
            
//             <div className="flex justify-between mt-6">
//               <button
//                 type="button"
//                 onClick={handlePrevious}
//                 className="btn-secondary"
//               >
//                 Previous
//               </button>
//               <button
//                 type="submit"
//                 disabled={isLoading}
//                 className="btn-primary"
//               >
//                 {isLoading ? (
//                   <span className="flex items-center">
//                     <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                     </svg>
//                     Processing...
//                   </span>
//                 ) : (
//                   'Submit Registration'
//                 )}
//               </button>
//             </div>
//           </motion.div>
//         )}
//       </form>
//     </div>
//   );
// } 