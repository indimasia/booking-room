import * as React from 'react';

export const BookingLogo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M4 4h16v16H4z" />
    <path d="M8 8v.01" />
    <path d="M12 8v.01" />
    <path d="M16 8v.01" />
    <path d="M8 12v.01" />
    <path d="M12 12v.01" />
    <path d="M16 12v.01" />
    <path d="M8 16v.01" />
    <path d="M12 16v.01" />
    <path d="M16 16v.01" />
  </svg>
);
