import { io } from "socket.io-client";

const BACKEND_URL = import.meta.env.VITE_SOCKET_URL;

const messagingSocket = io(`${BACKEND_URL}/messaging`, {
  autoConnect: false,
  transports: ["websocket", "polling"],
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000
});

let currentToken = null;

export const connectMessagingSocket = (token) => {
  if (!token) {
    console.error("JWT token not found");
    return;
  }

  if (
    currentToken === token &&
    (messagingSocket.connected || messagingSocket.active)
  ) {
    return;
  }

  currentToken = token;
  messagingSocket.auth = { token };

  if (messagingSocket.connected || messagingSocket.active) {
    messagingSocket.disconnect();
  }

  messagingSocket.connect();
};

export const disconnectMessagingSocket = () => {
  currentToken = null;

  if (messagingSocket.connected || messagingSocket.active) {
    messagingSocket.disconnect();
  }
};

export default messagingSocket;