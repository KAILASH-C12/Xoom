import Head from 'next/head';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import io from 'socket.io-client';
import Peer from 'simple-peer';
import VideoTile from '../../components/VideoTile';
import Controls from '../../components/Controls';
import ChatPanel from '../../components/ChatPanel';
import ParticipantsBar from '../../components/ParticipantsBar';


const peersMap = new Map();

export default function Room(){
  const router = useRouter();
  const { id } = router.query;
  const [name, setName] = useState('');
  const [ready, setReady] = useState(false);

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);

  const [socket, setSocket] = useState(null);
  const [myStream, setMyStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({}); // socketId -> {stream, name}

  const localVideoRef = useRef(null);

  useEffect(()=>{
    if(!id) return;
    fetch('/api/socket'); // ensure server is started
    const s = io({ path: '/api/socket_io' });
    setSocket(s);
    return () => s.disconnect();
  }, [id]);

  useEffect(()=>{
    if(!socket || !id || !ready) return;
    let currentStream;
    const start = async () => {
      currentStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      setMyStream(currentStream);
      if(localVideoRef.current) localVideoRef.current.srcObject = currentStream;

      socket.emit('join-room', { roomId: id, name });

      socket.on('room-users', (users) => {
        // Create initiator peers to existing users
        users.forEach(userId => createPeer(userId, true));
      });

      socket.on('user-joined', (userId, uname) => {
        createPeer(userId, false, uname);
      });

      socket.on('signal', ({ from, data }) => {
        const peer = peersMap.get(from);
        if(!peer) return;
        peer.signal(data);
      });

      socket.on('user-left', (userId) => {
        const peer = peersMap.get(userId);
        if(peer) peer.destroy();
        peersMap.delete(userId);
        setRemoteStreams((r)=>{
          const copy = {...r};
          delete copy[userId];
          return copy;
        });
      });
    };

    const createPeer = (userId, initiator=false, uname='Guest') => {
      const peer = new Peer({ initiator, trickle: true, stream: myStream });
      peer.on('signal', data => {
        socket.emit('signal', { to: userId, data });
      });
      peer.on('stream', stream => {
        setRemoteStreams(r=>({ ...r, [userId]: { stream, name: uname } }));
      });
      peer.on('close', ()=> peer.destroy());
      peer.on('error', ()=> peer.destroy());
      peersMap.set(userId, peer);
    };

    start();

    return () => {
      socket.off('room-users');
      socket.off('user-joined');
      socket.off('signal');
      socket.off('user-left');
      currentStream?.getTracks().forEach(t=>t.stop());
      peersMap.forEach(p=>p.destroy());
      peersMap.clear();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, id, ready]);

  const toggleMic = () => {
    const enabled = !micOn;
    setMicOn(enabled);
    myStream?.getAudioTracks().forEach(t=> t.enabled = enabled);
  };
  const toggleCam = () => {
    const enabled = !camOn;
    setCamOn(enabled);
    myStream?.getVideoTracks().forEach(t=> t.enabled = enabled);
  };
  const shareScreen = async () => {
    if(!sharing){
      try{
        const screen = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = screen.getVideoTracks()[0];
        // Replace track in all peers
        peersMap.forEach(p=> {
          const sender = p._pc.getSenders().find(s=> s.track && s.track.kind === 'video');
          if(sender) sender.replaceTrack(screenTrack);
        });
        screenTrack.onended = () => stopShare();
        setSharing(true);
      }catch(e){/* cancelled */}
    } else {
      stopShare();
    }
  };
  const stopShare = () => {
    const camTrack = myStream?.getVideoTracks()[0];
    if(!camTrack) return;
    peersMap.forEach(p=> {
      const sender = p._pc.getSenders().find(s=> s.track && s.track.kind === 'video');
      if(sender) sender.replaceTrack(camTrack);
    });
    setSharing(false);
  };

  const leave = () => router.push('/');

  const participants = useMemo(()=> Object.keys(remoteStreams).length + 1, [remoteStreams]);

  if(!ready){
    return (
      <main className="min-h-screen grid place-items-center p-6">
        <div className="card max-w-md w-full p-6">
          <h2 className="text-xl font-semibold mb-2">Enter your name</h2>
          <input className="input w-full mb-4" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" />
          <button className="btn btn-primary w-full" onClick={()=>setReady(true)} disabled={!name.trim()}>Continue</button>
        </div>
      </main>
    )
  }

  return (
    <>
      <Head><title>Room • {id}</title></Head>
      <main className="min-h-screen p-4 sm:p-6 flex flex-col gap-4">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 grid place-content-center font-bold">Z</div>
            <div className="font-semibold">Room {id.slice(0,8)}</div>
            <ParticipantsBar count={participants} />
          </div>
          <Controls onToggleMic={toggleMic} onToggleCam={toggleCam} onShare={shareScreen} onLeave={leave} micOn={micOn} camOn={camOn} sharing={sharing} />
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="relative rounded-2xl overflow-hidden bg-black">
              <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <div className="absolute bottom-2 left-2 text-xs bg-black/60 px-2 py-1 rounded">{name} (You)</div>
            </div>
            {Object.entries(remoteStreams).map(([id, {stream, name}]) => (
              <VideoTile key={id} stream={stream} name={name} />
            ))}
          </div>
          <ChatPanel socket={socket} roomId={id} name={name} />
        </section>
      </main>
    </>
  );
}
