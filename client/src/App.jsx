import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Landing from "./pages/Landing";
import Register from "./pages/Register";
import Login from "./pages/Login";
import ProfileSetup from "./pages/ProfileSetup";
import Discover from "./pages/Discover";
import Connections from "./pages/Connection";
import Messages from "./pages/Messages";

import ProtectedRoute from "./components/ProtectedRoute";

// Check only the current tab's session.
function isAuthenticated() {
  return Boolean(sessionStorage.getItem("token"));
}

// Check profile completion in the current tab.
function isProfileComplete() {
  try {
    const user = JSON.parse(
      sessionStorage.getItem("user") || "null"
    );

    return (
      user?.isProfileComplete === true ||
      user?.profileCompleted === true
    );
  } catch {
    return false;
  }
}

// Redirect authenticated users away from login/register.
function PublicOnlyRoute({ children }) {
  if (isAuthenticated()) {
    return (
      <Navigate
        to={isProfileComplete() ? "/messages" : "/profile-setup"}
        replace
      />
    );
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Landing />} />

        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />

        {/* Profile setup */}
        <Route
          path="/profile-setup"
          element={
            <ProtectedRoute allowIncomplete>
              <ProfileSetup />
            </ProtectedRoute>
          }
        />

        {/* Protected routes */}
        <Route
          path="/discover"
          element={
            <ProtectedRoute>
              <Discover />
            </ProtectedRoute>
          }
        />

        <Route
          path="/connections"
          element={
            <ProtectedRoute>
              <Connections />
            </ProtectedRoute>
          }
        />

        <Route
          path="/messages"
          element={
            <ProtectedRoute>
              <Messages />
            </ProtectedRoute>
          }
        />

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;