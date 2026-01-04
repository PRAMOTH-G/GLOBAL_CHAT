import React, { useEffect, useState } from "react";
import io from "socket.io-client";
import axios from "axios";

const socket = io("http://localhost:5000");

const Chat = ({ user }) => {
  const [room, setRoom] = useState("global"); // default room
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  // Join room when changed
  useEffect(() => {
    socket.emit("joinRoom", room);

    // Fetch old messages for the room
    const fetchMessages = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/messages/${room}`);
        setMessages(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchMessages();
  }, [room]);

  // Listen to incoming messages
  useEffect(() => {
    socket.on("receiveMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => socket.off("receiveMessage");
  }, []);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!text) return;

    const msg = { sender: user.name, text, room };
    socket.emit("sendMessage", msg);
    setMessages((prev) => [...prev, msg]);
    setText("");
  };

  return (
    <div className="chat-container">
      <h1>Room: {room}</h1>

      {/* Room Selector */}
      <select value={room} onChange={(e) => setRoom(e.target.value)}>
        <option value="global">Global</option>
        <option value="gaming">Gaming</option>
        <option value="coding">Coding</option>
        <option value="movies">Movies</option>
      </select>

      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={m.sender === user.name ? "own" : "other"}>
            <b>{m.sender}:</b> {m.text}
          </div>
        ))}
      </div>

      <form className="chat-form" onSubmit={sendMessage}>
        <input
          type="text"
          placeholder="Type message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default Chat;
