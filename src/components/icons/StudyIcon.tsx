import React from 'react';

const StudyIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    {/* Person's Head */}
    <circle cx="9" cy="8" r="2.5" />
    {/* Headband */}
    <path d="M7 7.5h4" />
    {/* Person's Shoulders */}
    <path d="M5 15a4 4 0 0 1 8 0v1H5v-1z" />
    {/* Desk */}
    <path d="M2 16h20" />
    {/* Lamp */}
    <path d="M19 16v-4" />
    <path d="M21 12h-4l-1 4h6l-1-4z" />
  </svg>
);

export default StudyIcon; 