import React from 'react';
import useWebGLScene from '../../hooks/useWebGLScene';

const loadWorkstation = async () => (await import('./renderWorkstation')).renderWorkstation;

export default function Workstation() {
  const { canvas, live } = useWebGLScene(loadWorkstation);
  return (
    <div role="img" aria-label="Retro computer showing a Kali Linux terminal logged in as ghost"
      className="relative mx-auto w-full max-w-xs md:max-w-none aspect-[3/2]">
      <div className="absolute bottom-[8%] left-[18%] w-[64%] h-[13%] rounded-full bg-slate-950/30 blur-lg" />
      <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 w-full h-full ${live ? '' : 'invisible'}`} />
      {!live && <img alt="" className="absolute inset-0 w-full" src="static/img/kali-workstation.webp" />}
    </div>
  );
}
