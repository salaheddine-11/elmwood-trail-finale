import React, { useEffect, useState } from 'react';
import { CHARACTERS, getCharacterDisplay } from '../data/characters';
import { useGameStore } from '../engine/store';
import { AVAILABLE_ASSET_SET } from '../generated/assetManifest';

interface Props {
  characterId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  ring?: boolean;
  overrideInitials?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<Props['size']>, string> = {
  xs: 'w-7 h-7 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
  '2xl': 'w-24 h-24 text-2xl',
};

export const CharacterAvatar: React.FC<Props> = ({
  characterId,
  size = 'md',
  ring = false,
  overrideInitials,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const flags = useGameStore((s) => s.flags);

  useEffect(() => {
    setImgFailed(false);
  }, [characterId]);

  const display = getCharacterDisplay(characterId, flags);
  const char = CHARACTERS[characterId];

  const hasPortrait = Boolean(
    !display.hidePortrait &&
      char?.portraitFile &&
      AVAILABLE_ASSET_SET.has(char.portraitFile)
  );

  const dims = SIZE_CLASSES[size];
  const borderClass = ring ? 'border-[#B8935A]/60' : 'border-white/15';

  return (
    <div
      className={`${dims} relative rounded-full overflow-hidden shrink-0 flex items-center justify-center font-medium tracking-wide select-none bg-[#1B1D22] border ${borderClass} ${className}`}
    >
      {hasPortrait && !imgFailed && char ? (
        <img
          src={char.portraitFile}
          alt={display.name}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <span className="text-[#EAE4D9]/85 font-serif-noir tracking-wider">
          {overrideInitials ?? display.initials}
        </span>
      )}
    </div>
  );
};
