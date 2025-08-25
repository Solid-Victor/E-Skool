'use client';

interface PlaceholderProps {
  className?: string;
  text?: string;
}

export const Placeholder = ({ className = '', text = 'Image' }: PlaceholderProps) => {
  return (
    <div 
      className={`bg-gray-200 rounded-lg flex items-center justify-center ${className}`}
    >
      <span className="text-gray-400">{text}</span>
    </div>
  );
}; 