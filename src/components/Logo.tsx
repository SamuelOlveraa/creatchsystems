import React from 'react';
import { SITE_CONFIG } from '../config/site';

interface LogoProps {
  className?: string;
  variant?: 'default' | 'small';
}

const Logo: React.FC<LogoProps> = ({ className = '', variant = 'default' }) => {
  const isSmall = variant === 'small';

  return (
    <div className={`flex items-center ${className}`}>
      <div className={`relative ${isSmall ? 'w-8 h-8' : 'w-12 h-12'} mr-2`}>
        <div className="absolute inset-0 rounded-md border-2 border-primary flex items-center justify-center bg-primary animate-glow overflow-hidden">
          <img
            src="/Logo.png"
            alt={`Logo de ${SITE_CONFIG.brand.name} ${SITE_CONFIG.brand.subname}`}
            className="h-full w-full object-contain p-0.5"
          />
        </div>
      </div>

      {!isSmall && (
        <div className="flex flex-col">
          <span className="font-orbitron font-bold text-white text-lg leading-tight">
            {SITE_CONFIG.brand.name}
          </span>
          <span className="font-orbitron text-primary text-xs tracking-wider">
            {SITE_CONFIG.brand.subname}
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;
