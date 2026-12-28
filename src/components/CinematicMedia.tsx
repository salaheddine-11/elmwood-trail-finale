import React, { useEffect, useState } from 'react';
import { AVAILABLE_ASSET_SET } from '../generated/assetManifest';

export type CinematicVideoKey =
  | 'main_menu_loop'
  | 'desk_hub_loop'
  | 'prologue_drive'
  | 'prologue_gates'
  | 'scene_boathouse'
  | 'scene_ada_flashback'
  | 'scene_harbor_pump'
  | 'harbor_breach'
  | 'epilogue_dawn'
  | 'ending_dark_truth'
  | 'dlc_apartment_loop'
  | 'dlc_rooftops_loop'
  | 'dlc_alley_loop'
  | 'dlc_reunion_loop';

export function resolveCinematicVideoSrc(videoKey?: CinematicVideoKey): string | null {
  if (!videoKey) return null;
  const mp4 = `./assets/videos/${videoKey}.mp4`;
  if (AVAILABLE_ASSET_SET.has(mp4)) return mp4;
  const webm = `./assets/videos/${videoKey}.webm`;
  if (AVAILABLE_ASSET_SET.has(webm)) return webm;
  return null;
}

export function hasCinematicVideo(videoKey?: CinematicVideoKey): boolean {
  return resolveCinematicVideoSrc(videoKey) !== null;
}

interface CinematicMediaProps {
  videoKey?: CinematicVideoKey;
  posterSrc: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  videoClassName?: string;
  loop?: boolean;
  muted?: boolean;
  onEnded?: () => void;
}

/**
 * Renders a high-res noir scene painting with zero black-frame flash and
 * seamlessly crossfades into a bundled Veo / MP4 / WebM cutscene loop whenever
 * a matching video exists in public/assets/videos/.
 */
export const CinematicMedia: React.FC<CinematicMediaProps> = ({
  videoKey,
  posterSrc,
  fallbackSrc,
  alt,
  className = 'w-full h-full relative overflow-hidden',
  imgClassName = 'w-full h-full object-cover',
  videoClassName = 'w-full h-full object-cover',
  loop = true,
  muted = true,
  onEnded,
}) => {
  const videoSrc = resolveCinematicVideoSrc(videoKey);
  const [imgSrc, setImgSrc] = useState(posterSrc);
  const [imgFailed, setImgFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    setImgSrc(posterSrc);
    setImgFailed(false);
  }, [posterSrc]);

  useEffect(() => {
    setVideoReady(false);
    setVideoFailed(false);
  }, [videoSrc]);

  return (
    <div className={className}>
      {!imgFailed && (
        <img
          src={imgSrc}
          alt={alt}
          className={`w-full h-full object-cover ${imgClassName}`}
          onError={() => {
            if (fallbackSrc && imgSrc !== fallbackSrc) {
              setImgSrc(fallbackSrc);
            } else {
              setImgFailed(true);
            }
          }}
        />
      )}

      {videoSrc && !videoFailed && (
        <video
          key={videoSrc}
          src={videoSrc}
          poster={imgSrc}
          autoPlay
          muted={muted}
          loop={loop}
          playsInline
          preload="auto"
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          onEnded={onEnded}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 pointer-events-none ${
            videoReady ? 'opacity-100' : 'opacity-0'
          } ${videoClassName}`}
        />
      )}
    </div>
  );
};
