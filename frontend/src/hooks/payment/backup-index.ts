"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js"
import { loadStripe } from "@stripe/stripe-js"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { onGetStripeClientSecret, onTransferCommisson } from "@/actions/payments"
import { onCreatedNewSchool } from "@/actions/schools"
import { CreateSchoolSchema } from "@/components/forms/create-school/schema"
import { useMutation, useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

const isDevelopment = process.env.NODE_ENV !== 'production'

// Stripe Elements options for better accessibility
const CARD_ELEMENT_OPTIONS = {
    style: {
        base: {
            color: '#32325d',
            fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
            fontSmoothing: 'antialiased',
            fontSize: '16px',
            '::placeholder': {
                color: '#aab7c4'
            }
        },
        invalid: {
            color: '#fa755a',
            iconColor: '#fa755a'
        }
    },
    hidePostalCode: true,
    classes: {
        base: 'StripeElement',
        focus: 'StripeElement--focus',
        empty: 'StripeElement--empty',
        invalid: 'StripeElement--invalid'
    }
}

export const useStripeElements = () => {
    const StripePromise = async () => {
        if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISH_KEY) {
            throw new Error("Stripe publishable key is not configured")
        }
        return await loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISH_KEY)
    }
    return { StripePromise, CARD_ELEMENT_OPTIONS }
}

export const usePayments = (
    userId: string,
    affiliate: boolean,
    stripeId?: string
) => {
    const [isCategory, setIsCategory] = useState<string | undefined>()
    const stripe = useStripe()
    const elements = useElements()
    const router = useRouter()

    const {
        register,
        handleSubmit,
        formState: { errors },
        watch,
        reset,
        setValue
    } = useForm<z.infer<typeof CreateSchoolSchema>>({
        resolver: zodResolver(CreateSchoolSchema),
        defaultValues: {
            category: "",
        }
    })

    useEffect(() => {
        const category = watch(({ category }) => {
            if (category) {
                setIsCategory(category)
            }
        })
        return () => category.unsubscribe()
    }, [watch])

    const { data: Intent, isPending: creatingIntent } = useQuery({
        queryKey: ["payment-intent"],
        queryFn: () => onGetStripeClientSecret(),
        retry: 1,
        enabled: !isDevelopment // Only fetch payment intent in production
    })

    const { mutateAsync: createSchool, isPending } = useMutation({
        mutationFn: async (data: z.infer<typeof CreateSchoolSchema>) => {
            try {
                console.log("createSchool mutation started with data:", { 
                    category: data.category,
                    name: data.name
                });
                
                // Get the complete school data from localStorage
                let completeSchoolData = data;
                try {
                    const storedData = localStorage.getItem("schoolFormData");
                    console.log("Retrieved stored school data:", !!storedData);
                    if (storedData) {
                        const parsedData = JSON.parse(storedData);
                        console.log("Parsed stored school data:", {
                            name: parsedData.name,
                            schoolType: parsedData.schoolType,
                            plan: parsedData.plan
                        });
                        // Merge the form data with the stored data
                        completeSchoolData = {
                            ...parsedData,
                            ...data
                        };
                        console.log("Merged school data:", {
                            name: completeSchoolData.name,
                            category: completeSchoolData.category,
                            schoolType: completeSchoolData.schoolType,
                            plan: completeSchoolData.plan
                        });
                    }
                } catch (error) {
                    console.error("Error parsing stored school data:", error);
                    // Continue with the form data if there's an error
                }
                
                if (isDevelopment) {
                    console.log("Development mode detected in payment hook");
                    // In development mode, skip payment and create school directly
                    toast.info("Development mode: Skipping payment process")
                    
                    if (affiliate && stripeId) {
                        console.log("Processing affiliate commission for stripeId:", stripeId);
                        const transferResult = await onTransferCommisson(stripeId)
                        console.log("Transfer result:", transferResult);
                        if (transferResult.testMode) {
                            toast.success("Development mode: Mock commission transfer completed")
                        }
                    }
                    
                    console.log("Creating school with data:", {
                        name: completeSchoolData.name,
                        category: completeSchoolData.category,
                        schoolType: completeSchoolData.schoolType,
                        plan: completeSchoolData.plan
                    });
                    
                    // Validate required fields before creating school
                    if (!completeSchoolData.name || !completeSchoolData.category) {
                        console.error("Missing required fields:", { 
                            name: completeSchoolData.name, 
                            category: completeSchoolData.category 
                        });
                        toast.error("School name and category are required");
                        return null;
                    }
                    
                    // Wrap school creation in try/catch to handle empty error objects
                    let created;
                    try {
                        created = await onCreatedNewSchool(userId, completeSchoolData);
                        console.log("School creation result:", created);
                        
                        // Handle null, undefined or non-object responses
                        if (!created) {
                            console.error("School creation returned null or undefined");
                            toast.error("Failed to create school - server returned no response");
                            return null;
                        }
                        
                        // Handle non-object responses
                        if (typeof created !== 'object') {
                            console.error("School creation returned non-object:", created);
                            toast.error("Failed to create school - unexpected response type");
                            return null;
                        }
                        
                        // Handle empty object responses - this is the specific error you're seeing
                        if (Object.keys(created).length === 0) {
                            console.error("School creation returned empty object");
                            toast.error("Failed to create school - check if a school with this name already exists");
                            return null;
                        }
                    } catch (schoolError) {
                        console.error("Error during school creation:", schoolError);
                        if (schoolError instanceof Error) {
                            toast.error(`School creation failed: ${schoolError.message}`);
                        } else {
                            toast.error("School creation failed with an unknown error");
                        }
                        return null;
                    }
                    
                    if (created && created.status === 200) {
                        toast.success("School created successfully (Development Mode)")
                        // Clear the stored form data
                        localStorage.removeItem("schoolFormData");
                        if (created.data?.school?.[0]?.id && created.data?.school?.[0]?.channel?.[0]?.id) {
                            console.log("Redirecting to new school channel");
                            router.push(
                                `/school/${created.data.school[0].id}/channel/${created.data.school[0].channel[0].id}`
                            )
                        } else {
                            console.error("Missing school or channel ID in response:", created.data);
                            toast.error("Failed to get school information")
                        }
                    } else {
                        reset()
                        // Improved error handling for empty error objects
                        console.error("School creation failed:", created);
                        if (!created) {
                            toast.error("Failed to create school - server returned no response");
                        } else if (created.message) {
                            toast.error(created.message);
                        } else if (typeof created === 'object' && Object.keys(created).length === 0) {
                            toast.error("Failed to create school - check if a school with this name already exists");
                        } else {
                            toast.error("Failed to create school - unknown error");
                        }
                    }
                } else {
                    console.log("Production mode detected in payment hook");
                    // Production mode - handle real payment
                    if (!stripe || !elements) {
                        console.error("Stripe not initialized in payment hook:", { stripe: !!stripe, elements: !!elements });
                        toast.error("Payment system is not ready. Please try again.")
                        return null
                    }

                    // Check if we have a client secret
                    if (!Intent?.secret) {
                        console.error("No payment intent secret available:", Intent);
                        toast.error("Payment system initialization failed. Please refresh and try again.")
                        return null
                    }

                    const cardElement = elements.getElement(CardElement)
                    if (!cardElement) {
                        console.error("Card element not found in payment hook");
                        toast.error("Payment form is not ready. Please try again.")
                        return null
                    }

                    console.log("Creating payment method...")
                    // Create payment method first
                    const { error: paymentMethodError, paymentMethod } = await stripe.createPaymentMethod({
                        type: 'card',
                        card: cardElement,
                    })

                    if (paymentMethodError) {
                        console.error('Payment method error:', paymentMethodError)
                        toast.error(paymentMethodError.message || "Failed to create payment method")
                        return null
                    }

                    if (!paymentMethod) {
                        console.error("No payment method created");
                        toast.error("Failed to create payment method")
                        return null
                    }

                    console.log("Payment method created successfully:", paymentMethod.id);
                    console.log("Confirming payment with intent secret:", Intent.secret.substring(0, 10) + "...");
                    // Confirm the payment with the payment method
                    const { error, paymentIntent } = await stripe.confirmCardPayment(
                        Intent.secret,
                        {
                            payment_method: paymentMethod.id,
                            return_url: window.location.origin + '/school/create',
                        }
                    )

                    if (error) {
                        console.error('Payment error:', error)
                        toast.error(error.message || "Payment failed. Please try again.")
                        return null
                    }

                    console.log("Payment intent status:", paymentIntent?.status)
                    // For test mode, treat any response as success
                    if (Intent.testMode || paymentIntent?.status === "succeeded") {
                        console.log("Payment succeeded or test mode");
                        try {
                            if (affiliate && stripeId) {
                                const transferResult = await onTransferCommisson(stripeId)
                                if (transferResult.testMode) {
                                    toast.success("Commission transfer completed")
                                }
                            }
                            
                            // Validate required fields before creating school
                            if (!completeSchoolData.name || !completeSchoolData.category) {
                                console.error("Missing required fields:", { 
                                    name: completeSchoolData.name, 
                                    category: completeSchoolData.category 
                                });
                                toast.error("School name and category are required");
                                return null;
                            }
                            
                            // Wrap school creation in try/catch to handle empty error objects
                            let created;
                            try {
                                created = await onCreatedNewSchool(userId, completeSchoolData);
                                console.log("School creation result:", created);
                                
                                // Handle null, undefined or non-object responses
                                if (!created) {
                                    console.error("School creation returned null or undefined");
                                    toast.error("Failed to create school - server returned no response");
                                    return null;
                                }
                                
                                // Handle non-object responses
                                if (typeof created !== 'object') {
                                    console.error("School creation returned non-object:", created);
                                    toast.error("Failed to create school - unexpected response type");
                                    return null;
                                }
                                
                                // Handle empty object responses - this is the specific error you're seeing
                                if (Object.keys(created).length === 0) {
                                    console.error("School creation returned empty object");
                                    toast.error("Failed to create school - check if a school with this name already exists");
                                    return null;
                                }
                            } catch (schoolError) {
                                console.error("Error during school creation:", schoolError);
                                if (schoolError instanceof Error) {
                                    toast.error(`School creation failed: ${schoolError.message}`);
                                } else {
                                    toast.error("School creation failed with an unknown error");
                                }
                                return null;
                            }
                            
                            if (created && created.status === 200) {
                                toast.success("School created successfully")
                                // Clear the stored form data
                                localStorage.removeItem("schoolFormData");
                                if (created.data?.school?.[0]?.id && created.data?.school?.[0]?.channel?.[0]?.id) {
                                    console.log("Redirecting to new school channel");
                                    router.push(
                                        `/school/${created.data.school[0].id}/channel/${created.data.school[0].channel[0].id}`
                                    )
                                } else {
                                    console.error("Missing school or channel ID in response:", created.data);
                                    toast.error("Failed to get school information")
                                }
                            } else {
                                reset()
                                // Improved error handling for empty error objects
                                console.error("School creation failed:", created);
                                if (!created) {
                                    toast.error("Failed to create school - server returned no response");
                                } else if (created.message) {
                                    toast.error(created.message);
                                } else if (typeof created === 'object' && Object.keys(created).length === 0) {
                                    toast.error("Failed to create school - check if a school with this name already exists");
                                } else {
                                    toast.error("Failed to create school - unknown error");
                                }
                            }
                        } catch (error) {
                            console.error('Payment process error:', error)
                            if (error instanceof Error) {
                                console.error("Error details:", error.message);
                                console.error("Error stack:", error.stack);
                                toast.error(`An unexpected error occurred: ${error.message}`);
                            } else {
                                toast.error("An unexpected error occurred. Please try again.")
                            }
                        }
                    } else {
                        console.error("Payment was not completed. Status:", "development_mode");
                        toast.error("Payment was not completed. Please try again.")
                    }
                }
            } catch (error) {
                console.error('Payment process error:', error)
                if (error instanceof Error) {
                    console.error("Error details:", error.message);
                    console.error("Error stack:", error.stack);
                    toast.error(`An unexpected error occurred: ${error.message}`);
                } else {
                    toast.error("An unexpected error occurred. Please try again.")
                }
            }
        },
    })

    const onCreateSchool = handleSubmit(async (values) => {
        try {
            await createSchool(values)
        } catch (error) {
            console.error('Form submission error:', error)
            toast.error("Failed to submit form. Please try again.")
        }
    })

    return {
        onCreateSchool,
        isPending,
        register,
        errors: errors || null,
        isCategory,
        creatingIntent: isDevelopment ? false : creatingIntent, // Don't show loading in development
        setValue
    }
}























































// import { useMutation } from 'react-query';
// import { z } from 'zod';

// const handlePayment = async () => {
//   if (!stripe || !elements || !cardElement) {
//     console.error("Stripe not initialized");
//     return;
//   }

//   try {
//     setIsLoading(true);
//     setError(null);

//     const cardElement = elements.getElement(CardElement);
//     if (!cardElement) {
//       console.error('Card element not found');
//       toast.error("Payment form is not ready. Please try again.");
//       return null;
//     }

//     const { error, paymentIntent } = await stripe.confirmCardPayment(
//       Intent.secret,
//       {
//         payment_method: {
//           card: cardElement,
//           billing_details: {
//             name: user?.name || "",
//             email: user?.email || "",
//           },
//         },
//         return_url: window.location.origin + '/group/create'
//       }
//     );

//     if (error) {
//       console.error('Payment confirmation error:', error);
//       toast.error(error.message || "Payment failed. Please try again.");
//       return null;
//     }

//     if (paymentIntent?.status === "succeeded") {
//       try {
//         if (affiliate && stripeId) {
//           const transferResult = await onTransferCommisson(stripeId)
//           if (transferResult.testMode) {
//             toast.success("Commission transfer completed")
//           }
//         }
        
//         // Validate required fields before creating group
//         if (!data.name || !data.category) {
//           console.error('Missing required fields:', { name: data.name, category: data.category })
//           toast.error("Group name and category are required")
//           return null
//         }

//         // Create group with validated data
//         const groupData = {
//           name: data.name.trim(),
//           category: data.category.trim(),
//           description: data.description?.trim() || "",
//         }
        
//         console.log('Creating group with data:', groupData)
//         const created = await onCreatedNewGroup(userId, groupData)
        
//         if (!created) {
//           console.error('No response from group creation')
//           toast.error("Failed to create group: No response from server")
//           return null
//         }

//         if (created.status === 200) {
//           toast.success("Group created successfully")
//           if (created.data?.group?.[0]?.id && created.data?.group?.[0]?.channel?.[0]?.id) {
//             router.push(
//               `/group/${created.data.group[0].id}/channel/${created.data.group[0].channel[0].id}`
//             )
//           } else {
//             console.error('Group data missing:', created.data)
//             toast.error("Failed to get group information")
//           }
//         } else {
//           console.error('Group creation failed with status:', created.status, 'message:', created.message)
//           reset()
//           toast.error(created.message || "Failed to create group")
//         }
//       } catch (groupError) {
//         console.error('Group creation error:', groupError)
//         toast.error("Failed to create group. Please try again.")
//       }
//     }
//   } catch (err) {
//     console.error("Payment error:", err);
//     setError("An error occurred during payment");
//   } finally {
//     setIsLoading(false);
//   }
// };

// const { mutateAsync: createGroup, isPending } = useMutation({
//   mutationFn: async (data: z.infer<typeof CreateGroupSchema>) => {
//     try {
//       // Development mode check
//       if (isDevelopment) {
//         console.log('Development mode: Skipping payment process')
//         toast.info("Development mode: Skipping payment process")
        
//         if (affiliate && stripeId) {
//           const transferResult = await onTransferCommisson(stripeId)
//           if (transferResult.testMode) {
//             toast.success("Development mode: Mock commission transfer completed")
//           }
//         }
        
//         const created = await onCreatedNewGroup(userId, data)
//         if (created && created.status === 200) {
//           toast.success("Group created successfully (Development Mode)")
//           if (created.data?.group?.[0]?.id && created.data?.group?.[0]?.channel?.[0]?.id) {
//             router.push(
//               `/group/${created.data.group[0].id}/channel/${created.data.group[0].channel[0].id}`
//             )
//           } else {
//             console.error('Group data missing in development mode:', created.data)
//             toast.error("Failed to get group information")
//           }
//         } else {
//           console.error('Group creation failed in development mode:', created)
//           reset()
//           toast.error(created?.message || "Failed to create group")
//         }
//         return null
//       }

//       // Production mode - handle real payment
//       if (!stripe || !elements || !Intent?.secret) {
//         console.error('Payment system not ready:', { stripe, elements, Intent })
//         toast.error("Payment system is not ready. Please try again.")
//         return null
//       }

//       const cardElement = elements.getElement(CardElement)
//       if (!cardElement) {
//         console.error('Card element not found')
//         toast.error("Payment form is not ready. Please try again.")
//         return null
//       }

//       // Validate form data
//       if (!data.name || !data.category) {
//         console.error('Missing required fields:', { name: data.name, category: data.category })
//         toast.error("Group name and category are required")
//         return null
//       }

//       // Create payment method
//       const { error: paymentMethodError, paymentMethod } = await stripe.createPaymentMethod({
//         type: 'card',
//         card: cardElement,
//       })

//       if (paymentMethodError) {
//         console.error('Payment method error:', paymentMethodError)
//         toast.error(paymentMethodError.message || "Failed to create payment method")
//         return null
//       }

//       if (!paymentMethod) {
//         console.error('No payment method created')
//         toast.error("Failed to create payment method")
//         return null
//       }

//       // Confirm payment
//       const { error, paymentIntent } = await stripe.confirmCardPayment(
//         Intent.secret,
//         {
//           payment_method: paymentMethod.id,
//           return_url: window.location.origin + '/group/create'
//         }
//       )

//       if (error) {
//         console.error('Payment confirmation error:', error)
//         toast.error(error.message || "Payment failed. Please try again.")
//         return null
//       }

//       if (paymentIntent?.status === "succeeded") {
//         try {
//           if (affiliate && stripeId) {
//             const transferResult = await onTransferCommisson(stripeId)
//             if (transferResult.testMode) {
//               toast.success("Commission transfer completed")
//             }
//           }

//           // Prepare group data
//           const groupData = {
//             name: data.name.trim(),
//             category: data.category.trim(),
//             description: data.description?.trim() || "",
//           }

//           console.log('Creating group with data:', groupData)
//           const created = await onCreatedNewGroup(userId, groupData)

//           if (!created) {
//             console.error('No response from group creation')
//             toast.error("Failed to create group: No response from server")
//             return null
//           }

//           if (created.status === 200) {
//             toast.success("Group created successfully")
//             if (created.data?.group?.[0]?.id && created.data?.group?.[0]?.channel?.[0]?.id) {
//               router.push(
//                 `/group/${created.data.group[0].id}/channel/${created.data.group[0].channel[0].id}`
//               )
//             } else {
//               console.error('Group data missing:', created.data)
//               toast.error("Failed to get group information")
//             }
//           } else {
//             console.error('Group creation failed with status:', created.status, 'message:', created.message)
//             reset()
//             toast.error(created.message || "Failed to create group")
//           }
//         } catch (groupError) {
//           console.error('Group creation error:', groupError)
//           toast.error("Failed to create group. Please try again.")
//         }
//       } else {
//         console.error('Payment intent status:', paymentIntent?.status)
//         toast.error("Payment was not successful")
//       }
//     } catch (error) {
//       console.error('Payment process error:', error)
//       toast.error("An unexpected error occurred. Please try again.")
//     }
//   },
// })

// const onCreateGroup = handleSubmit(async (values) => {
//   try {
//     // Validate form data before submission
//     if (!values.name || !values.category) {
//       toast.error("Please fill in all required fields")
//       return
//     }

//     await createGroup(values)
//   } catch (error) {
//     console.error('Form submission error:', error)
//     toast.error("Failed to submit form. Please try again.")
//   }
// }) 