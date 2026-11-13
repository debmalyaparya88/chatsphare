
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import "./App.css";

const socket = io("http://localhost:5000", {
  autoConnect: false,
});

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [username, setUsername] = useState("");

  useEffect(() => {
    // Connect to Socket.IO
    socket.connect();

    // Fetch old messages from MongoDB
    fetch("http://localhost:5000/messages")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch messages");
        return res.json();
      })
      .then((data) => setMessages(data))
      .catch((error) => console.error(error));

    // Receive new messages
    socket.on("receive_message", (newMessage) => {
      setMessages((prev) => [...prev, newMessage]);
    });

    return () => {
      socket.off("receive_message");
      socket.disconnect();
    };
  }, []);

  function sendMessage(e) {
   function sendMessage(e) {
  e.preventDefault();

  if (!message.trim() || !username.trim()) return;

  socket.emit("send_message", {
    sender: username.trim(),
    text: message.trim(),
  });

  setMessage("");
}
  }

  return (
    <div className="chat-app">
      <div className="user-name">
  <input
    value={username}
    onChange={(e) => setUsername(e.target.value)}
    placeholder="Enter your name"
  />
</div>
      <header className="chat-header">
        <h2>ChatSphere</h2>
        <p>Real-time Chat</p>
      </header>

      <main className="messages">
        
{messages.map((msg, index) => (
  <div className="message" key={msg._id ?? index}>
    <strong>{msg.sender}</strong>
    <p>{msg.text}</p>
    {msg.createdAt && (
      <small>
        {new Date(msg.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </small>
    )}
  </div>
))}

      </main>

      <form className="message-form" onSubmit={sendMessage}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..."
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}

export default App;
