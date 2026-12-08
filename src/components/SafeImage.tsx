import React, { useState } from 'react';
import { Building2 } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1E4D2B]/12 via-[#F7F8F4] to-[#D97706]/12 dark:from-[#1E4D2B]/35 dark:via-[#15211A] dark:to-[#D97706]/20 text-[#1E4D2B] dark:text-[#9DB0A2] p-4 text-center ${className}`}
      >
        <Building2 className="w-8 h-8 opacity-75 mb-1.5" />
        <span className="text-xs font-medium line-clamp-2 max-w-[180px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};
