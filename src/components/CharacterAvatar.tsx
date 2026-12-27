import React, { useEffect, useState } from 'react';
import { CHARACTERS, getCharacterDisplay } from '../data/characters';
import { useGameStore } from '../engine/store';
import { AVAILABLE_ASSET_SET } from '../generated/assetManifest';

interface Props {
  characterId: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  ring?: boolean;
}

export const CharacterAvatar: React.FC<Props> = ({ characterId, size = 'md', ring = false }) => {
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

  const dims =
    size === 'sm'
      ? 'w-8 h-8 text-xs'
      : size === 'xl'
      ? 'w-20 h-20 text-2xl'
      : size === 'lg'
      ? 'w-14 h-14 text-lg'
      : 'w-10 h-10 text-sm';

  return (
    <div
      className={`${dims} relative rounded-full overflow-hidden shrink-0 flex items-center justify-center font-semibold tracking-wide select-none`}
      style={{
        background: display.hidePortrait
          ? `radial-gradient(circle at 30% 25%, ${display.accentColor}38, #090e18 82%)`
          : `radial-gradient(circle at 30% 25%, ${display.accentColor}44, #0f172a 85%)`,
        border: `1.5px solid ${ring ? display.accentColor : `${display.accentColor}66`}`,
        boxShadow: ring ? `0 0 14px ${display.accentColor}55` : undefined,
      }}
    >
      {hasPortrait && !imgFailed && char ? (
        <img
          src={char.portraitFile}
          alt={display.name}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <>
          {display.hidePortrait && (
            <div className="absolute inset-0 crt-scanlines opacity-40 pointer-events-none" />
          )}
          <span
            style={{ color: '#f8fafc' }}
            className="relative z-10 font-serif-noir drop-shadow tracking-wider"
          >
            {display.initials}
          </span>
        </>
      )}
    </div>
  );
};

