import { useEffect, useRef, useState } from 'react';

export default function ChatPanel({ socket, roomId, name }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const endRef = useRef(null);

  useEffect(()=>{
    if(!socket) return;
    const onChat = (payload) => setMessages(m=>[...m, payload]);
    socket.on('chat', onChat);
    return ()=>socket.off('chat', onChat);
  }, [socket]);

  useEffect(()=>{
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = () => {
    if(!text.trim()) return;
    const payload = { from: 'me', name, message: text, ts: Date.now() };
    setMessages(m=>[...m, payload]);
    socket.emit('chat', { roomId, message: text });
    setText('');
  };

  return (
    <div className="card w-full sm:w-80 p-4 flex flex-col gap-3">
      <div className="font-semibold">Chat</div>
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {messages.map((m, i)=> (
          <div key={i} className={`text-sm ${m.from==='me' ? 'text-indigo-300' : 'text-slate-200'}`}>
            <span className="font-medium">{m.name || m.from}</span>: {m.message}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="flex gap-2">
        <input className="input flex-1" placeholder="Message..." value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} />
        <button className="btn btn-primary" onClick={send}>Send</button>
      </div>
    </div>
  );
}
