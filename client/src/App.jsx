import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import { auth } from "./firebase/firebase";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    return onAuthStateChanged(
      auth,
      (authenticatedUser) => {
        setUser(authenticatedUser);
        setAuthError("");
        setIsLoading(false);
      },
      (error) => {
        setAuthError(error.message);
        setIsLoading(false);
      },
    );
  }, []);

  if (isLoading) {
    return (
      <main className="auth-status" aria-live="polite">
        <p>Restoring your session...</p>
      </main>
    );
  }

  if (authError) {
    return (
      <main className="auth-status" role="alert">
        <h1>Authentication unavailable</h1>
        <p>{authError}</p>
      </main>
    );
  }

  return user ? <Dashboard user={user} /> : <Login />;
}

export default App;