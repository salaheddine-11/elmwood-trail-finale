import React, { useState } from 'react';
import { CHARACTERS } from '../data/characters';
import { AVAILABLE_ASSET_SET } from '../generated/assetManifest';

interface Props {
  characterId: string;
  size?: 'sm' | 'md' | 'lg';
  ring?: boolean;
}

export const CharacterAvatar: React.FC<Props> = ({ characterId, size = 'md', ring = false }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const char = CHARACTERS[characterId] ?? {
    id: characterId,
    name: characterId,
    accentColor: '#64748b',
    initials: characterId.slice(0, 2).toUpperCase(),
    portraitFile: '',
  };

  const hasPortrait = Boolean(char.portraitFile && AVAILABLE_ASSET_SET.has(char.portraitFile));
  const dims =
    size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-14 h-14 text-lg' : 'w-10 h-10 text-sm';

  return (
    <div
      className={`${dims} relative rounded-full overflow-hidden shrink-0 flex items-center justify-center font-semibold tracking-wide select-none`}
      style={{
        background: `radial-gradient(circle at 30% 25%, ${char.accentColor}44, #0f172a 85%)`,
        border: `1.5px solid ${ring ? char.accentColor : `${char.accentColor}66`}`,
        boxShadow: ring ? `0 0 12px ${char.accentColor}55` : undefined,
      }}
    >
      {hasPortrait && !imgFailed ? (
        <img
          src={char.portraitFile}
          alt={char.name}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span style={{ color: '#f8fafc' }} className="font-serif-noir drop-shadow">
          {char.initials}
        </span>
      )}
    </div>
  );
};
