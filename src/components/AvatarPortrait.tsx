import { useState } from 'react';
import { Bot, Compass, Rocket } from 'lucide-react';
import { AVATAR_OPTIONS } from '../data/gameData';
import type { AvatarId } from '../types/game';

interface AvatarPortraitProps {
  avatarId: AvatarId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarPortraitProps['size']>, string> = {
  sm: 'w-9 h-9',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-20 h-20',
};

/**
 * مكون صورة شخصية المغامر مع بديل SVG أنيق لضمان عدم ظهور أي صورة مكسورة
 */
export function AvatarPortrait({
  avatarId,
  size = 'md',
  className = '',
}: AvatarPortraitProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const avatar =
    AVATAR_OPTIONS.find((item) => item.id === avatarId) ?? AVATAR_OPTIONS[0];

  const FallbackIcon =
    avatarId === 'robot' ? Bot : avatarId === 'astronaut' ? Rocket : Compass;

  return (
    <div
      className={`relative overflow-hidden rounded-full border-2 border-[#E4DFD3] bg-[#F3EFE4] shrink-0 flex items-center justify-center ${SIZE_CLASSES[size]} ${className}`}
    >
      {!imgFailed ? (
        <img
          src={avatar.image}
          alt={avatar.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center text-white"
          style={{ backgroundColor: avatar.accentColor }}
          aria-label={avatar.name}
        >
          <FallbackIcon className="w-1/2 h-1/2" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
