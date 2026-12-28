'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { INDUSTRIES } from '@/content/industries';

// At selection time, keep a compact copy beside the active row if the
// main preview is out of sight. Scrolling alone never rearranges the list.
export function useIndustrySelection(initial: number, breakpoint: string) {
  const photo = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(initial);
  const [previewFrom, setPreviewFrom] = useState<number | null>(null);

  function selectIndustry(index: number) {
    const bounds = photo.current?.getBoundingClientRect();
    const inline = window.matchMedia(breakpoint).matches && bounds &&
      (bounds.bottom < 96 || bounds.top > window.innerHeight - 96);
    setPreviewFrom(previous => inline ? (index === selected ? previous ?? index : selected) : null);
    setSelected(index);
  }

  const preview = previewFrom !== null && (
    <div className="industry-preview">
      <IndustryPhoto activeIndex={selected} initialIndex={previewFrom} />
    </div>
  );
  return { photo, selected, selectIndustry, preview };
}

export interface IndustryPhotoProps {
  activeIndex: number;
  initialIndex?: number;
  className?: string;
}

export default function IndustryPhoto({
  activeIndex,
  initialIndex = 2,
  className,
}: IndustryPhotoProps) {
  const [current, setCurrent] = useState(initialIndex);
  const [incoming, setIncoming] = useState<number | null>(null);
  const [failed, setFailed] = useState<number | null>(null);

  // Complete an in-flight fade before picking up the latest selection.
  const next = incoming ?? activeIndex;
  const layers =
    next === current || next === failed ? [current] : [current, next];

  return (
    <div
      className={['sector-image', className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      {layers.map(index => {
        const industry = INDUSTRIES[index];
        return (
          <Image
            key={industry.slug}
            alt=""
            src={industry.photo.src}
            fill
            unoptimized
            style={{ objectPosition: industry.photo.crop }}
            loading={current === index ? 'lazy' : 'eager'}
            className={
              current === index
                ? 'base'
                : incoming === index
                  ? 'revealing'
                  : 'pending'
            }
            onLoad={event => {
              if (index !== current && event.currentTarget.isConnected) {
                setIncoming(index);
              }
            }}
            onError={() => setFailed(index)}
            onAnimationEnd={() => {
              setCurrent(index);
              setIncoming(null);
            }}
          />
        );
      })}
    </div>
  );
}
