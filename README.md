# ChatSphere 💬

A real-time, full-stack messaging application built using the MERN stack. ChatSphere allows users to connect, communicate, and manage conversations through a modern messaging interface with real-time updates.

**Live Demo:** https://chatsphare-teal.vercel.app/

**Frontend:** Vercel  
**Backend:** Render

---

## ✨ Features

### 🔐 Authentication & User Profiles

- User registration and login.
- JWT-based authentication.
- Profile creation and profile picture support.
- Protected routes and session handling.

### 👥 User Connections

- Discover and search for users.
- Send and manage connection requests.
- Connect with other users.
- Private messaging between connected users.

### 💬 Real-Time Messaging

- Instant one-to-one messaging using Socket.IO.
- Online and offline presence indicators.
- Real-time typing indicators.
- Message sent, delivered, and seen receipts.
- Reply to messages.
- Edit and delete messages.
- React to messages.
- Forward messages.

### 📎 Media & File Sharing

- Share supported media and documents.
- Cloudinary-powered file uploads.
- Upload validation and file-size restrictions.

### 📞 Audio & Video Calling

- Real-time audio and video calling.
- WebRTC-based communication.
- Socket.IO signaling.
- Incoming and outgoing call handling.

### 🎨 Modern UI

- Responsive messaging interface.
- Smooth animations and transitions.
- Clean conversation and connection layouts.

---

## 🛠️ Tech Stack

| Category                | Technologies        |
| ----------------------- | ------------------- |
| Frontend                | React.js, Vite      |
| Styling                 | Tailwind CSS        |
| Backend                 | Node.js, Express.js |
| Database                | MongoDB, Mongoose   |
| Real-Time Communication | Socket.IO           |
| Authentication          | JWT                 |
| Media Storage           | Cloudinary          |
| Audio/Video             | WebRTC              |
| Deployment              | Vercel, Render      |
| Version Control         | Git, GitHub         |

---

## 🏗️ Project Architecture

```text
ChatSphere/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── service/
│       ├── context/
│       └── assets/
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── sockets/
│   └── server.js
│
└── README.md
```

_The directory overview is illustrative; keep it aligned with the actual folders in your repository._

---

## ⚙️ Getting Started

Follow these steps to run ChatSphere locally.

### 1. Clone the Repository

```bash
git clone https://github.com/debmalyaparya88/chatsphare.git
cd chatsphare
```

### 2. Install Dependencies

Install frontend dependencies:

```bash
cd client
npm install
```

Install backend dependencies:

```bash
cd ../server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the server directory.

Add the environment variables used by your backend:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

FRONTEND_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Create the frontend `.env` file if your client uses environment-based API configuration:

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

Make sure the variable names match those referenced in your actual source code.

### 4. Run the Backend

```bash
cd server
npm run dev
```

### 5. Run the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open the local frontend URL shown by Vite, usually:

```text
http://localhost:5173
```

_Use the actual scripts defined in your server and client `package.json` files._

---

## 🌐 Deployment

ChatSphere is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **Media Storage:** Cloudinary

**Try ChatSphere:** https://chatsphare-teal.vercel.app/

---

## 🔒 Security

- Password hashing.
- JWT-based authentication.
- Protected API routes.
- Environment variables for sensitive credentials.
- Upload validation and file-size restrictions.
- Connection-based access to private conversations.

Never commit `.env` files, API keys, database credentials, or other secrets.

---

## 🚀 Future Improvements

- Group conversations.
- Improved notification system.
- Enhanced message search.
- Additional privacy and account settings.
- Further performance and UI improvements.

---

## 👨‍💻 Developer

**Debmalya Parya**

B.Tech in Computer Science & Engineering  
University of Engineering & Management, Kolkata

- **GitHub:** https://github.com/debmalyaparya88
- **LinkedIn:** https://linkedin.com/in/debmalya-parya-703680319/

---

⭐ If you find this project interesting, consider giving the repository a star!
