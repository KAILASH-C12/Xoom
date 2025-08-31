import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import Head from 'next/head';
import Link from 'next/link';

export default function Home() {
  const [roomId, setRoomId] = useState('');
  const newRoom = () => setRoomId(uuid());
  return (
    <>
      <Head><title>Zoom-like App • Next.js</title></Head>
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="card max-w-2xl w-full p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 grid place-content-center font-bold">Z</div>
            <h1 className="text-2xl font-semibold">Next.js Zoom-like Meetings</h1>
          </div>

          <p className="text-slate-300 mb-6">Create a meeting or paste an invite code to join. Works peer‑to‑peer using WebRTC + Socket.IO signaling.</p>

          <div className="grid sm:grid-cols-3 gap-3">
            <button className="btn btn-primary sm:col-span-1" onClick={newRoom}>New Meeting</button>
            <input className="input sm:col-span-2" placeholder="Enter Room ID" value={roomId} onChange={e=>setRoomId(e.target.value)} />
          </div>

          <div className="mt-6 flex gap-3">
            <Link className={`btn btn-ghost ${!roomId ? 'pointer-events-none opacity-50' : ''}`} href={roomId ? `/room/${roomId}` : '#'}>Start</Link>
            <button className="btn btn-ghost" onClick={()=>navigator.clipboard.writeText(roomId)}>Copy ID</button>
          </div>

          <div className="mt-6 text-sm text-slate-400">
            <span className="chip">Features</span> Grid video, mute/cam toggle, screen share, chat, hand raise.
          </div>
        </div>
      </main>
    </>
  );
}
