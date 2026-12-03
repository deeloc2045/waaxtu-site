import React from 'react';

interface AvatarProps {
  name: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Avatar: React.FC<AvatarProps> = ({ name, className = '', size = 'md' }) => {
  const getInitials = (fullName: string) => {
    const parts = fullName.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  const initials = getInitials(name);
  
  const sizeClasses = {
    sm: 'w-7 h-7 text-[10px]',
    md: 'w-11 h-11 text-sm',
    lg: 'w-14 h-14 text-base',
  };

  const bgColorClass = 'bg-gradient-to-br from-orange-500 to-amber-600';

  return (
    <div 
      className={`rounded-full flex items-center justify-center font-bold text-white shadow-sm shrink-0 ${bgColorClass} ${sizeClasses[size]} ${className}`}
      aria-label={`Avatar de ${name}`}
    >
      {initials}
    </div>
  );
};
