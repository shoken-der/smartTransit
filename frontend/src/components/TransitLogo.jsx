import React from 'react';

// Modern, aerodynamic SmartTransit emblem with speed lines and a glowing core
export const TransitLogo = ({ size = 40 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 44 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ filter: 'drop-shadow(0 0 12px rgba(6, 182, 212, 0.45))' }}
  >
    {/* Rounded Squircle Container */}
    <rect width="44" height="44" rx="12" fill="url(#logo_grad)" />
    
    {/* Stylized Modern Bus Front / Sleek Transit Monogram */}
    <path
      d="M13 14C13 12.3431 14.3431 11 16 11H28C29.6569 11 31 12.3431 31 14V26C31 27.6569 29.6569 29 28 29H16C14.3431 29 13 27.6569 13 26V14Z"
      stroke="#FFFFFF"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    
    {/* Panoramic Windshield */}
    <path
      d="M16 15H28V19H16V15Z"
      fill="#38BDF8"
      fillOpacity="0.4"
      stroke="#38BDF8"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    
    {/* Dual LED Headlights */}
    <circle cx="17.5" cy="24.5" r="1.5" fill="#38BDF8" />
    <circle cx="26.5" cy="24.5" r="1.5" fill="#38BDF8" />
    
    {/* Bottom Wheels / Road Guidance Indicators */}
    <path d="M15 29V32" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M29 29V32" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M18 32H26" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 2" />

    <defs>
      <linearGradient id="logo_grad" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop stopColor="#2563EB" />
        <stop offset="1" stopColor="#06B6D4" />
      </linearGradient>
    </defs>
  </svg>
);

export default TransitLogo;
