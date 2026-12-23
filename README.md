# ChatSphere 💬

### Real-Time MERN Chat Application

ChatSphere is a modern, full-stack real-time messaging application built using the MERN stack. It allows users to connect, communicate instantly, share files, and make audio and video calls through a clean and responsive interface.

## ✨ Features

### 🔐 Authentication & User Management

- User registration and login.
- JWT-based authentication.
- Secure password hashing.
- User profile creation and updating.
- Profile picture support.

### 💬 Real-Time Messaging

- One-to-one real-time messaging.
- Instant message delivery using Socket.IO.
- Message delivery and read receipts.
- Online and offline user status.
- Last seen information.
- Real-time typing indicators.
- Reply to messages.
- Edit and delete messages.

### 📎 File Sharing

- Share images and videos.
- Upload and share audio files.
- Document and file attachments.
- File size and upload validation.

### 📞 Audio & Video Calling

- Real-time audio calling.
- Real-time video calling.
- WebRTC-based communication.
- Mute and camera controls.
- Incoming call notifications.

### 🎨 User Interface

- Modern and responsive design.
- Sage green and lavender color theme.
- Interactive conversation sidebar.
- User discovery.
- Clean and intuitive chat interface.

## 🛠️ Tech Stack

| Technology    | Purpose               |
| ------------- | --------------------- |
| React.js      | Frontend              |
| Tailwind CSS  | Styling               |
| Node.js       | Backend runtime       |
| Express.js    | Backend framework     |
| MongoDB Atlas | Database              |
| Mongoose      | Database modelling    |
| Socket.IO     | Real-time messaging   |
| WebRTC        | Audio and video calls |
| JWT           | Authentication        |
| Cloudinary    | Media storage         |
| Vite          | Frontend development  |

## 📁 Project Structure

```text
ChatSphere/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── service/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── sockets/
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone
