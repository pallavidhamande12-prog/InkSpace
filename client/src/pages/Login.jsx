import { useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { FileText, Globe2 } from "lucide-react";
import { auth, googleProvider } from "../firebase/firebase";
import "./Login.css";

function Login() {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState("");

  async function handleGoogleSignIn() {
    setIsSigningIn(true);
    setError("");

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (signInError) {
      setError(signInError.message);
      setIsSigningIn(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand-icon">
          <FileText size={23} />
        </div>
        <p className="login-eyebrow">YOUR THOUGHTS. YOUR SPACE.</p>
        <h1 id="login-title">Welcome to InkSpace</h1>
        <p className="login-description">
          Sign in to keep your notes close and your ideas in one place.
        </p>
        <button
          className="google-sign-in-button"
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isSigningIn}
        >
          <Globe2 size={19} aria-hidden="true" />
          {isSigningIn ? "Signing in..." : "Continue with Google"}
        </button>
        {error && (
          <p className="login-error" role="alert">
            Sign-in failed: {error}
          </p>
        )}
      </section>
    </main>
  );
}

export default Login;
