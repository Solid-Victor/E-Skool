'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUsers, FiBook, FiDollarSign } from 'react-icons/fi';

const features = [
  {
    icon: FiUsers,
    title: "School Administrators",
    description: "Streamline administrative tasks, manage resources efficiently, and make data-driven decisions.",
    color: "bg-blue-500"
  },
  {
    icon: FiBook,
    title: "Teachers",
    description: "Track attendance, manage grades, plan lessons, and monitor student progress seamlessly.",
    color: "bg-green-500"
  },
  {
    icon: FiDollarSign,
    title: "Parents",
    description: "Stay informed about academic progress, communicate directly, and manage fee payments easily.",
    color: "bg-purple-500"
  }
];

export const DesignedForSection = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          The Reliable School Management Software<br />Designed For:
        </h2>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              className="relative"
              onHoverStart={() => setHoveredIndex(index)}
              onHoverEnd={() => setHoveredIndex(null)}
              initial="initial"
              whileHover="hover"
            >
              {/* Card */}
              <motion.div
                className="bg-white rounded-2xl p-6 h-full cursor-pointer"
                variants={{
                  initial: { scale: 1 },
                  hover: { scale: 1.02 }
                }}
                transition={{ duration: 0.2 }}
              >
                <div className={`w-12 h-12 ${feature.color} rounded-lg flex items-center justify-center mb-4`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </motion.div>

              {/* Floating Effect Elements */}
              <AnimatePresence>
                {hoveredIndex === index && (
                  <>
                    {/* Background Glow */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl -z-10"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1.05 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                    />
                    
                    {/* Floating Dots */}
                    {[...Array(3)].map((_, i) => (
                      <motion.div
                        key={i}
                        className={`absolute w-2 h-2 ${feature.color} rounded-full`}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{
                          opacity: [0, 1, 0],
                          scale: [0, 1, 0],
                          x: Math.random() * 40 - 20,
                          y: Math.random() * 40 - 20,
                        }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          delay: i * 0.2,
                        }}
                        style={{
                          top: `${Math.random() * 100}%`,
                          left: `${Math.random() * 100}%`,
                        }}
                      />
                    ))}
                  </>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}; 