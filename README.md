# Next.js Zoom-like Meetings (Improved UI/UX)

A modern, minimal Zoom‑like app built with **Next.js 14**, **Tailwind CSS**, **Socket.IO** and **simple-peer (WebRTC)**.

## Features
- Create/join rooms via URL
- Peer‑to‑peer video calls (mesh) with multiple participants
- Mute/unmute mic, toggle camera
- Screen sharing
- In‑room chat
- Clean, responsive UI (Tailwind)

> Signaling uses Socket.IO. Media is peer‑to‑peer via WebRTC.

---

## Getting Started (Local)

```bash
npm install
npm run dev
# open http://localhost:3000
```

Open the site in two browser windows and join the same room ID to test.

> If your browser asks for mic/camera permission, click Allow.

---

## How it works

- `pages/api/socket.js` spins up a Socket.IO server **inside Next.js** (dev or Node runtime).
- `simple-peer` creates WebRTC peer connections between participants.
- When you join a room, the server tells you who is already there; you create initiator peers to them and exchange SDP/ICE over Socket.IO.
- For deployment where serverless WebSockets are tricky, a full **custom server** is included at `server/index.js`.

---

## Deploy Options

### 1) Vercel (quick path)

Vercel now supports WebSockets. This app uses an API route at `/api/socket` with Socket.IO path `/api/socket_io`.

1. Push this repo to GitHub.
2. Import it in Vercel.
3. In **Project Settings → Functions**, ensure runtime is Node.js (not Edge) for the API route.
4. Deploy.

If you face issues with WebSockets on your region/plan, use option #2.

### 2) Render/Railway/Fly (recommended for always‑on Socket.IO)

Use the included custom server:

```bash
npm run build
npm run server
```

On platforms like **Render**:
- Create a “Web Service” from your repo
- Start command: `npm run server`
- Environment: Node 18+
- Expose port 3000

This runs Next.js + Socket.IO in one process at `/socket_io` (note the different path vs `/api/socket_io`). You may switch the client to this path by editing `pages/room/[id].js` if you prefer this mode.

---

## Environment & Troubleshooting

- Local requires HTTPS only for screen share on some browsers. In dev, Chrome allows screen share on `http://localhost`.
- If video is black: ensure camera is not in use by another app, and reload.
- For >4 people, a mesh can strain bandwidth. Consider integrating an SFU like **LiveKit** later.

---

## License
MIT
