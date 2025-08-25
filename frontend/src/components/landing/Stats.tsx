'use client';

import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';

const stats = [
  {
    value: '1000+',
    label: 'Schools',
    description: 'Trust us globally'
  },
  {
    value: '500K+',
    label: 'Students',
    description: 'Managed daily'
  },
  {
    value: '98%',
    label: 'Satisfaction',
    description: 'From our users'
  },
  {
    value: '24/7',
    label: 'Support',
    description: 'Always available'
  }
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const statVariants: Variants = {
  hidden: { 
    opacity: 0,
    y: 20,
    scale: 0.95
  },
  visible: { 
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 10
    }
  }
};

const numberVariants: Variants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 200,
      damping: 15
    }
  }
};

export const Stats = () => {
  return (
    <section className="py-24 bg-blue-600 overflow-hidden">
      <motion.div 
        className="container mx-auto px-4"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div 
              key={index} 
              className="text-center"
              variants={statVariants}
              whileHover={{ 
                scale: 1.05,
                transition: { duration: 0.2 }
              }}
            >
              <motion.div 
                className="text-4xl font-bold text-white mb-2"
                variants={numberVariants}
              >
                {stat.value}
              </motion.div>
              <motion.div 
                className="text-xl font-semibold text-blue-100 mb-1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                {stat.label}
              </motion.div>
              <motion.div 
                className="text-blue-200"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                {stat.description}
              </motion.div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}; 