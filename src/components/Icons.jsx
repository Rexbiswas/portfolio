import React from 'react';

// Custom detailed retro SVGs matching Windows 95 16-color style
export const FolderIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(-3.375, -4.625) scale(1.25)">
      {/* Shadow / Base */}
      <rect x="4" y="8" width="8" height="4" fill="#808000" />
      <rect x="4" y="10" width="24" height="16" fill="#808000" />
      {/* Folder Back */}
      <rect x="3" y="9" width="8" height="4" fill="#ffff00" />
      <rect x="3" y="11" width="25" height="14" fill="#ffff00" />
      {/* Bevel highlights */}
      <rect x="3" y="11" width="25" height="1" fill="#ffffff" />
      <rect x="3" y="11" width="1" height="14" fill="#ffffff" />
      <rect x="27" y="11" width="1" height="14" fill="#808000" />
      <rect x="3" y="24" width="25" height="1" fill="#808000" />
      {/* Tab line */}
      <path d="M3 11L11 11L13 13L27 13" stroke="#808080" strokeWidth="1" fill="none" />
    </g>
  </svg>
);

export const ComputerIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Monitor Frame */}
    <rect x="4" y="4" width="24" height="18" fill="#c0c0c0" stroke="#808080" strokeWidth="1" />
    <rect x="5" y="5" width="22" height="16" fill="#ffffff" />
    <rect x="6" y="6" width="20" height="14" fill="#000000" />
    {/* Screen Content */}
    <rect x="8" y="8" width="16" height="10" fill="#008080" />
    <rect x="10" y="10" width="4" height="3" fill="#ffffff" />
    <rect x="15" y="12" width="7" height="2" fill="#ffff00" />
    {/* Stand */}
    <path d="M12 22H20L22 26H10L12 22Z" fill="#c0c0c0" stroke="#808080" strokeWidth="1" />
    <rect x="8" y="26" width="16" height="2" fill="#808080" />
    <rect x="8" y="27" width="16" height="1" fill="#ffffff" />
  </svg>
);

export const ExecutableIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Gray Window Frame */}
    <rect x="4" y="4" width="24" height="22" fill="#c0c0c0" />
    {/* 3D Border outset */}
    <rect x="4" y="4" width="24" height="1" fill="#ffffff" />
    <rect x="4" y="4" width="1" height="22" fill="#ffffff" />
    <rect x="4" y="25" width="24" height="1" fill="#808080" />
    <rect x="27" y="4" width="1" height="22" fill="#808080" />
    {/* Blue title bar */}
    <rect x="6" y="6" width="20" height="4" fill="#000080" />
    {/* Window content (white) */}
    <rect x="6" y="11" width="20" height="13" fill="#ffffff" />
    {/* Little gears/cogs inside (representing exe) */}
    <rect x="10" y="13" width="6" height="6" fill="#808080" />
    <rect x="14" y="16" width="6" height="6" fill="#333333" />
    <circle cx="13" cy="16" r="2" fill="#ffff00" />
  </svg>
);

export const SettingsIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Gear 1 */}
    <circle cx="14" cy="14" r="6" fill="#c0c0c0" stroke="#808080" strokeWidth="2" />
    <rect x="13" y="6" width="2" height="4" fill="#808080" />
    <rect x="13" y="18" width="2" height="4" fill="#808080" />
    <rect x="6" y="13" width="4" height="2" fill="#808080" />
    <rect x="18" y="13" width="4" height="2" fill="#808080" />
    {/* Gear 2 */}
    <circle cx="22" cy="22" r="4" fill="#808080" stroke="#404040" strokeWidth="1.5" />
    <rect x="21" y="16" width="2" height="3" fill="#404040" />
    <rect x="21" y="25" width="2" height="3" fill="#404040" />
    {/* Center holes */}
    <circle cx="14" cy="14" r="2" fill="#808080" />
    <circle cx="22" cy="22" r="1.5" fill="#c0c0c0" />
  </svg>
);

export const HelpIconSvg = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Blue circle */}
    <circle cx="16" cy="16" r="12" fill="#0000ff" />
    {/* Bevel effect */}
    <circle cx="16" cy="16" r="12" stroke="#8080ff" strokeWidth="1.5" fill="none" />
    {/* Question mark */}
    <path d="M13 11C13 9 14.5 8 16 8C17.5 8 19 9 19 11C19 13 17.5 13.5 16.5 14.5V17" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
    <circle cx="16.5" cy="21" r="2.2" fill="#ffffff" />
  </svg>
);

export const FileTextIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Document sheet */}
    <path d="M6 4H20L26 10V28H6V4Z" fill="#ffffff" stroke="#808080" strokeWidth="1.5" />
    {/* Folded corner */}
    <path d="M20 4V10H26" fill="#c0c0c0" stroke="#808080" strokeWidth="1.5" />
    {/* Text lines */}
    <rect x="9" y="12" width="12" height="2" fill="#000080" />
    <rect x="9" y="16" width="14" height="2" fill="#808080" />
    <rect x="9" y="20" width="10" height="2" fill="#808080" />
    <rect x="9" y="24" width="13" height="2" fill="#808080" />
  </svg>
);

export const HtmlFileIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Document sheet */}
    <path d="M5 3H21L27 9V29H5V3Z" fill="#ffffff" stroke="#808080" strokeWidth="1.5" />
    <path d="M21 3V9H27" fill="#d0d0d0" stroke="#808080" strokeWidth="1.5" />
    {/* Orange HTML Tag Banner */}
    <rect x="7" y="11" width="18" height="10" rx="1.5" fill="#E44D26" />
    {/* Angle Brackets </> */}
    <path d="M11 14L9 16L11 18" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14 18L16 14" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M19 14L21 16L19 18" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    {/* HTML text */}
    <text x="16" y="26" textAnchor="middle" fill="#E44D26" fontSize="5.5" fontFamily="sans-serif" fontWeight="bold">HTML</text>
  </svg>
);

export const CssFileIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Document sheet */}
    <path d="M5 3H21L27 9V29H5V3Z" fill="#ffffff" stroke="#808080" strokeWidth="1.5" />
    <path d="M21 3V9H27" fill="#d0d0d0" stroke="#808080" strokeWidth="1.5" />
    {/* Blue CSS Banner */}
    <rect x="7" y="11" width="18" height="10" rx="1.5" fill="#264DE4" />
    {/* Curly braces { } */}
    <path d="M12 13.5C11 13.5 10.5 14 10.5 15C10.5 15.5 10 16 9.5 16C10 16 10.5 16.5 10.5 17C10.5 18 11 18.5 12 18.5" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" fill="none" />
    <path d="M20 13.5C21 13.5 21.5 14 21.5 15C21.5 15.5 22 16 22.5 16C22 16 21.5 16.5 21.5 17C21.5 18 21 18.5 20 18.5" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" fill="none" />
    <path d="M15 14H17M14.5 18H17.5" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />
    {/* CSS text */}
    <text x="16" y="26" textAnchor="middle" fill="#264DE4" fontSize="6" fontFamily="sans-serif" fontWeight="bold">CSS</text>
  </svg>
);

export const JsFileIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Document sheet */}
    <path d="M5 3H21L27 9V29H5V3Z" fill="#ffffff" stroke="#808080" strokeWidth="1.5" />
    <path d="M21 3V9H27" fill="#d0d0d0" stroke="#808080" strokeWidth="1.5" />
    {/* Yellow JS Banner */}
    <rect x="7" y="11" width="18" height="10" rx="1.5" fill="#F7DF1E" />
    {/* JS text */}
    <text x="16" y="19" textAnchor="middle" fill="#111111" fontSize="8" fontFamily="sans-serif" fontWeight="900" letterSpacing="-0.5">JS</text>
    {/* JS text bottom */}
    <text x="16" y="26" textAnchor="middle" fill="#D4AC0D" fontSize="5.5" fontFamily="sans-serif" fontWeight="bold">SCRIPT</text>
  </svg>
);

export const BrowserIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Outer circle */}
    <circle cx="16" cy="16" r="14" fill="#ffffff" />
    {/* Red Top Sector */}
    <path d="M16 2C21.4 2 26 5 28.3 9.4L16 16L9.6 5.2C11.5 3.2 13.6 2 16 2Z" fill="#EA4335" />
    {/* Green Right/Bottom Sector */}
    <path d="M28.3 9.4C29.4 11.4 30 13.6 30 16C30 23.7 23.7 30 16 30C15 30 14 29.9 13.1 29.7L18.8 19.8L16 16L28.3 9.4Z" fill="#34A853" />
    {/* Yellow Left Sector */}
    <path d="M9.6 5.2L16 16L18.8 19.8L8.6 26.2C4.6 23.2 2 18.4 2 13C2 9.5 3.3 6.3 5.6 3.9L9.6 5.2Z" fill="#FBBC05" />
    {/* Center White Ring & Blue Circle */}
    <circle cx="16" cy="16" r="6.5" fill="#ffffff" />
    <circle cx="16" cy="16" r="5" fill="#1A73E8" />
  </svg>
);

export const getFileIcon = (fileName = '', size = 32) => {
  if (!fileName) return <NotepadIcon size={size} />;
  return <NotepadIcon size={size} />;
};

export const NotepadIcon = ({ size = 32, className = '', ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ overflow: 'visible' }}
    {...props}
  >
    <defs>
      {/* 3D Drop Shadow */}
      <filter id="npShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0.6" dy="1.4" stdDeviation="0.9" floodColor="#000000" floodOpacity="0.38" />
      </filter>

      {/* Cyan/Blue Front Cover Gradient */}
      <linearGradient id="npCoverGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#C8F1FE" />
        <stop offset="22%" stopColor="#87DBFA" />
        <stop offset="65%" stopColor="#38A9E8" />
        <stop offset="100%" stopColor="#1B77BC" />
      </linearGradient>

      {/* Cover Glossy Sheen Highlight */}
      <linearGradient id="npCoverSheen" x1="0" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
        <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.2" />
        <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>

      {/* Paper Pages Stack Face */}
      <linearGradient id="npPagesGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#EDF2F7" />
      </linearGradient>

      {/* Paper Bottom Edge 3D Thickness */}
      <linearGradient id="npPageEdgeBottom" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#E2E8F0" />
        <stop offset="50%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#8896A8" />
      </linearGradient>

      {/* Paper Right Edge 3D Thickness */}
      <linearGradient id="npPageEdgeRight" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#94A3B8" />
      </linearGradient>

      {/* Pencil Golden Body */}
      <linearGradient id="npPencilWood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#FFE082" />
        <stop offset="35%" stopColor="#FFB300" />
        <stop offset="75%" stopColor="#FFA000" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>

      {/* Pencil Metal Ferrule */}
      <linearGradient id="npFerruleGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="30%" stopColor="#E0E0E0" />
        <stop offset="70%" stopColor="#BDBDBD" />
        <stop offset="100%" stopColor="#757575" />
      </linearGradient>

      {/* Pencil Pink Eraser */}
      <linearGradient id="npEraserGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#FF85A2" />
        <stop offset="40%" stopColor="#F06292" />
        <stop offset="100%" stopColor="#C2185B" />
      </linearGradient>

      {/* Spiral Wire Metallic Gradient */}
      <linearGradient id="npWireGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="50%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
    </defs>

    <g filter="url(#npShadow)">
      {/* 1. PAPER STACK 3D EDGES (Bottom and Right Depth) */}
      {/* Bottom paper stack depth face */}
      <polygon
        points="3.2,23.8 3.2,25.8 22.2,29.4 22.2,27.4"
        fill="url(#npPageEdgeBottom)"
        stroke="#8896A8"
        strokeWidth="0.4"
        strokeLinejoin="round"
      />
      {/* Right paper stack depth face */}
      <polygon
        points="22.2,27.4 22.2,29.4 24.8,8.2 24.0,7.0"
        fill="url(#npPageEdgeRight)"
        stroke="#8896A8"
        strokeWidth="0.4"
        strokeLinejoin="round"
      />
      {/* Stack sheet lines (striations indicating multiple paper pages) */}
      <line x1="3.5" y1="24.8" x2="22.0" y2="28.4" stroke="#FFFFFF" strokeWidth="0.35" opacity="0.8" />
      <line x1="3.5" y1="25.3" x2="22.0" y2="28.9" stroke="#94A3B8" strokeWidth="0.35" />
      <line x1="22.6" y1="28.8" x2="24.4" y2="8.8" stroke="#FFFFFF" strokeWidth="0.35" opacity="0.7" />

      {/* 2. MAIN WHITE NOTEPAD PAPER PAD (Full sheet visible beneath cover) */}
      <path
        d="M 6.8 4.8 
           L 23.8 6.8 
           L 22.2 27.4 
           L 3.2 23.8 
           Z"
        fill="url(#npPagesGrad)"
        stroke="#CBD5E1"
        strokeWidth="0.5"
      />

      {/* Perforated / Serrated Bottom Tear Edge of Paper */}
      <path
        d="M 3.2 23.8 
           L 4.5 24.1 L 5.0 23.7 L 6.5 24.2 L 7.0 23.8 
           L 8.5 24.3 L 9.0 23.9 L 10.5 24.4 L 11.0 24.0 
           L 12.5 24.5 L 13.0 24.1 L 14.5 24.6 L 15.0 24.2 
           L 16.5 24.7 L 17.0 24.3 L 18.5 24.8 L 19.0 24.4 
           L 20.5 24.9 L 21.0 24.5 L 22.2 27.4"
        stroke="#94A3B8"
        strokeWidth="0.4"
        fill="none"
      />

      {/* Faint blue ruled lines on notepad paper (visible at bottom peek) */}
      <line x1="4.2" y1="21.5" x2="21.0" y2="24.8" stroke="#BFDBFE" strokeWidth="0.5" opacity="0.85" />
      <line x1="4.8" y1="23.0" x2="21.5" y2="26.3" stroke="#BFDBFE" strokeWidth="0.5" opacity="0.85" />

      {/* 3. VIBRANT BLUE NOTEPAD COVER */}
      {/* Main Cover Body */}
      <path
        d="M 6.5 4.8 
           L 22.5 6.6 
           L 20.2 22.8 
           L 3.8 19.8 
           Z"
        fill="url(#npCoverGrad)"
        stroke="#1565C0"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />

      {/* Cover Bottom Serration/Perforated edge */}
      <path
        d="M 3.8 19.8 
           L 5.0 20.1 L 5.5 19.7 L 7.0 20.2 L 7.5 19.8 
           L 9.0 20.3 L 9.5 19.9 L 11.0 20.4 L 11.5 20.0 
           L 13.0 20.5 L 13.5 20.1 L 15.0 20.6 L 15.5 20.2 
           L 17.0 20.7 L 17.5 20.3 L 19.0 20.8 L 19.5 20.4 
           L 20.2 22.8"
        stroke="#0D47A1"
        strokeWidth="0.4"
        fill="none"
      />

      {/* Cover Left & Top Crisp Bevel Highlights */}
      <path
        d="M 3.9 19.7 L 6.6 4.9 L 22.3 6.7"
        stroke="#FFFFFF"
        strokeWidth="0.75"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />

      {/* Diagonal Sleek Glassy Sheen / Reflection on Cover */}
      <path
        d="M 6.6 5.0 
           L 15.5 6.0 
           L 10.5 20.5 
           L 4.2 19.5 
           Z"
        fill="url(#npCoverSheen)"
      />

      {/* Cover Punch Holes along top edge */}
      <ellipse cx="8.5" cy="5.2" rx="0.85" ry="0.55" fill="#0D3554" />
      <ellipse cx="11.2" cy="5.5" rx="0.85" ry="0.55" fill="#0D3554" />
      <ellipse cx="13.9" cy="5.8" rx="0.85" ry="0.55" fill="#0D3554" />
      <ellipse cx="16.6" cy="6.1" rx="0.85" ry="0.55" fill="#0D3554" />
      <ellipse cx="19.3" cy="6.4" rx="0.85" ry="0.55" fill="#0D3554" />
      <ellipse cx="21.8" cy="6.7" rx="0.85" ry="0.55" fill="#0D3554" />

      {/* 4. SPIRAL WIRE RINGS (Coils) */}
      {[
        { x: 8.5, y: 5.2 },
        { x: 11.2, y: 5.5 },
        { x: 13.9, y: 5.8 },
        { x: 16.6, y: 6.1 },
        { x: 19.3, y: 6.4 },
        { x: 21.8, y: 6.7 }
      ].map((coil, idx) => (
        <g key={idx}>
          {/* Dark wire base / shadow */}
          <path
            d={`M ${coil.x - 0.7} ${coil.y - 0.8} 
               C ${coil.x - 0.7} ${coil.y - 2.8} ${coil.x + 0.7} ${coil.y - 2.8} ${coil.x + 0.7} ${coil.y - 0.6}
               L ${coil.x + 0.2} ${coil.y + 0.2}`}
            stroke="#1E293B"
            strokeWidth="1.1"
            strokeLinecap="round"
            fill="none"
          />
          {/* Metallic wire highlight */}
          <path
            d={`M ${coil.x - 0.6} ${coil.y - 0.9} 
               C ${coil.x - 0.6} ${coil.y - 2.6} ${coil.x + 0.6} ${coil.y - 2.6} ${coil.x + 0.6} ${coil.y - 0.7}
               L ${coil.x + 0.2} ${coil.y}`}
            stroke="url(#npWireGrad)"
            strokeWidth="0.75"
            strokeLinecap="round"
            fill="none"
          />
          {/* Tiny wire reflection glint */}
          <circle cx={coil.x} cy={coil.y - 2.2} r="0.3" fill="#FFFFFF" />
        </g>
      ))}

      {/* 5. THE CLASSIC RETRO PENCIL (Standing along right edge) */}
      {/* Pencil Drop Shadow onto notepad */}
      <path
        d="M 23.6 7.5 L 23.6 26.5 L 24.4 26.5 L 24.4 7.5 Z"
        fill="#000000"
        opacity="0.3"
      />

      {/* Pink Eraser */}
      <path
        d="M 24.2 7.0 
           L 24.2 4.8 
           C 24.2 4.2 26.4 4.2 26.4 4.8 
           L 26.4 7.0 
           Z"
        fill="url(#npEraserGrad)"
        stroke="#880E4F"
        strokeWidth="0.4"
      />
      {/* Eraser highlight glint */}
      <line x1="24.6" y1="4.9" x2="24.6" y2="6.6" stroke="#FFFFFF" strokeWidth="0.35" opacity="0.8" />

      {/* Metal Ferrule (Collar) */}
      <rect
        x="24.1"
        y="7.0"
        width="2.4"
        height="2.3"
        fill="url(#npFerruleGrad)"
        stroke="#455A64"
        strokeWidth="0.4"
      />
      {/* Ferrule engraved crimp lines */}
      <line x1="24.2" y1="7.7" x2="26.4" y2="7.7" stroke="#37474F" strokeWidth="0.3" />
      <line x1="24.2" y1="8.4" x2="26.4" y2="8.4" stroke="#37474F" strokeWidth="0.3" />
      {/* Ferrule light reflection */}
      <line x1="24.5" y1="7.1" x2="24.5" y2="9.2" stroke="#FFFFFF" strokeWidth="0.35" opacity="0.9" />

      {/* Hexagonal Yellow Wood Pencil Shaft */}
      <rect
        x="24.1"
        y="9.3"
        width="2.4"
        height="14.2"
        fill="url(#npPencilWood)"
        stroke="#78350F"
        strokeWidth="0.4"
      />
      {/* Pencil Shaft Facet Dividers */}
      <line x1="24.9" y1="9.3" x2="24.9" y2="23.5" stroke="#FFFFFF" strokeWidth="0.35" opacity="0.65" />
      <line x1="25.7" y1="9.3" x2="25.7" y2="23.5" stroke="#78350F" strokeWidth="0.3" opacity="0.6" />

      {/* Sharpened Cedar Wood Cone Tip */}
      <polygon
        points="24.1,23.5 26.5,23.5 25.3,26.6"
        fill="#FFE0B2"
        stroke="#8D6E63"
        strokeWidth="0.35"
      />
      {/* Cedar wood scalloped collar */}
      <path
        d="M 24.1 23.5 C 24.5 23.8 24.9 23.8 25.3 23.5 C 25.7 23.8 26.1 23.8 26.5 23.5"
        stroke="#D7CCC8"
        strokeWidth="0.3"
        fill="none"
      />

      {/* Graphite Lead Point */}
      <polygon
        points="24.9,25.6 25.7,25.6 25.3,27.2"
        fill="#1E293B"
      />
    </g>
  </svg>
);

export const ContactBotIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Robot / Agent head */}
    <rect x="8" y="10" width="16" height="12" fill="#c0c0c0" stroke="#808080" strokeWidth="2" />
    <rect x="10" y="8" width="12" height="2" fill="#0000ff" />
    {/* Eyes */}
    <rect x="11" y="13" width="3" height="3" fill="#00ff00" />
    <rect x="18" y="13" width="3" height="3" fill="#00ff00" />
    {/* Mouth */}
    <rect x="12" y="18" width="8" height="2" fill="#ff0000" />
    {/* Antenna */}
    <rect x="15" y="5" width="2" height="5" fill="#808080" />
    <circle cx="16" cy="4" r="2" fill="#ff0000" />
    {/* Headset arc */}
    <path d="M6 16C6 11 10 7 16 7C22 7 26 11 26 16" stroke="#000000" strokeWidth="1.5" fill="none" />
    {/* Earpieces */}
    <rect x="5" y="14" width="3" height="6" fill="#000000" />
    <rect x="24" y="14" width="3" height="6" fill="#000000" />
  </svg>
);

export const TerminalIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Monitor / Screen */}
    <rect x="4" y="6" width="24" height="20" fill="#000000" stroke="#808080" strokeWidth="2" />
    {/* Text cursor */}
    <path d="M8 12L12 15L8 18" stroke="#00ff00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="14" y="17" width="6" height="2" fill="#00ff00" />
  </svg>
);

export const GlobeIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
    <ellipse cx="8" cy="8" rx="3" ry="7" stroke="currentColor" strokeWidth="1.5" />
    <line x1="1" y1="8" x2="15" y2="8" stroke="currentColor" strokeWidth="1.5" />
    <line x1="2" y1="4" x2="14" y2="4" stroke="currentColor" strokeWidth="1.2" />
    <line x1="2" y1="12" x2="14" y2="12" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);

export const StartLogo = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Red top-left */}
    <rect x="1" y="2" width="6" height="5" fill="#ff3333" />
    {/* Green top-right */}
    <rect x="8" y="2" width="6" height="5" fill="#33cc33" />
    {/* Blue bottom-left */}
    <rect x="1" y="8" width="6" height="5" fill="#0066ff" />
    {/* Yellow bottom-right */}
    <rect x="8" y="8" width="6" height="5" fill="#ffcc00" />
    {/* Shadow lines */}
    <rect x="1" y="7" width="13" height="1" fill="#000000" />
    <rect x="7" y="2" width="1" height="11" fill="#000000" />
  </svg>
);

export const UserFolderIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(-3.375, -4.625) scale(1.25)">
      {/* Folder Shadow / Base */}
      <rect x="4" y="8" width="8" height="4" fill="#808000" />
      <rect x="4" y="10" width="24" height="16" fill="#808000" />
      {/* Folder Back */}
      <rect x="3" y="9" width="8" height="4" fill="#ffff00" />
      <rect x="3" y="11" width="25" height="14" fill="#ffff00" />
      {/* Bevel highlights */}
      <rect x="3" y="11" width="25" height="1" fill="#ffffff" />
      <rect x="3" y="11" width="1" height="14" fill="#ffffff" />
      <rect x="27" y="11" width="1" height="14" fill="#808000" />
      <rect x="3" y="24" width="25" height="1" fill="#808000" />
      {/* Tab line */}
      <path d="M3 11L11 11L13 13L27 13" stroke="#808080" strokeWidth="1" fill="none" />

      {/* Person Silhouette */}
      <path d="M13 25C13 20.5 15.5 18 19.5 18C23.5 18 26 20.5 26 25H13Z" fill="#2d8a6b" stroke="#1d5a45" strokeWidth="1" />
      <path d="M18.5 18.5L19.5 20.5L20.5 18.5" stroke="#ffffff" strokeWidth="1" fill="none" />
      <circle cx="19.5" cy="14" r="3.5" fill="#e0a96d" stroke="#b87d3b" strokeWidth="1" />
      <path d="M16 13C16 11 17.5 10 19.5 10C21.5 10 23 11 23 13" stroke="#333333" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  </svg>
);

export const FileExplorerIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(-3.375, -4.625) scale(1.25)">
      {/* Folder Base Shadow (Olive Green / Gold) */}
      <rect x="4" y="8" width="8" height="4" fill="#808000" />
      <rect x="4" y="10" width="24" height="16" fill="#808000" />

      {/* Win98 Yellow Folder Body */}
      <rect x="3" y="9" width="8" height="4" fill="#FFFF00" />
      <rect x="3" y="11" width="25" height="14" fill="#FFFF00" />

      {/* 3D Bevel Highlights (White top/left outsets) */}
      <rect x="3" y="11" width="25" height="1" fill="#FFFFFF" />
      <rect x="3" y="11" width="1" height="14" fill="#FFFFFF" />
      <rect x="27" y="11" width="1" height="14" fill="#808000" />
      <rect x="3" y="24" width="25" height="1" fill="#808000" />
      <path d="M3 11L11 11L13 13L27 13" stroke="#808080" strokeWidth="1" fill="none" />

      {/* Windows 98 Retro Blue File Explorer Stand / Arch Clip */}
      {/* Outer Blue Arch Body */}
      <rect x="8" y="14" width="15" height="11" fill="#000080" />
      <rect x="9" y="15" width="13" height="9" fill="#0066FF" />

      {/* Center cutout showing yellow folder */}
      <rect x="12" y="18" width="7" height="7" fill="#FFFF00" />

      {/* Retro 3D Bevel Highlights on Blue Stand */}
      <rect x="8" y="14" width="15" height="1" fill="#66CCFF" />
      <rect x="8" y="14" width="1" height="11" fill="#66CCFF" />
      <rect x="22" y="14" width="1" height="11" fill="#000040" />
      <rect x="8" y="24" width="15" height="1" fill="#000040" />

      {/* Inner Hole Bevel Shadows */}
      <rect x="12" y="18" width="7" height="1" fill="#000040" />
      <rect x="12" y="18" width="1" height="7" fill="#000040" />
      <rect x="18" y="18" width="1" height="7" fill="#66CCFF" />
    </g>
  </svg>
);

export const ProjectsFolderIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      {/* Folder Back Tab Gradient */}
      <linearGradient id="projFolderBackGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFE066" />
        <stop offset="100%" stopColor="#DCA000" />
      </linearGradient>
      {/* Folder Front Body Gradient */}
      <linearGradient id="projFolderFrontGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFF2A3" />
        <stop offset="30%" stopColor="#FFE052" />
        <stop offset="100%" stopColor="#D99B00" />
      </linearGradient>
      {/* Titlebar Gradient */}
      <linearGradient id="projWinTitleGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#0B55D6" />
        <stop offset="60%" stopColor="#1E88E5" />
        <stop offset="100%" stopColor="#0055EA" />
      </linearGradient>
      {/* Shadow filter */}
      <filter id="projWinShadow" x="-10%" y="-10%" width="130%" height="130%">
        <feDropShadow dx="0.5" dy="1" stdDeviation="0.8" floodColor="#000000" floodOpacity="0.35" />
      </filter>
    </defs>

    {/* Folder Back Tab */}
    <path
      d="M 3 6 C 3 4.5 4 3.5 5.5 3.5 H 12 C 13.5 3.5 14.5 4.5 15.5 6 L 16.5 7.5 H 27.5 C 28.8 7.5 29.5 8.3 29.5 9.5 V 13 H 3 V 6 Z"
      fill="url(#projFolderBackGrad)"
      stroke="#805C00"
      strokeWidth="0.8"
    />

    {/* Dark interior folder gap shadow */}
    <path
      d="M 3.5 7.5 H 28.5 V 10.5 H 3.5 Z"
      fill="#A67800"
      opacity="0.6"
    />

    {/* Folder Main Front Body (yellow 3D folder) */}
    <path
      d="M 2 8.5 C 2 7.4 2.8 6.5 4 6.5 H 28 C 29.2 6.5 30 7.4 30 8.5 V 27.5 C 30 28.6 29.2 29.5 28 29.5 H 4 C 2.8 29.5 2 28.6 2 27.5 Z"
      fill="url(#projFolderFrontGrad)"
      stroke="#7A5600"
      strokeWidth="1"
      strokeLinejoin="round"
    />

    {/* Folder Top Edge White Highlight */}
    <path
      d="M 3.5 7.5 H 28.5"
      stroke="#FFFFFF"
      strokeWidth="0.9"
      strokeLinecap="round"
      opacity="0.9"
    />

    {/* Left Edge Inner Highlight */}
    <path
      d="M 3 8.5 V 27"
      stroke="#FFFDD0"
      strokeWidth="0.7"
      opacity="0.7"
    />

    {/* Overlaid Mini Window (Bottom-Right) */}
    <g filter="url(#projWinShadow)">
      {/* Window Outer Container & Border */}
      <rect
        x="9"
        y="11.5"
        width="21"
        height="18"
        rx="1"
        fill="#FFFFFF"
        stroke="#002D88"
        strokeWidth="1"
      />

      {/* Blue XP Titlebar */}
      <path
        d="M 9.5 12 H 29.5 V 16.5 H 9.5 Z"
        fill="url(#projWinTitleGrad)"
      />

      {/* Titlebar Window Controls */}
      {/* Close button (Red square with white cross) */}
      <rect x="27.2" y="13" width="1.8" height="1.8" fill="#E53935" rx="0.3" />
      <path d="M 27.6 13.4 L 28.6 14.4 M 28.6 13.4 L 27.6 14.4" stroke="#FFFFFF" strokeWidth="0.4" />

      {/* Maximize button */}
      <rect x="25" y="13" width="1.8" height="1.8" fill="#1565C0" rx="0.3" stroke="#FFFFFF" strokeWidth="0.3" />

      {/* Minimize button */}
      <rect x="22.8" y="13" width="1.8" height="1.8" fill="#1565C0" rx="0.3" />
      <line x1="23.2" y1="14.3" x2="24.2" y2="14.3" stroke="#FFFFFF" strokeWidth="0.4" />

      {/* Window Inner Viewport Divider Line */}
      <line x1="9.5" y1="16.5" x2="29.5" y2="16.5" stroke="#002D88" strokeWidth="0.5" />

      {/* 2x3 Grid of Miniature Thumbnails inside window */}
      {/* --- Row 1 --- */}
      {/* Green Thumbnail (top-left) */}
      <rect x="11" y="18" width="4.5" height="4.5" fill="#E8F5E9" stroke="#4CAF50" strokeWidth="0.5" rx="0.5" />
      <rect x="11.8" y="18.8" width="2.9" height="1.8" fill="#4CAF50" />
      <rect x="11.8" y="21" width="2.9" height="0.8" fill="#81C784" />

      {/* Orange/Red Thumbnail (top-center) */}
      <rect x="17.2" y="18" width="4.5" height="4.5" fill="#FBE9E7" stroke="#FF5722" strokeWidth="0.5" rx="0.5" />
      <rect x="18" y="18.8" width="2.9" height="1.8" fill="#FF5722" />
      <rect x="18" y="21" width="2.9" height="0.8" fill="#FF8A65" />

      {/* Blue Thumbnail (top-right) */}
      <rect x="23.5" y="18" width="4.5" height="4.5" fill="#E3F2FD" stroke="#1E88E5" strokeWidth="0.5" rx="0.5" />
      <rect x="24.3" y="18.8" width="2.9" height="1.8" fill="#1E88E5" />
      <rect x="24.3" y="21" width="2.9" height="0.8" fill="#64B5F6" />

      {/* --- Row 2 --- */}
      {/* Yellow Thumbnail (bottom-left) */}
      <rect x="11" y="23.8" width="4.5" height="4.5" fill="#FFFDE7" stroke="#FBC02D" strokeWidth="0.5" rx="0.5" />
      <rect x="11.8" y="24.6" width="2.9" height="1.8" fill="#FBC02D" />
      <rect x="11.8" y="26.8" width="2.9" height="0.8" fill="#FFF176" />

      {/* Teal Thumbnail (bottom-center) */}
      <rect x="17.2" y="23.8" width="4.5" height="4.5" fill="#E0F7FA" stroke="#00ACC1" strokeWidth="0.5" rx="0.5" />
      <rect x="18" y="24.6" width="2.9" height="1.8" fill="#00ACC1" />
      <rect x="18" y="26.8" width="2.9" height="0.8" fill="#4DD0E1" />

      {/* Purple/Red Thumbnail (bottom-right) */}
      <rect x="23.5" y="23.8" width="4.5" height="4.5" fill="#FCE4EC" stroke="#D81B60" strokeWidth="0.5" rx="0.5" />
      <rect x="24.3" y="24.6" width="2.9" height="1.8" fill="#D81B60" />
      <rect x="24.3" y="26.8" width="2.9" height="0.8" fill="#F06292" />
    </g>
  </svg>
);

export const RetroGlobeIcon = ({ size = 16, color = '#111111', online = true }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Globe grid */}
    <circle cx="7.5" cy="7.5" r="6.5" stroke={color} strokeWidth="1.2" />
    <ellipse cx="7.5" cy="7.5" rx="2.5" ry="6.5" stroke={color} strokeWidth="1" />
    <line x1="1" y1="7.5" x2="14" y2="7.5" stroke={color} strokeWidth="1.2" />
    <line x1="2" y1="4" x2="13" y2="4" stroke={color} strokeWidth="0.8" />
    <line x1="2" y1="11" x2="13" y2="11" stroke={color} strokeWidth="0.8" />
    {/* Small plug/connector overlay at bottom right */}
    <rect x="9.5" y="9.5" width="5.5" height="5.5" fill="#d4d0c8" stroke="#000000" strokeWidth="1" />
    <rect x="11.5" y="11.5" width="1.5" height="1.5" fill={online ? '#00ff00' : '#ff0000'} />
    <line x1="9.5" y1="12" x2="8" y2="12" stroke="#000000" strokeWidth="1" />
    {/* Red X over globe when offline */}
    {!online && (
      <path d="M2 2L13 13M13 2L2 13" stroke="#ff0000" strokeWidth="2.0" strokeLinecap="round" />
    )}
  </svg>
);

export const ChevronUpIcon = ({ size = 16, color = '#111111' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 10L8 6L12 10" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const RetroBellIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', shapeRendering: 'crispEdges' }}>
    {/* Top knob */}
    <rect x="7" y="1" width="2" height="2" fill="#000000" />
    {/* Bell body outline */}
    <path
      d="M5 3H11V4H12V6H13V10H14V12H2V10H3V6H4V4H5V3Z"
      fill="#f5c518"
      stroke="#000000"
      strokeWidth="1"
    />
    {/* Highlight */}
    <rect x="5" y="5" width="1" height="4" fill="#fff59d" />
    <rect x="6" y="4" width="2" height="1" fill="#fff59d" />
    {/* Shading */}
    <rect x="11" y="6" width="1" height="5" fill="#c79100" />
    {/* Clapper */}
    <rect x="6" y="12" width="4" height="2" fill="#8d6e00" stroke="#000000" strokeWidth="1" />
  </svg>
);

export const SkillsIcon = ({ size = 32 }) => (
  <img 
    src="/firefox.svg" 
    alt="Browser" 
    width={size} 
    height={size} 
    style={{ userSelect: 'none', pointerEvents: 'none' }} 
  />
);

export const ShutdownIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Computer screen with power symbol inside */}
    <rect x="4" y="6" width="24" height="16" fill="#c0c0c0" stroke="#000000" strokeWidth="1.5" />
    <rect x="6" y="8" width="20" height="12" fill="#000000" />
    {/* Red Power Symbol */}
    <circle cx="16" cy="14" r="4" stroke="#ff3333" strokeWidth="1.5" fill="none" />
    <line x1="16" y1="10" x2="16" y2="14" stroke="#ff3333" strokeWidth="1.5" strokeLinecap="round" />
    {/* Stand */}
    <path d="M11 22L10 26H22L21 22H11Z" fill="#c0c0c0" stroke="#000000" strokeWidth="1.5" />
    {/* Bevel details */}
    <line x1="5" y1="7" x2="27" y2="7" stroke="#ffffff" strokeWidth="1" />
    <line x1="5" y1="7" x2="5" y2="21" stroke="#ffffff" strokeWidth="1" />
  </svg>
);

export const PinIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 2H10V3H9V7L11 9V10H7V14H6V10H2V9L4 7V3H3V2H6Z" stroke="#000000" strokeWidth="1.2" fill="#c0c0c0" />
    <path d="M5 3H8V7L9.5 8.5H3.5L5 7V3Z" fill="#ffffff" />
  </svg>
);

export const UnpinIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Pin in background */}
    <path d="M6 2H10V3H9V7L11 9V10H7V14H6V10H2V9L4 7V3H3V2H6Z" stroke="#808080" strokeWidth="1.2" fill="#c0c0c0" opacity="0.6" />
    {/* Red forbidden slash/circle */}
    <circle cx="11" cy="11" r="4.5" stroke="#ff3333" strokeWidth="1.5" fill="none" />
    <line x1="8" y1="8" x2="14" y2="14" stroke="#ff3333" strokeWidth="1.5" />
  </svg>
);

export const GitHubIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      fill={color}
      fillRule="evenodd"
      clipRule="evenodd"
      d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
    />
  </svg>
);

export const BriefcaseIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Handle shadow */}
    <rect x="13" y="4" width="6" height="2" fill="#403010" />
    {/* Handle */}
    <path d="M12 5H20V8H18V6H14V8H12V5Z" fill="#805a2b" stroke="#000000" strokeWidth="1" />
    
    {/* Main Briefcase Body */}
    <rect x="4" y="8" width="24" height="18" fill="#8b5a2b" stroke="#000000" strokeWidth="1.5" />
    
    {/* Bevel highlights */}
    <line x1="5" y1="9" x2="27" y2="9" stroke="#d2b48c" strokeWidth="1" />
    <line x1="5" y1="9" x2="5" y2="25" stroke="#d2b48c" strokeWidth="1" />
    
    {/* Bevel shadows */}
    <line x1="27" y1="9" x2="27" y2="25" stroke="#4a2700" strokeWidth="1" />
    <line x1="5" y1="25" x2="27" y2="25" stroke="#4a2700" strokeWidth="1" />
    
    {/* Leather straps */}
    <rect x="8" y="8" width="3" height="18" fill="#5c3a21" stroke="#000000" strokeWidth="1" />
    <rect x="21" y="8" width="3" height="18" fill="#5c3a21" stroke="#000000" strokeWidth="1" />
    
    {/* Gold Buckles/Locks */}
    <rect x="8" y="15" width="3" height="4" fill="#ffd700" stroke="#808000" strokeWidth="1" />
    <rect x="21" y="15" width="3" height="4" fill="#ffd700" stroke="#808000" strokeWidth="1" />
    <circle cx="9.5" cy="17" r="0.5" fill="#000000" />
    <circle cx="22.5" cy="17" r="0.5" fill="#000000" />
    
    {/* Center handle lock */}
    <rect x="14" y="8" width="4" height="4" fill="#c0c0c0" stroke="#000000" strokeWidth="1" />
    <circle cx="16" cy="10" r="1" fill="#000" />
  </svg>
);

export const DownloadIcon = ({ size = 14, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 2V10M8 10L5 7M8 10L11 7" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="3" y1="13" x2="13" y2="13" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const FxMenuIcon = ({ size = 20, color = '#666' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="6" width="18" height="2" rx="1"/>
    <rect x="3" y="11" width="18" height="2" rx="1"/>
    <rect x="3" y="16" width="18" height="2" rx="1"/>
  </svg>
);

export const FxHomeIcon = ({ size = 20, color = '#666' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
    <path d="M12 3L2 12h3v8h5v-6h4v6h5v-8h3L12 3z"/>
  </svg>
);

export const FxDownloadsIcon = ({ size = 24, color = '#737f8d' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
    <path d="M12 16l-5-5h3V4h4v7h3l-5 5zm-7 2v2h14v-2H5z"/>
  </svg>
);

export const FxBookmarksIcon = ({ size = 24, color = '#737f8d' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
  </svg>
);

export const FxHistoryIcon = ({ size = 24, color = '#737f8d' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14H11V7h2v9z"/>
  </svg>
);

export const FxAddonsIcon = ({ size = 24, color = '#737f8d' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
    <path d="M20 13c-1.1 0-2-.9-2-2s.9-2 2-2V5c0-1.1-.9-2-2-2h-4c0 1.1-.9 2-2 2s-2-.9-2-2H6C4.9 3 4 3.9 4 5v4c1.1 0 2 .9 2 2s-.9 2-2 2v4c0 1.1.9 2 2 2h4c0-1.1.9-2 2-2s2 .9 2 2h4c1.1 0 2-.9 2-2v-4z"/>
  </svg>
);

export const FxSyncIcon = ({ size = 24, color = '#737f8d' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
    <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/>
  </svg>
);

export const FxOptionsIcon = ({ size = 24, color = '#737f8d' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
    <path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.23-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z"/>
  </svg>
);

export const FxRestoreIcon = ({ size = 24, color = '#737f8d' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
    <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
  </svg>
);

export const FxSearchIcon = ({ size = 16, color = '#666' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
    <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
  </svg>
);

export const FxForwardIcon = ({ size = 20, color = '#666' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
    <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/>
  </svg>
);

export const FxBackIcon = ({ size = 20, color = '#666' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
    <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
  </svg>
);

export const FxReloadIcon = ({ size = 18, color = '#666' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
    <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
  </svg>
);

export const RecycleBinIcon = ({ size = 32, isFull = false, className = '', ...props }) => {
  const uid = isFull ? 'f' : 'e';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ overflow: 'visible' }}
      {...props}
    >
      <defs>
        <linearGradient id={`rbLeft_${uid}`} x1="8" y1="12" x2="26" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
          <stop offset="55%" stopColor="#E5E7EB" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.58" />
        </linearGradient>
        <linearGradient id={`rbRight_${uid}`} x1="27" y1="14" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F1F5F9" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.52" />
        </linearGradient>
        <linearGradient id={`rbInside_${uid}`} x1="24" y1="8" x2="24" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#64748B" stopOpacity="0.44" />
        </linearGradient>
      </defs>

      {/* Subtle ground shadow */}
      <polygon points="14,39 28,43.5 39,38 25,34.5" fill="#000000" fillOpacity="0.22" />

      {/* Back inner faces visible through frosted glass */}
      <polygon points="8.5,12.5 22,7.5 39.5,12 26,17.5" fill={`url(#rbInside_${uid})`} />
      <polygon points="22,7.5 39.5,12 36.2,37 23,33.5" fill="#64748B" fillOpacity="0.22" />

      {/* Solid light-grey base tray */}
      <polygon points="13,37.5 26.5,41.8 36.8,37.2 23.5,33.5" fill="#CBD5E1" />
      <polygon points="13,37.5 26.5,41.8 26.5,43.4 13,39.1" fill="#94A3B8" />
      <polygon points="26.5,41.8 36.8,37.2 36.8,38.8 26.5,43.4" fill="#64748B" />

      {/* If FULL: Crumpled paper sheets inside */}
      {isFull && (
        <g>
          <polygon points="15,15 19,8 27,10 24,18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.7" />
          <polygon points="22,17 28,9 34,12 30,19" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="0.7" />
          <ellipse cx="22" cy="24" rx="5.5" ry="4" fill="#FFFFFF" fillOpacity="0.65" />
          <ellipse cx="27" cy="29" rx="4.5" ry="3.5" fill="#E2E8F0" fillOpacity="0.55" />
        </g>
      )}

      {/* Front-left frosted glass panel */}
      <polygon
        points="8.5,12.5 26,17.5 26.5,41.8 13,37.5"
        fill={`url(#rbLeft_${uid})`}
        stroke="#FFFFFF"
        strokeOpacity="0.65"
        strokeWidth="0.7"
      />

      {/* Front-right frosted glass panel */}
      <polygon
        points="26,17.5 39.5,12 36.8,37.2 26.5,41.8"
        fill={`url(#rbRight_${uid})`}
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="0.7"
      />

      {/* Crisp white angled top rim */}
      <polygon
        points="8.5,12.5 22,7.5 39.5,12 26,17.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Classic bold blue Windows 10/11 recycling arrows on front-left face */}
      <g transform="translate(11.5, 20.5) skewY(13)">
        {/* Top-left to top-right arrow */}
        <path d="M 3.2 3.2 L 5.6 0.4 L 9.2 1.8 L 7.6 3.5 L 5.4 2.7 L 4.5 4.2 Z" fill="#0078D4" />
        <polygon points="8.9,0.3 10.1,3.9 6.6,3.5" fill="#1890FF" />
        {/* Right-down arrow */}
        <path d="M 10.1 5.0 L 11.4 8.2 L 8.7 10.6 L 7.6 9.1 L 9.0 7.8 L 8.2 5.9 Z" fill="#0078D4" />
        <polygon points="9.6,11.3 6.2,10.5 8.1,7.7" fill="#1890FF" />
        {/* Left-up arrow */}
        <path d="M 5.4 10.3 L 2.2 9.4 L 1.2 5.8 L 3.0 5.5 L 3.6 7.5 L 5.6 8.1 Z" fill="#0078D4" />
        <polygon points="0.6,6.8 2.4,3.7 4.4,6.4" fill="#1890FF" />
      </g>
    </svg>
  );
};

// Classic Windows Delete Confirmation Icon (Paper flying into Recycle Bin)
export const RetroDeleteConfirmIcon = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Ground shadow */}
    <ellipse cx="22" cy="33" rx="10" ry="2" fill="#000000" fillOpacity="0.2" />
    
    {/* Small Recycle Bin */}
    <path d="M15 17L17 32C17.2 33 26.8 33 27 32L29 17Z" fill="#B0B0B0" stroke="#404040" strokeWidth="1" />
    <path d="M16 18L17.5 31.5C18 32.2 26 32.2 26.5 31.5L28 18Z" fill="#D4D0C8" />
    {/* Bin rim */}
    <ellipse cx="22" cy="17" rx="7" ry="2" fill="#E8E8E8" stroke="#404040" strokeWidth="1" />
    {/* Mobius / recycling arrows on bin */}
    <path d="M20 23L22 21L24 23M24 23V26M20 26H24" stroke="#0055AA" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    
    {/* Flying Document */}
    <g transform="translate(4, 3) rotate(-15)">
      {/* Doc Shadow */}
      <rect x="2" y="2" width="13" height="17" fill="#000000" fillOpacity="0.15" />
      {/* Doc White Page */}
      <path d="M1 1H10L14 5V18H1V1Z" fill="#FFFFFF" stroke="#404040" strokeWidth="1" />
      {/* Folded Corner */}
      <path d="M10 1V5H14" fill="#C0C0C0" stroke="#404040" strokeWidth="1" />
      {/* Text Lines */}
      <rect x="3" y="6" width="8" height="1.2" fill="#000080" />
      <rect x="3" y="9" width="9" height="1.2" fill="#808080" />
      <rect x="3" y="12" width="7" height="1.2" fill="#808080" />
      <rect x="3" y="15" width="8" height="1.2" fill="#808080" />
    </g>

    {/* Dynamic Action / Motion Arc */}
    <path d="M13 14 C14 10, 19 10, 20 14" stroke="#000080" strokeWidth="1.2" strokeDasharray="2 1.5" strokeLinecap="round" fill="none" />
    <path d="M19 12.5L20.5 14.5L18.5 15" fill="#000080" />
  </svg>
);

// Classic Windows Warning Icon (Yellow triangle with exclamation mark)
export const RetroWarningIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Shadow */}
    <path d="M17 3L30 27H4L17 3Z" fill="#000000" fillOpacity="0.2" transform="translate(1, 1)" />
    {/* Yellow Triangle */}
    <path d="M16 3L29 27H3L16 3Z" fill="#FFCC00" stroke="#000000" strokeWidth="1.5" strokeLinejoin="round" />
    {/* Inner highlight */}
    <path d="M16 6L26.5 25.5H5.5L16 6Z" fill="#FFE040" />
    {/* Exclamation Mark */}
    <rect x="14.5" y="11" width="3" height="8" rx="1" fill="#000000" />
    <circle cx="16" cy="22.5" r="1.6" fill="#000000" />
  </svg>
);

// Classic Windows Question Mark Icon (Blue sphere with white question mark)
export const RetroQuestionIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="retroQuestGrad" cx="35%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#4A90E2" />
        <stop offset="60%" stopColor="#0044AA" />
        <stop offset="100%" stopColor="#001F5C" />
      </radialGradient>
    </defs>
    {/* Drop shadow */}
    <circle cx="17" cy="17" r="13" fill="#000000" fillOpacity="0.2" />
    {/* Blue Circle */}
    <circle cx="16" cy="16" r="13" fill="url(#retroQuestGrad)" stroke="#001F5C" strokeWidth="1" />
    {/* Top-left specular highlight */}
    <ellipse cx="12" cy="10" rx="6" ry="3" fill="#FFFFFF" fillOpacity="0.35" transform="rotate(-25 12 10)" />
    {/* Bold white Question Mark */}
    <path d="M12.5 11.5 C12.5 9 14 7.5 16 7.5 C18 7.5 19.5 9 19.5 11 C19.5 13 18 14 16.5 15.5 V17" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    <circle cx="16.5" cy="21.5" r="1.8" fill="#FFFFFF" />
  </svg>
);

// Classic Windows Error / Stop Icon (Red circle with white cross)
export const RetroErrorIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="retroErrGrad" cx="35%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FF4D4D" />
        <stop offset="70%" stopColor="#CC0000" />
        <stop offset="100%" stopColor="#880000" />
      </radialGradient>
    </defs>
    <circle cx="17" cy="17" r="13" fill="#000000" fillOpacity="0.2" />
    <circle cx="16" cy="16" r="13" fill="url(#retroErrGrad)" stroke="#660000" strokeWidth="1" />
    <ellipse cx="12" cy="10" rx="6" ry="3" fill="#FFFFFF" fillOpacity="0.35" transform="rotate(-25 12 10)" />
    {/* White X */}
    <path d="M11 11L21 21M21 11L11 21" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

// Classic Windows Info Icon (Blue circle with white i)
export const RetroInfoIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="retroInfoGrad" cx="35%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#4A90E2" />
        <stop offset="60%" stopColor="#0044AA" />
        <stop offset="100%" stopColor="#001F5C" />
      </radialGradient>
    </defs>
    <circle cx="17" cy="17" r="13" fill="#000000" fillOpacity="0.2" />
    <circle cx="16" cy="16" r="13" fill="url(#retroInfoGrad)" stroke="#001F5C" strokeWidth="1" />
    <ellipse cx="12" cy="10" rx="6" ry="3" fill="#FFFFFF" fillOpacity="0.35" transform="rotate(-25 12 10)" />
    {/* White 'i' */}
    <circle cx="16" cy="10.5" r="1.8" fill="#FFFFFF" />
    <rect x="14.5" y="14" width="3" height="8" rx="1" fill="#FFFFFF" />
    <rect x="13" y="14" width="3" height="2" fill="#FFFFFF" />
    <rect x="13" y="20" width="6" height="2" fill="#FFFFFF" />
  </svg>
);

export const AddressBookIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="4" width="20" height="24" fill="#804000" stroke="#000000" strokeWidth="1" />
    <rect x="7" y="5" width="18" height="22" fill="#c08040" />
    <rect x="4" y="6" width="4" height="3" fill="#ffff00" stroke="#000" strokeWidth="0.7" />
    <rect x="4" y="12" width="4" height="3" fill="#00ff00" stroke="#000" strokeWidth="0.7" />
    <rect x="4" y="18" width="4" height="3" fill="#00ffff" stroke="#000" strokeWidth="0.7" />
    <rect x="10" y="7" width="13" height="18" fill="#ffffff" stroke="#808080" strokeWidth="0.8" />
    <circle cx="16.5" cy="12" r="2.5" fill="#000080" />
    <path d="M12.5 18.5C12.5 16.5 14.2 15.5 16.5 15.5C18.8 15.5 20.5 16.5 20.5 18.5" fill="#000080" />
    <rect x="12" y="20.5" width="9" height="1.5" fill="#808080" />
  </svg>
);

export const DriveIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 12L8 7H24L28 12V23H4V12Z" fill="#c0c0c0" stroke="#000000" strokeWidth="1" />
    <rect x="4" y="14" width="24" height="9" fill="#808080" stroke="#000000" strokeWidth="1" />
    <rect x="6" y="16" width="20" height="5" fill="#c0c0c0" />
    <rect x="8" y="18" width="10" height="1.5" fill="#000000" />
    <rect x="22" y="18" width="2.5" height="1.5" fill="#00ff00" />
  </svg>
);

export const SearchWinIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="13" cy="13" r="8" fill="#a6caf0" stroke="#000080" strokeWidth="2" />
    <circle cx="10.5" cy="10.5" r="2.5" fill="#ffffff" fillOpacity="0.7" />
    <path d="M19 19L27 27" stroke="#804000" strokeWidth="4" strokeLinecap="round" />
    <path d="M19 19L27 27" stroke="#c08040" strokeWidth="2" strokeLinecap="round" />
  </svg>
);



