export default function Controls({ onToggleMic, onToggleCam, onShare, onLeave, micOn, camOn, sharing }) {
  const Btn = ({ onClick, children }) => <button onClick={onClick} className="btn btn-ghost">{children}</button>;
  return (
    <div className="flex items-center gap-2">
      <Btn onClick={onToggleMic}>{micOn ? 'Mute' : 'Unmute'}</Btn>
      <Btn onClick={onToggleCam}>{camOn ? 'Stop Cam' : 'Start Cam'}</Btn>
      <Btn onClick={onShare}>{sharing ? 'Stop Share' : 'Share Screen'}</Btn>
      <button onClick={onLeave} className="btn btn-primary">Leave</button>
    </div>
  );
}
