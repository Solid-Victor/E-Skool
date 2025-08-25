"use client"

import React, { use } from 'react';
export const Hero : React.FC = () => {
  return (
    <div className="bg-white min-h-screen overflow-hidden p-10  ">
       <div className='bg-gray-100 border-radius-5xl w-full py-0 px-10'>
      <div className="max-w-7xl mx-auto px-5 py-20 flex items-center gap-16 min-h-screen relative lg:flex-row flex-col">
       
        {/* Hero Content */}
        <div className="flex-1 max-w-lg">
          <h1 className="text-5xl font-bold leading-tight text-gray-700 mb-6 tracking-tight lg:text-5xl md:text-4xl">
            Take Your{' '}
            <span className="text-blue-600">School Management</span>{' '}
           To The Next Level
          </h1>
          
          <p className="text-lg font-normal leading-relaxed text-gray-600 mb-8">
            Intelligent SMS software for everything you need: a smart school management.
          </p>
          
          <div className="flex gap-4 items-center lg:flex-row flex-col lg:items-center lg:justify-start">
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 hover:-translate-y-0.5 inline-flex items-center justify-center">
              Book a demo
            </button>
            <button className="bg-white hover:bg-gray-50 text-gray-700 font-semibold py-3 px-6 rounded-lg border border-gray-300 hover:border-gray-400 transition-all duration-200 inline-flex items-center justify-center">
              Learn more
            </button>
          </div>
        </div>
        
        {/* Hero Image */}
        <div className="flex-1 flex justify-center items-center relative">
          <div className="w-full max-w-2xl">
            <div className="bg-gray rounded-xl shadow-2xl border border-gray-200 overflow-hidden">
              <div className="p-5 h-96 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-lg font-medium rounded-xl">
                <div className="text-center">
                  <div className="w-16 h-16 bg-white bg-opacity-20 rounded-lg mx-auto mb-4 flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p>AML Software Interface Preview</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div> 
      
      </div>
    </div>
  );
};



  



// 'use client';

// import { motion } from 'framer-motion';
// import Image from 'next/image';
// import Link from 'next/link';
// import { FiArrowRight, FiCheck, FiPlay } from 'react-icons/fi';

// export const Hero = () => {
//   return (
//     <div className="relative min-h-screen flex items-center overflow-hidden bg-[#f8fafc] pt-20">
//       {/* Premium Background Elements */}
//       <div className="absolute inset-0">
//         <div className="absolute inset-0 bg-gradient-to-br from-blue-50/90 via-white to-blue-50/90" />
//         <div className="absolute inset-0" style={{ 
//           backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(59, 130, 246, 0.15) 2px, transparent 0)',
//           backgroundSize: '24px 24px'
//         }} />
//       </div>

//       {/* Animated Shapes */}
//       <div className="absolute inset-0 overflow-hidden">
//         <motion.div 
//           animate={{ 
//             rotate: [0, 360],
//             scale: [1, 1.1, 1],
//           }}
//           transition={{ 
//             duration: 20,
//             repeat: Infinity,
//             ease: "linear"
//           }}
//           className="absolute -top-1/2 -right-1/2 w-full h-full rounded-full bg-gradient-to-br from-blue-100/30 to-blue-200/30 blur-3xl"
//         />
//         <motion.div 
//           animate={{ 
//             rotate: [360, 0],
//             scale: [1, 1.2, 1],
//           }}
//           transition={{ 
//             duration: 25,
//             repeat: Infinity,
//             ease: "linear"
//           }}
//           className="absolute -bottom-1/2 -left-1/2 w-full h-full rounded-full bg-gradient-to-tr from-blue-100/30 to-blue-200/30 blur-3xl"
//         />
//       </div>

//       <div className="container mx-auto px-4 relative z-10">
//         <div className="max-w-7xl mx-auto">
//           {/* Top Badge */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.5 }}
//             className="flex justify-center mb-8"
//           >
//             <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-blue-600/10 text-blue-700 border border-blue-100 shadow-sm">
//               <span className="w-2 h-2 rounded-full bg-blue-600 mr-2"></span>
//               <span className="text-sm font-medium">Multi-tenant SaaS Platform</span>
//             </div>
//           </motion.div>

//           {/* Main Content */}
//           <div className="grid lg:grid-cols-12 gap-12 items-start lg:items-center">
//             {/* Left Content */}
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ duration: 0.8 }}
//               className="lg:col-span-6 text-center lg:text-left"
//             >
//               <h1 className="text-5xl lg:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-blue-800 mb-6 leading-tight tracking-tight">
//               Make your school management easier
//             </h1>
//               <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto lg:mx-0">
//               Transform your educational institution with our comprehensive platform. From admissions to academics, everything your school needs in one powerful solution.
//             </p>

//               {/* CTA Buttons */}
//             <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12">
//               <Link
//                 href="/create-school"
//                   className="inline-flex items-center px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl hover:opacity-90 transition-all duration-200 shadow-xl hover:shadow-2xl hover:scale-105 transform group"
//               >
//                 Get Started Free
//                 <FiArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
//               </Link>
//               <Link
//                 href="/demo"
//                   className="inline-flex items-center px-8 py-4 text-lg font-semibold text-gray-700 bg-white border-2 border-gray-200 rounded-2xl hover:border-blue-600 transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 transform group"
//               >
//                   <FiPlay className="mr-2 text-blue-600 group-hover:scale-110 transition-transform" />
//                 Watch Demo
//               </Link>
//             </div>

//             {/* Feature Pills */}
//               <div className="flex flex-wrap gap-3 justify-center lg:justify-start mb-8">
//               {['Multi-tenant Architecture', 'Real-time Analytics', 'Smart Automation'].map((feature, index) => (
//                   <motion.div
//                     key={index}
//                     initial={{ opacity: 0, y: 20 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     transition={{ delay: 0.2 * index }}
//                     className="flex items-center px-4 py-2 bg-white rounded-full border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105 transform"
//                   >
//                   <FiCheck className="w-4 h-4 text-blue-600 mr-2" />
//                   <span className="text-sm font-medium text-gray-700">{feature}</span>
//                   </motion.div>
//               ))}
//             </div>

//             {/* Trust Indicators */}
//             <motion.div 
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               transition={{ delay: 0.5, duration: 0.8 }}
//               className="pt-8 border-t border-gray-100"
//             >
//               <div className="flex flex-wrap justify-center lg:justify-start gap-8">
//                   {[
//                     { value: '500+', label: 'Schools' },
//                     { value: '50k+', label: 'Students' },
//                     { value: '99%', label: 'Satisfaction' }
//                   ].map((stat, index) => (
//                     <motion.div
//                       key={index}
//                       initial={{ opacity: 0, scale: 0.5 }}
//                       animate={{ opacity: 1, scale: 1 }}
//                       transition={{ delay: 0.7 + (index * 0.1) }}
//                       className="flex items-center group"
//                     >
//                       <span className="text-3xl font-bold text-blue-600 group-hover:scale-110 transition-transform">{stat.value}</span>
//                       <span className="ml-2 text-gray-600">{stat.label}</span>
//                     </motion.div>
//                   ))}
//                 </div>
//               </motion.div>
//           </motion.div>

//           {/* Right Illustration */}
//           <motion.div
//             initial={{ opacity: 0, scale: 0.9 }}
//             animate={{ opacity: 1, scale: 1 }}
//             transition={{ duration: 0.8 }}
//               className="lg:col-span-6 relative lg:-mt-52 pt-6 lg:pt-0"
//             >
//               <div className="relative">
//                 {/* Decorative elements */}
//                 <div className="absolute -inset-4 bg-gradient-to-r from-blue-100 to-blue-50 rounded-3xl transform rotate-2"></div>
//                 <div className="absolute -inset-4 bg-gradient-to-l from-blue-100 to-blue-50 rounded-3xl transform -rotate-2"></div>
                
//                 {/* Main image */}
//                 <div className="relative rounded-2xl overflow-hidden shadow-2xl transform hover:scale-[1.02] transition-transform duration-300">
//               <Image
//                 src="/images/dashboard-illustration.jpg"
//                 alt="School Management Dashboard"
//                 width={800}
//                 height={600}
//                     className="w-full h-auto"
//                 priority
//               />
                  
//                   {/* Floating elements */}
//                   <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
//                     <div className="flex items-center space-x-2">
//                       <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
//                       <span className="text-sm font-medium text-gray-700">Live Dashboard</span>
//                     </div>
//                   </div>
//                 </div>
//             </div>
//           </motion.div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

