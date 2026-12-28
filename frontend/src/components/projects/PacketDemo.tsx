import React, { useRef } from 'react';
import NetworkDiagram from '../network/NetworkDiagram';

export default function PacketDemo({ onOpen }: { onOpen: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => { onOpen(); dialog.current?.showModal(); }}
        className="min-h-[44px] rounded-lg px-3 text-sm font-semibold bg-accent/10 dark:bg-dark-primary text-accent dark:text-dark-accent hover:underline">
        Packet demo
      </button>
      <dialog ref={dialog} aria-labelledby="packet-title"
        className="m-auto w-[94vw] max-w-xl rounded-2xl bg-secondary dark:bg-dark-secondary text-text dark:text-dark-text p-4 backdrop:bg-black/70">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="packet-title" className="font-display text-xl font-bold">SocketCast · Packet recovery</h2>
          <button type="button" aria-label="Close packet demo" className="min-h-[44px] min-w-[44px] text-2xl rounded-lg hover:bg-accent/10"
            onClick={() => dialog.current?.close()}>×</button>
        </div>
        <NetworkDiagram />
      </dialog>
    </>
  );
}
