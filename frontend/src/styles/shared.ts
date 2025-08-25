export const shared = {
  // Container styles
  container: 'container mx-auto px-4',
  
  // Section styles
  section: {
    default: 'py-20',
    withGradient: 'py-20 bg-gradient-to-b from-white to-gray-50',
  },
  
  // Typography
  text: {
    h1: 'font-display text-display-2xl font-bold text-gray-900 leading-tight',
    h2: 'font-display text-display-lg font-bold text-gray-900',
    h3: 'font-display text-display-sm font-bold text-gray-900',
    body: 'text-lg text-gray-600 leading-relaxed',
    caption: 'text-sm text-gray-500',
  },
  
  // Buttons
  button: {
    primary: 'px-6 py-3 font-semibold text-white bg-gradient-to-r from-primary-600 to-secondary-600 rounded-full hover:opacity-90 transition-all shadow-soft-md hover:shadow-soft-lg transform hover:-translate-y-0.5',
    secondary: 'px-6 py-3 font-semibold text-gray-700 bg-white rounded-full hover:bg-gray-50 transition-all shadow-soft-sm hover:shadow-soft-md border border-gray-200 transform hover:-translate-y-0.5',
    outline: 'px-6 py-3 font-semibold text-white border-2 border-white rounded-full hover:bg-white/10 transition-all transform hover:-translate-y-0.5',
  },
  
  // Cards
  card: {
    default: 'bg-white rounded-2xl shadow-soft-sm border border-gray-100 hover:shadow-soft-lg transition-all transform hover:-translate-y-1 p-8',
    gradient: 'bg-gradient-to-br from-gray-50 to-white rounded-2xl shadow-soft-sm border border-gray-100 hover:shadow-soft-lg transition-all transform hover:-translate-y-1',
  },
  
  // Badge
  badge: {
    primary: 'inline-block px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium',
    secondary: 'inline-block px-4 py-2 bg-secondary-100 text-secondary-700 rounded-full text-sm font-medium',
    white: 'inline-block px-4 py-2 bg-white/10 text-white rounded-full text-sm font-medium',
  },
  
  // Gradients
  gradient: {
    primary: 'bg-gradient-to-r from-primary-600 to-secondary-600',
    text: 'bg-gradient-to-r from-gray-900 via-primary-800 to-secondary-900 bg-clip-text text-transparent',
  },
  
  // Images
  image: {
    rounded: 'rounded-3xl shadow-soft-xl',
    hover: 'transform hover:scale-[1.02] transition-transform duration-300',
    gradient: 'absolute inset-0 bg-gradient-to-tr from-blue-600/10 to-transparent rounded-3xl',
  },
  
  // Lists
  list: {
    item: 'flex items-start space-x-3',
    bullet: 'w-6 h-6 rounded-full bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center flex-shrink-0 mt-1',
    bulletInner: 'w-2 h-2 rounded-full bg-gradient-to-br from-primary-600 to-secondary-600',
  },
  
  // Animations
  animation: {
    fadeIn: 'animate-fade-in',
    slideUp: 'animate-slide-up',
    slideDown: 'animate-slide-down',
  },
}; 