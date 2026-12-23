
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import API from "../service/api";

function ProtectedRoute({ children, allowIncomplete = false }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [profileCompleted, setProfileCompleted] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const verifyUser = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        if (isMounted) {
          setAuthenticated(false);
          setLoading(false);
        }
        return;
      }

      try {
        const response = await API.get("/auth/me");

        const user = response.data?.user || response.data;

        if (!user) {
          throw new Error("User information not found");
        }

        const completed =
          user.profileCompleted === true ||
          user.isProfileComplete === true;

        // Update the current tab's user information.
        sessionStorage.setItem("user", JSON.stringify(user));

        if (isMounted) {
          setAuthenticated(true);
          setProfileCompleted(completed);
        }
      } catch (error) {
        console.error(
          "Authentication verification failed:",
          error.response?.data || error.message
        );

        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        if (isMounted) {
          setAuthenticated(false);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    verifyUser();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080B16] text-white">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">
            Verifying your session...
          </p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!allowIncomplete && !profileCompleted) {
    return <Navigate to="/profile-setup" replace />;
  }

  if (allowIncomplete && profileCompleted) {
    return <Navigate to="/messages" replace />;
  }

  return children;
}

export default ProtectedRoute;
