export default function ParticipantsBar({ count }){
  return (
    <div className="chip">{count} participant{count===1?'':'s'}</div>
  );
}
