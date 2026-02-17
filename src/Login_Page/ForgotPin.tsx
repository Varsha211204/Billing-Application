import { useState } from "react";
import { Link } from "react-router-dom";
import "./ForgotPin.css";

const ForgotPin = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleResetPin = () => {
    if (!email) {
      setError("Please enter your email address");
      setSuccess("");
      return;
    }

    // generate reset token (mock email)
    const token = Math.random().toString(36).substring(2, 15);

    localStorage.setItem(
      `reset_pin_token_${token}`,
      JSON.stringify({
        email,
        expires: Date.now() + 10 * 60 * 1000,
      })
    );

    const resetLink = `${window.location.origin}/reset-pin/${token}`;
    console.log("RESET PIN LINK:", resetLink);

    setError("");
    setSuccess("Reset PIN link has been sent to your email");
  };

  return (
    <div className="forgot-container">
      <div className="forgot-card">
        <div className="forgot-icon">⚡</div>

        <h2 className="forgot-title">Forgot PIN?</h2>

        <label>Email Address</label>
        <div className="forgot-input-group">
          <span className="forgot-icon-left">✉</span>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {error && <p className="error-text">{error}</p>}
        {success && <p className="success-text">{success}</p>}

        <button className="forgot-btn" onClick={handleResetPin}>
          Reset PIN
        </button>

        <Link to="/" className="back-login">
          Back to Login
        </Link>
      </div>
    </div>
  );
};

export default ForgotPin;
