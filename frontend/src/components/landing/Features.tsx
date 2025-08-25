'use client';

import { FiBook, FiUsers, FiCalendar, FiMessageCircle } from 'react-icons/fi';
import { motion, easeOut } from 'framer-motion';

const features = [
  {
    icon: FiBook,
    title: 'Academic Management',
    description: 'Track grades, assignments, and curriculum planning all in one place.'
  },
  {
    icon: FiUsers,
    title: 'Student Information',
    description: 'Maintain comprehensive student profiles and academic histories.'
  },
  {
    icon: FiCalendar,
    title: 'Scheduling',
    description: 'Effortlessly manage class schedules, events, and academic calendar.'
  },
  {
    icon: FiMessageCircle,
    title: 'Communication',
    description: 'Keep parents, teachers, and students connected and informed.'
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const cardVariants = {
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
      duration: 0.5,
      ease: easeOut
    }
  }
};

const iconVariants = {
  hidden: { 
    scale: 0,
    rotate: -180
  },
  visible: { 
    scale: 1,
    rotate: 0,
    transition: {
      type: "spring" as const,
      stiffness: 200,
      damping: 10
    }
  }
};

export const Features = () => {
  return (
    <section id="features" className="py-24 bg-gray-50">
      <motion.div 
        className="container mx-auto px-4"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
      >
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Powerful Features for Modern Schools
          </h2>
          <p className="text-xl text-gray-600">
            Everything you need to run your school efficiently
          </p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                variants={cardVariants}
                whileHover={{ 
                  scale: 1.05,
                  transition: { duration: 0.2 }
                }}
                className="p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow"
              >
                <motion.div 
                  className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4"
                  variants={iconVariants}
                >
                  <Icon className="w-6 h-6 text-blue-600" />
                </motion.div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}; 