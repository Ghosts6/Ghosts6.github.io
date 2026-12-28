import React, { useEffect, useState } from 'react';
import useWebGLScene from '../../hooks/useWebGLScene';

const loadNetwork = async () => (await import('./renderNetwork')).renderNetwork;

const packets = [
  ['Send', 'The sender transmits packets 1, 2 and 3 over UDP.'],
  ['Loss', 'Packet 2 goes missing. The receiver spots the gap when packet 3 arrives.'],
  ['NACK', 'The receiver sends a negative acknowledgment requesting packet 2.'],
  ['Retry', 'The sender resends only packet 2 if it can still arrive before playback.'],
];

export default function NetworkDiagram() {
  const steps = packets;
  const [step, setStep] = useState(0);
  const { canvas, live, renderer } = useWebGLScene(loadNetwork);
  const labels = ['Sender', 'Network', 'Receiver'];

  useEffect(() => { renderer.current?.select(step); }, [step, live, renderer]);

  const active = [0, 1, 0, 2][step];
  return (
    <section aria-label="Packet recovery"
      className="rounded-2xl overflow-hidden bg-slate-950 text-white shadow-lg border border-slate-700">
      <div className="flex justify-between px-4 pt-4 text-xs font-semibold tracking-widest uppercase text-sky-200">
        <span>Selective retransmission</span>
        <span>{step + 1} / {steps.length}</span>
      </div>
      <div className="relative bg-[radial-gradient(ellipse_at_center,#163971,transparent_70%)]">
        <canvas ref={canvas} aria-hidden="true" className={`block w-full h-24 md:h-40 ${live ? '' : 'invisible'}`} />
        {!live && (
          <svg aria-hidden="true" className="absolute inset-0 w-full h-full" viewBox="0 0 360 100" fill="none" strokeWidth="2.5">
            <path stroke="#60a5fa" strokeDasharray="5 5" d="M60 50H300" />
            {labels.map((label, index) => (
              <g key={label} transform={`translate(${60 + index * 120},50)`}
                stroke={index === active ? '#6ee7b7' : '#93c5fd'} fill="#132c59">
                <circle r="34" />
                {index === 1 ? (
                  <path d="M-18 -15h36v12h-36zM-18 3h36v12h-36zM9 -9h4M9 9h4" />
                ) : <path d="M-19 -14h38v24h-38zM0 10v7m-10 0h20" />}
              </g>
            ))}
          </svg>
        )}
      </div>
      <div className="grid grid-cols-3 text-center text-sm text-sky-200 mb-3">
        {labels.map((label, i) => <span key={label} className={i === active ? 'font-bold text-emerald-300' : ''}>{label}</span>)}
      </div>
      <div className="flex gap-1 px-3" role="group" aria-label="Explore steps">
        {steps.map(([label], i) => (
          <button key={label} type="button" onClick={() => setStep(i)} aria-pressed={i === step}
            className="grow basis-0 min-h-[44px] rounded-lg text-sm font-semibold text-slate-200 aria-pressed:bg-blue-700 aria-pressed:text-white hover:underline focus-visible:outline-white">
            {label}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="px-4 py-3 min-h-[4rem] text-center text-sm text-slate-200">{steps[step][1]}</p>
    </section>
  );
}
