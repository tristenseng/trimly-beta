import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 24 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M12 2C8.5 2 6 4.5 6 8C6 12 12 22 12 22S18 12 18 8C18 4.5 15.5 2 12 2Z"
        fill="#22c55e"
        fillRule="evenodd"
        clipRule="evenodd"
      />
      <path
        d="M12 2C12 2 14 4 16 6"
        stroke="#16a34a"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default Logo;