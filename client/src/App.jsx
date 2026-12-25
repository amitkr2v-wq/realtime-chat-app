import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
const URL = import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

export default function App() {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("general");
  const [joined, setJoined] = useState(false);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const [online, setOnline] = useState([]);
  const [typing, setTyping] = useState("");
  const socketRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    if (!joined) return;
    const socket = io(URL);
    socketRef.current = socket;
    socket.emit("join-room", { username, room });
    socket.on("chat-history", setMessages);
    socket.on("chat-message", msg => setMessages(old => [...old, msg]));
    socket.on("presence", setOnline);
    socket.on("typing", data => {
      setTyping(data.isTyping ? `${data.username} is typing…` : "");
    });
    socket.on("system-message", msg => setMessages(old => [...old, { _id: crypto.randomUUID(), system: true, text: msg }]));
    return () => socket.disconnect();
  }, [joined]);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [messages]);

  function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    socketRef.current?.emit("chat-message", text.trim());
    setText("");
    socketRef.current?.emit("typing", false);
  }
  function updateText(value) {
    setText(value);
    socketRef.current?.emit("typing", Boolean(value.trim()));
  }

  if (!joined) return <main className="join-card">
    <h1>💬 Campus Chat</h1><p>Join a room and start chatting.</p>
    <form onSubmit={e => { e.preventDefault(); if (username.trim()) setJoined(true); }}>
      <label>Your display name</label><input value={username} onChange={e => setUsername(e.target.value)} maxLength="30" required />
      <label>Room</label><input value={room} onChange={e => setRoom(e.target.value)} maxLength="40" required />
      <button>Join chat</button>
    </form>
  </main>;

  return <main className="chat-shell">
    <header><div><h1>Campus Chat</h1><span>Room: {room}</span></div><button className="secondary" onClick={() => setJoined(false)}>Leave</button></header>
    <aside>Online ({online.length}): {online.join(", ") || "Connecting…"}</aside>
    <section className="messages">{messages.map((m, i) => <article key={m._id || i} className={m.system ? "system" : ""}>
      {!m.system && <strong>{m.username}</strong>}<p>{m.text}</p><small>{m.createdAt ? new Date(m.createdAt).toLocaleTimeString() : ""}</small>
    </article>)}<div ref={endRef}/></section>
    <div className="typing">{typing}</div>
    <form className="composer" onSubmit={send}><input value={text} onChange={e => updateText(e.target.value)} placeholder="Write a message…" maxLength="1000"/><button>Send</button></form>
  </main>;
}
