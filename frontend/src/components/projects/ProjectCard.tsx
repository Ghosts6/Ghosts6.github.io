import React, { useEffect, useRef, useState } from 'react';

import PacketDemo from './PacketDemo';

const tagColor = (tag: string) => {
  if (['Django', 'Spring Boot', 'FastAPI', 'Bash', 'UDP', 'PostgreSQL'].includes(tag)) return 'bg-emerald-500';
  if (['Java', 'JavaScript', 'JSON', 'Firefox', 'Linux', 'Python'].includes(tag)) return 'bg-amber-500';
  if (['H.264', 'JavaFX', 'Celery', 'REST', 'XML', 'NASM'].includes(tag)) return 'bg-violet-500';
  return 'bg-blue-500';
};

interface ProjectCardProps {
  title: string;
  description: string;
  media: string;
  poster?: string;
  link?: string;
  liveLink?: string;
  fullDemo?: boolean;
  chromeLink?: string;
  firefoxLink?: string;
  tech?: string[];
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  title,
  description,
  media,
  poster,
  link,
  liveLink,
  fullDemo,
  chromeLink,
  firefoxLink,
  tech,
}) => {
  const isVideo = media.endsWith('.webm');
  const image = (poster || media).replace('static/img/', 'static/previews/').replace(/\.(png|jpg)$/, '.webp');
  const clip = media.replace('static/video/', 'static/previews/');
  const previewRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [playing, setPlaying] = useState(false);

  const playPreview = () => {
    const video = videoRef.current;
    if (!video) return;
    video.play().catch(() => {
      // A quick pointer exit can interrupt play before the first frame.
      if (video.error) setFailed(true);
    });
  };

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview || !isVideo) return;
    if (!window.IntersectionObserver) {
      setReady(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: '200px' });
    observer.observe(preview);
    return () => observer.disconnect();
  }, [isVideo]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [ready, failed]);

  const stores = [
    { browser: 'Chrome', icon: 'fa-chrome', href: chromeLink },
    { browser: 'Firefox', icon: 'fa-firefox-browser', href: firefoxLink },
  ];
  const isExternal = link?.startsWith('http') || link?.startsWith('mailto:');

  return (
    <article
      className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-secondary shadow-md dark:bg-dark-secondary"
      onPointerEnter={(event) => {
        if (event.currentTarget.querySelector('dialog[open]')) return;
        if (event.pointerType === 'mouse' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          playPreview();
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') videoRef.current?.pause();
      }}
    >
      <div ref={previewRef} className={`relative bg-primary dark:bg-dark-primary ${fullDemo ? 'aspect-[8/5]' : 'h-48'}`}>
        {!imageFailed ? (
          <img src={image} alt="" loading="lazy" onError={() => setImageFailed(true)}
            className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <p className="grid h-full place-items-center text-sm font-semibold">
            {isVideo && !failed ? 'Play video preview' : 'Image unavailable'}
          </p>
        )}
        {isVideo && ready && !failed && (
          <>
            <video
              ref={videoRef}
              loop
              muted
              playsInline
              preload="none"
              src={clip}
              aria-hidden="true"
              className="relative h-full w-full object-cover"
              onPause={() => setPlaying(false)}
              onPlay={(event) => {
                const current = event.currentTarget;
                if (current.paused) return;
                setPlaying(true);
                document.querySelectorAll<HTMLVideoElement>('video[data-project-preview]').forEach((video) => {
                  if (video !== current) video.pause();
                });
              }}
              data-project-preview
              onError={() => setFailed(true)}
            />
            <button
              type="button"
              aria-label={`${playing ? 'Pause' : 'Play'} ${title} preview`}
              onClick={() => videoRef.current?.paused ? playPreview() : videoRef.current?.pause()}
              className="group absolute inset-0 flex items-start justify-end p-3 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
            >
              <span className={`rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-white transition-opacity ${
                playing ? '[@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100' : ''
              }`}>
                {playing ? 'Ⅱ Pause' : '▶ Preview'}
              </span>
            </button>
          </>
        )}
        {failed && (
          <p role="status" className="absolute inset-x-0 bottom-0 bg-black/80 p-2 text-center text-sm text-white">
            Video unavailable
          </p>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h2 className="break-words font-display text-2xl font-bold text-accent dark:text-dark-accent">
          {title}
        </h2>
        <p className="mt-2 line-clamp-3 text-base">{description}</p>
        <ul aria-label="Technologies" className="mt-4 flex flex-wrap gap-1.5">
          {tech?.map(tag => (
            <li key={tag} className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-dark-primary px-2.5 py-1 text-xs font-semibold tracking-wide">
              <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${tagColor(tag)}`} />
              {tag}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
          {link && link !== '#' && (
            <a
              href={link}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              className="inline-flex min-h-[44px] items-center rounded font-semibold text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-dark-accent"
            >
              {chromeLink || firefoxLink || liveLink ? 'GitHub' : 'View project'}
              <span className="sr-only"> {title}</span>
              <span aria-hidden="true" className="ml-2">↗</span>
            </a>
          )}
          {(chromeLink || firefoxLink) && (
            <div className="flex grow gap-2">
              {stores.map(({ browser, icon, href }) => href && (
                <a key={browser} href={href} target="_blank" rel="noopener noreferrer"
                  aria-label={`Install ${title} for ${browser}`}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent/10 px-2 text-sm font-semibold text-accent hover:underline focus-visible:outline-offset-2 dark:bg-dark-primary dark:text-dark-accent">
                  <i aria-hidden="true" className={`fab ${icon} text-base`} />
                  {browser}
                </a>
              ))}
            </div>
          )}
          {liveLink && (
            <a href={liveLink} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-accent/10 px-3 text-sm font-semibold text-accent hover:underline dark:bg-dark-primary dark:text-dark-accent">
              Live site<span className="sr-only"> for {title}</span>
              <span aria-hidden="true" className="ml-2">↗</span>
            </a>
          )}
          {title === 'SocketCast' && <PacketDemo onOpen={() => videoRef.current?.pause()} />}
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
