import { useState, type FormEvent } from "react";
import { Button, Page } from "@/design-system";

export default function App() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setMessage("Signing in…");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });

      if (response.status === 401) {
        setMessage("Email or password is incorrect.");
      } else if (!response.ok) {
        setMessage("Sign-in failed. Please try again.");
      } else {
        setMessage("Signed in successfully.");
      }
    } catch {
      setMessage("Could not reach the API. Check that it is running.");
    }
  }

  return (
    <Page className="login-page">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Bank home">
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>Bank</span>
        </a>
      </header>

      <div className="login-main">
        <section className="welcome-panel" aria-labelledby="welcome-title">
          <div className="welcome-content">
            <h1 id="welcome-title">Your next chapter starts here.</h1>
          </div>
          <span className="decorative-orbit orbit-one" aria-hidden="true" />
          <span className="decorative-orbit orbit-two" aria-hidden="true" />
        </section>

        <section className="form-panel" aria-labelledby="login-title">
          <div className="form-heading">
            <span className="eyebrow">WELCOME BACK</span>
            <h2 id="login-title">Sign in to your account</h2>
            <p>Enter your details below to continue.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input
                autoComplete="email"
                id="email"
                name="email"
                placeholder="you@example.com"
                required
                type="email"
              />
            </div>

            <div className="field">
              <div className="field-heading">
                <label htmlFor="password">Password</label>
                <Button
                  className="text-button"
                  onClick={() =>
                    setMessage("Password reset is not connected yet.")
                  }
                  type="button"
                >
                  Forgot password?
                </Button>
              </div>
              <div className="password-input">
                <input
                  autoComplete="current-password"
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  required
                  type={showPassword ? "text" : "password"}
                />
                <Button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? "Hide" : "Show"}
                </Button>
              </div>
            </div>

            <label className="remember-option">
              <input name="remember-me" type="checkbox" />
              <span>Remember me</span>
            </label>

            <div className="form-actions">
              <Button className="submit-button" type="submit">
                Log in <span aria-hidden="true">→</span>
              </Button>
              <Button
                className="create-account-button"
                onClick={() =>
                  setMessage("Account creation is not connected yet.")
                }
                type="button"
              >
                Create an account
              </Button>
            </div>
            <p aria-live="polite" className="form-message" role="status">
              {message}
            </p>
          </form>

          <p className="security-note">
            <span aria-hidden="true">◇</span>
            Your information is protected with secure encryption.
          </p>
        </section>
      </div>

    </Page>
  );
}
