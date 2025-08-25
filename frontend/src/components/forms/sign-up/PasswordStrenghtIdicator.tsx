// components/PasswordStrengthIndicator.tsx
import React from 'react';

interface PasswordStrengthIndicatorProps {
  password: string;
}

interface StrengthInfo {
  strength: number;
  label: string;
  color: string;
}

export const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({ password }) => {
  const getPasswordStrength = (password: string): StrengthInfo => {
    if (!password) return { strength: 0, label: '', color: '' };

    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];

    return {
      strength,
      label: labels[strength - 1] || '',
      color: colors[strength - 1] || 'bg-gray-300'
    };
  };

  const passwordStrength = getPasswordStrength(password || '');

  if (!password) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">Password strength:</span>
        <span
          className={`text-sm font-semibold ${
            passwordStrength.strength >= 4
              ? 'text-green-600'
              : passwordStrength.strength >= 3
              ? 'text-blue-600'
              : passwordStrength.strength >= 2
              ? 'text-yellow-600'
              : 'text-red-600'
          }`}
        >
          {passwordStrength.label}
        </span>
      </div>

      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((level) => (
          <div
            key={level}
            className={`h-2 flex-1 rounded-full transition-all duration-300 ${
              level <= passwordStrength.strength ? passwordStrength.color : 'bg-gray-200'
            }`}
          />
        ))}
      </div>

      <div className="text-xs text-gray-600 space-y-1">
        <div className={`flex items-center gap-2 ${password.length >= 8 ? 'text-green-600' : ''}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${password.length >= 8 ? 'bg-green-500' : 'bg-gray-300'}`} />
          At least 8 characters
        </div>
        <div className={`flex items-center gap-2 ${/[A-Z]/.test(password) ? 'text-green-600' : ''}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${/[A-Z]/.test(password) ? 'bg-green-500' : 'bg-gray-300'}`} />
          One uppercase letter
        </div>
        <div className={`flex items-center gap-2 ${/[a-z]/.test(password) ? 'text-green-600' : ''}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${/[a-z]/.test(password) ? 'bg-green-500' : 'bg-gray-300'}`} />
          One lowercase letter
        </div>
        <div className={`flex items-center gap-2 ${/[0-9]/.test(password) ? 'text-green-600' : ''}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${/[0-9]/.test(password) ? 'bg-green-500' : 'bg-gray-300'}`} />
          One number
        </div>
        <div className={`flex items-center gap-2 ${/[^A-Za-z0-9]/.test(password) ? 'text-green-600' : ''}`}>
          <div
            className={`w-1.5 h-1.5 rounded-full ${
              /[^A-Za-z0-9]/.test(password) ? 'bg-green-500' : 'bg-gray-300'
            }`}
          />
          One special character
        </div>
      </div>
    </div>
  );
};
