import { useNavigate } from "react-router-dom";
import { disconnectMessagingSocket } from "../service/socket";
import API from "../service/api";

function LogoutButton() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Disconnect this tab's messaging socket.
    disconnectMessagingSocket();

    // Clear authentication from this tab.
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    // Remove the previous authorization header.
    delete API.defaults.headers.common.Authorization;

    // Navigate to login.
    navigate("/login", { replace: true });
  };

  return (
    <button
      onClick={handleLogout}
      className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition text-sm font-semibold"
    >
      Logout
    </button>
  );
}

export default LogoutButton;