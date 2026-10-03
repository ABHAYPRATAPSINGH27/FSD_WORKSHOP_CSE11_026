import { useState } from "react";
import "./Login.css";

export default function Login({ onLogin, onCreateAccount }) {
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const emailName = email.split("@")[0].replace(/[._-]+/g, " ");
    const name = emailName.replace(/\b\w/g, (letter) => letter.toUpperCase());

    if (!email) {
      setError("Enter a valid email address.");
      return;
    }

    setError("");
    onLogin({ name: name || "API Tester User", email });
  }

  return (
    <main className="login-screen">
      <section className="login-panel" aria-labelledby="login-title">
        <header className="login-heading">
          <p className="login-kicker">Welcome back</p>
          <h1 id="login-title">Log in to API Tester</h1>
          <p className="login-copy">Continue to your API workspace.</p>
        </header>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-field" htmlFor="login-email">
            <span>Email address</span>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="login-field" htmlFor="login-password">
            <span>Password</span>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              minLength={8}
              placeholder="Enter your password"
              required
            />
          </label>

          {error && <p className="login-error" role="alert">{error}</p>}

          <button className="login-submit" type="submit">Log in</button>
        </form>

        <p className="login-demo-note">Demo screen: credentials are not verified or stored.</p>
        <p className="login-footer">
          New to API Tester?{" "}
          <button className="login-link" type="button" onClick={onCreateAccount}>
            Create an account
          </button>
        </p>
      </section>
    </main>
  );
}