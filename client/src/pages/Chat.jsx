import { useEffect, useState } from "react";
import socket from "../socket";
import "../styles/chat.css";

const username =
  JSON.parse(localStorage.getItem("user"))?.name ||
  "User" + Math.floor(Math.random() * 1000);

function Chat() {
  const [users, setUsers] = useState({});
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    socket.emit("registerUser", username);

    socket.on("onlineUsers", setUsers);

    socket.on("receivePrivate", (data) => {
      setMessages((prev) => [...prev, data]);
      socket.emit("messageSeen", { to: data.from });
    });

    socket.on("sentStatus", () => setSeen(false));

    socket.on("seenUpdate", () => setSeen(true));

    return () => socket.off();
  }, []);

  const sendMessage = () => {
    if (!text || !currentChat) return;

    socket.emit("privateMessage", {
      to: currentChat,
      message: text,
    });

    setMessages((prev) => [
      ...prev,
      { user: username, message: text, me: true },
    ]);

    setText("");
  };

  return (
    <div className="chat">
      <div className="sidebar">
        <h3>Online Users</h3>
        {Object.entries(users).map(([id, name]) => (
          <div
            key={id}
            className="user"
            onClick={() => {
              setCurrentChat(id);
              setMessages([]);
            }}
          >
            🟢 {name}
          </div>
        ))}
      </div>

      <div className="chat-box">
        <div className="messages">
          {messages.map((m, i) => (
            <div key={i} className={m.me ? "me" : "other"}>
              <b>{m.user}</b>: {m.message}
              {m.me && (
                <span className="seen">
                  {seen ? " ✔✔" : " ✔"}
                </span>
              )}
            </div>
          ))}
        </div>

        {currentChat && (
          <div className="input-box">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type message..."
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button onClick={sendMessage}>Send</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Chat;
