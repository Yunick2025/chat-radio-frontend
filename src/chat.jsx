import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import "./style.css";

const socket = io("https://chat-radio-backend.onrender.com"); // changer localhost en ton URL Render/Heroku

export default function Chat() {
  const [pseudo, setPseudo] = useState("");
  const [pseudoSet, setPseudoSet] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [users, setUsers] = useState([]);
  const audioRef = useRef();
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    socket.on("message", (msg) => setMessages(prev => [...prev, msg]));
    socket.on("users", setUsers);

    return () => {
      socket.off("message");
      socket.off("users");
    };
  }, []);

  const sendMessage = () => {
    if (input.trim() && pseudoSet) {
      socket.emit("message", input);
      setInput("");
    }
  };

  const handlePseudo = () => {
    if (pseudo.trim()) {
      socket.emit("setPseudo", pseudo);
      setPseudoSet(true);
    }
  };

  return (
    <div className="page">
      {!pseudoSet ? (
        <div className="pseudo-bar">
          <input placeholder="Ton pseudo..." value={pseudo} onChange={e => setPseudo(e.target.value)} />
          <button onClick={handlePseudo}>Valider</button>
        </div>
      ) : (
        <div className="chat-container">
          <div className="top-bar">
            <h2>🎧 Radio Yunick FM</h2>
            <audio ref={audioRef} autoPlay controls>
              <source src="https://TON_URL_RADIO_STREAM" type="audio/mpeg" />
            </audio>
          </div>

          <div className="main-chat">
            <div className="users-list">
              <h3>Connectés :</h3>
              <ul>
                {users.map((u) => <li key={u}>{u}</li>)}
              </ul>
            </div>

            <div className="chat-area">
              <div className="messages">
                {messages.map((m, i) => (
                  <div key={i}>
                    <strong>{m.pseudo}</strong>: {m.text}
                  </div>
                ))}
              </div>

              <div className="input-zone">
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendMessage()}
                  placeholder="Écris un message..."
                />
                <button onClick={sendMessage}>Envoyer</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
