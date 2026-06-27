

export default function CityBackground() {
  return (
    <div className="city-bg-container">
      {/* Sky and Clouds */}
      <div className="cloud c1" />
      <div className="cloud c2" />
      <div className="cloud c3" />
      
      {/* Skyline Parallax */}
      <div className="skyline-wrapper">
        <div className="skyline-block" />
        <div className="skyline-block" />
      </div>

      {/* Road */}
      <div className="road-layer">
        <div className="road-lines" />
      </div>

      {/* Auto Rickshaw */}
      <div className="auto-container">
        <div className="auto-shadow" />
        <div className="auto-body">
          <svg viewBox="0 0 200 140" width="100%" height="100%">
            {/* Auto Cabin/Roof */}
            <path d="M40,70 L40,30 Q40,10 70,10 L140,10 Q160,10 170,30 L180,70 Z" fill="#F59E0B" />
            <path d="M40,30 Q40,10 70,10 L140,10 Q160,10 170,30 Z" fill="#D97706" />
            
            {/* Back structure */}
            <rect x="20" y="60" width="30" height="40" fill="#1f2937" rx="5" />
            
            {/* Main Body Lower */}
            <path d="M20,70 L180,70 L190,100 L180,120 L30,120 L20,100 Z" fill="#F59E0B" />
            
            {/* Window Cutout */}
            <path d="M55,30 L130,30 L130,65 L50,65 Z" fill="#9ca3af" opacity="0.4" />
            
            {/* Front windshield */}
            <path d="M140,30 L165,30 L175,65 L140,65 Z" fill="#9ca3af" opacity="0.4" />
            
            {/* Wheels */}
            <g transform="translate(60, 120)">
              <g className="auto-wheel">
                <circle cx="0" cy="0" r="15" fill="#374151" />
                <circle cx="0" cy="0" r="8" fill="#d1d5db" />
                <line x1="-15" y1="0" x2="15" y2="0" stroke="#9ca3af" strokeWidth="2" />
                <line x1="0" y1="-15" x2="0" y2="15" stroke="#9ca3af" strokeWidth="2" />
              </g>
            </g>
            <g transform="translate(150, 120)">
              <g className="auto-wheel">
                <circle cx="0" cy="0" r="15" fill="#374151" />
                <circle cx="0" cy="0" r="8" fill="#d1d5db" />
                <line x1="-15" y1="0" x2="15" y2="0" stroke="#9ca3af" strokeWidth="2" />
                <line x1="0" y1="-15" x2="0" y2="15" stroke="#9ca3af" strokeWidth="2" />
              </g>
            </g>
            
            {/* Headlight */}
            <circle cx="185" cy="85" r="6" fill="#fef08a" />
            <path d="M185,85 L220,70 L220,100 Z" fill="#fef08a" opacity="0.3" />
          </svg>
        </div>
      </div>
    </div>
  );
}
