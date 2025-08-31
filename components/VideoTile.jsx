import { useEffect, useRef } from 'react';

export default function VideoTile({ stream, isMe=false, name='You', muted=false }) {
  const ref = useRef(null);
  useEffect(()=>{
    if(ref.current && stream){
      ref.current.srcObject = stream;
    }
  }, [stream]);
  return (
    <div className="relative rounded-2xl overflow-hidden bg-black">
      <video ref={ref} autoPlay playsInline muted={isMe || muted} className="w-full h-full object-cover" />
      <div className="absolute bottom-2 left-2 text-xs bg-black/60 px-2 py-1 rounded">{name}</div>
    </div>
  );
}
