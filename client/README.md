# ChatSphere – Real-Time Chat Application

A modern, full-stack real-time chat application built using the MERN stack. ChatSphere allows users to connect, communicate, share files, and make audio/video calls through a clean and responsive interface.

## Features

### Authentication & User Management
- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- User profile creation and updating.
- Profile pictures and user information.

### Real-Time Messaging
- One-to-one real-time messaging.
- Instant message delivery using Socket.IO.
- Message delivery and read receipts.
- Online and offline user status.
- Last seen information.
- Typing indicators.
- Reply to messages.
- Edit and delete messages.

### File Sharing
- Upload and share images.
- Share videos and audio files.
- Share documents and other supported attachments.
- File size and upload validation.

### Audio & Video Calling
- Real-time audio calling.
- Real-time video calling.
- WebRTC-based peer-to-peer communication.
- Mute and camera controls.
- Incoming call notifications.

### User Interface
- Modern and responsive design.
- Sage green and lavender color theme.
- Conversation sidebar.
- User discovery and navigation.
- Interactive chat interface.

## Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Tailwind CSS | Styling |
| Node.js | Backend runtime |
| Express.js | Backend framework |
| MongoDB Atlas | Database |
| Mongoose | Database modelling |
| Socket.IO | Real-time communication |
| WebRTC | Audio and video calling |
| JWT | Authentication |
| Cloudinary | Media storage |
| Vite | Frontend development |

## Project Structure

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
│   └── .gitignore
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── sockets/
│   ├── package.json
│   └── .gitignore
│
├── README.md
└── .gitignore
```

*The structure above is illustrative; actual folders may vary.*

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ChatSphere.git
cd ChatSphere
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Add any other environment variables required by your existing backend configuration.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Make sure these variable names match the ones used in your frontend code.

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

## Environment Variables

Never commit your `.env` files or expose private API keys and database credentials.

For production deployment, configure the frontend and backend environment variables separately using your hosting provider's dashboard.

## Real-Time Communication

ChatSphere uses Socket.IO for real-time features such as:

- Instant messaging.
- Online/offline presence.
- Typing indicators.
- Message delivery and read receipts.
- Incoming call notifications.

WebRTC is used for audio and video communication between users.

## Future Improvements

- Group conversations.
- Group audio and video calls.
- Message reactions.
- Push notifications.
- Improved search and message filtering.
- Enhanced security and performance.

## Author

**Developed as a full-stack MERN project.**

## License

This project is available for educational and personal portfolio purposes. Add an explicit open-source license if you intend to permit reuse or redistribution.