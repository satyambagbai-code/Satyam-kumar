import { useState } from 'react';
import type { StudioSilhouette, Vehicle } from '../types/showroom';

interface VehicleVisualProps {
  vehicle: Vehicle;
  photoIndex?: number;
  selectedColorHex?: string;
  className?: string;
}

function StudioSilhouetteSvg({
  silhouette,
  accentHex,
  brand,
  modelName,
}: {
  silhouette: StudioSilhouette;
  accentHex: string;
  brand: string;
  modelName: string;
}) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#1E1C18] to-[#131210] p-6 select-none">
      <svg
        viewBox="0 0 360 220"
        className="h-full max-h-48 w-full"
        role="img"
        aria-label={`${brand} ${modelName} studio illustration`}
      >
        {/* Floor shadow */}
        <ellipse cx="180" cy="188" rx="124" ry="11" fill="#000000" opacity="0.45" />

        {silhouette === 'scooter' ? (
          <g>
            {/* Rear wheel */}
            <circle cx="95" cy="154" r="28" fill="#18181B" />
            <circle cx="95" cy="154" r="16" fill="#D4D4D8" />
            <circle cx="95" cy="154" r="6" fill="#52525B" />
            {/* Front wheel */}
            <circle cx="268" cy="154" r="28" fill="#18181B" />
            <circle cx="268" cy="154" r="16" fill="#D4D4D8" />
            <circle cx="268" cy="154" r="6" fill="#52525B" />
            {/* Body deck & panels */}
            <path
              d="M78 138 C76 110, 108 98, 150 102 L168 142 L222 142 L246 82 L262 82 L248 142 L232 152 L118 152 Z"
              fill={accentHex}
              stroke="#18181B"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Front apron & fork */}
            <path
              d="M236 62 L264 68 L272 154 L256 154 L244 98 Z"
              fill={accentHex}
              stroke="#18181B"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Dual-tone seat */}
            <path
              d="M90 100 C112 88, 152 88, 168 102 L152 106 L88 106 Z"
              fill="#27272A"
              stroke="#18181B"
              strokeWidth="2"
            />
            {/* Handlebar & headlamp */}
            <path d="M236 62 L226 48 L252 46 L262 64 Z" fill="#27272A" />
            <circle cx="258" cy="56" r="6" fill="#FEF08A" />
            {/* Exhaust */}
            <rect x="68" y="142" width="44" height="10" rx="5" fill="#52525B" />
          </g>
        ) : silhouette === 'sport' ? (
          <g>
            {/* Rear wheel */}
            <circle cx="88" cy="152" r="32" fill="#18181B" />
            <circle cx="88" cy="152" r="20" fill="#27272A" stroke="#71717A" strokeWidth="2" />
            <circle cx="88" cy="152" r="7" fill="#D4D4D8" />
            {/* Front wheel */}
            <circle cx="272" cy="152" r="32" fill="#18181B" />
            <circle cx="272" cy="152" r="20" fill="#27272A" stroke="#71717A" strokeWidth="2" />
            <circle cx="272" cy="152" r="7" fill="#D4D4D8" />
            {/* Engine & swingarm */}
            <path d="M88 152 L156 146 L176 114 L208 114 L202 152 L156 152" fill="#27272A" stroke="#3F3F46" strokeWidth="3" />
            {/* Front forks */}
            <line x1="234" y1="68" x2="272" y2="152" stroke="#52525B" strokeWidth="6" strokeLinecap="round" />
            {/* Sculpted tank & shrouds */}
            <path
              d="M156 102 C170 76, 212 72, 236 92 L220 120 L166 118 Z"
              fill={accentHex}
              stroke="#18181B"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Tail cowl */}
            <path
              d="M74 96 L128 104 L148 112 L94 114 Z"
              fill={accentHex}
              stroke="#18181B"
              strokeWidth="2"
            />
            {/* Split seat */}
            <path d="M88 94 L126 100 L158 102 L154 110 L118 108 Z" fill="#18181B" />
            {/* Streetfighter headlamp */}
            <path d="M236 74 L260 80 L254 98 L236 94 Z" fill="#18181B" />
            <polygon points="256,82 264,86 254,94" fill="#E0F2FE" />
            {/* Exhaust */}
            <path d="M174 150 L80 144 L76 136 L168 140 Z" fill="#3F3F46" />
          </g>
        ) : (
          <g>
            {/* Commuter rear & front wheels */}
            <circle cx="88" cy="152" r="30" fill="#18181B" />
            <circle cx="88" cy="152" r="19" fill="#E4E4E7" />
            <circle cx="88" cy="152" r="7" fill="#52525B" />
            <circle cx="272" cy="152" r="30" fill="#18181B" />
            <circle cx="272" cy="152" r="19" fill="#E4E4E7" />
            <circle cx="272" cy="152" r="7" fill="#52525B" />
            {/* Frame & engine */}
            <rect x="148" y="114" width="54" height="36" rx="6" fill="#27272A" />
            <line x1="88" y1="152" x2="152" y2="144" stroke="#52525B" strokeWidth="5" />
            <line x1="234" y1="68" x2="272" y2="152" stroke="#71717A" strokeWidth="5" strokeLinecap="round" />
            {/* Classic tank */}
            <path
              d="M158 88 C176 74, 214 76, 226 94 L214 112 L158 112 Z"
              fill={accentHex}
              stroke="#18181B"
              strokeWidth="2.5"
            />
            {/* Flat comfortable seat */}
            <path d="M78 96 L158 96 L158 110 L76 108 Z" fill="#18181B" />
            {/* Side panel */}
            <path d="M116 112 L154 112 L148 134 L112 130 Z" fill={accentHex} stroke="#18181B" strokeWidth="2" />
            {/* Headlamp */}
            <circle cx="242" cy="80" r="10" fill="#18181B" />
            <circle cx="248" cy="80" r="5" fill="#FEF9C3" />
            {/* Chrome exhaust */}
            <path d="M168 152 L68 148 L68 140 L168 144 Z" fill="#A1A1AA" stroke="#52525B" strokeWidth="1.5" />
          </g>
        )}
      </svg>
      <div className="mt-2 flex items-center gap-2 text-xs font-medium text-[#C8B9A2]">
        <span
          className="inline-block h-2.5 w-2.5 rounded-full border border-[#6B5F4F]"
          style={{ backgroundColor: accentHex }}
          aria-hidden="true"
        />
        <span>{brand} {modelName}</span>
        <span aria-hidden="true">·</span>
        <span>Studio Profile</span>
      </div>
    </div>
  );
}

export function VehicleVisual({
  vehicle,
  photoIndex = 0,
  selectedColorHex,
  className = '',
}: VehicleVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const photoUrl = vehicle.photos[photoIndex] || vehicle.photos[0];
  const colorHex = selectedColorHex || vehicle.colors[0]?.hex || '#DFCEB4';

  if (photoUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#1D1B18] ${className}`}>
        <img
          src={photoUrl}
          alt={`${vehicle.brand} ${vehicle.name} ${vehicle.category}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#1D1B18] ${className}`}>
      <StudioSilhouetteSvg
        silhouette={vehicle.silhouette}
        accentHex={colorHex}
        brand={vehicle.brand}
        modelName={vehicle.name}
      />
    </div>
  );
}
