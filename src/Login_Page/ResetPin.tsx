import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

const PIN_LENGTH = 4;

const ResetPin = () => {
  const navigate = useNavigate();
  const { token } = useParams();

  const [email, setEmail] = useState<string | null>(null);
  const [newPin, setNewPin] = useState<string[]>(Array(PIN_LENGTH).fill(""));
  const [confirmPin, setConfirmPin] = useState<string[]>(Array(PIN_LENGTH).fill(""));
  const [error, setError] = useState("");
  const [showPin, setShowPin] = useState(false);

  // ✅ Validate token & extract email
  useEffect(() => {
    if (!token) {
      setError("Invalid or missing reset token");
      return;
    }

    const stored = localStorage.getItem(`reset_pin_token_${token}`);
    if (!stored) {
      setError("Reset link is invalid or expired");
      return;
    }

    const parsed = JSON.parse(stored);
    if (parsed.expires < Date.now()) {
      setError("Reset link has expired");
      localStorage.removeItem(`reset_pin_token_${token}`);
      return;
    }

    setEmail(parsed.email);
  }, [token]);

  if (!email) {
    return <p style={{ textAlign: "center" }}>{error}</p>;
  }

 
  const handlePinChange = (
  value: string,
  index: number,
  type: "new" | "confirm"
) => {
  if (!/^\d?$/.test(value)) return;

  const target = type === "new" ? [...newPin] : [...confirmPin];
  target[index] = value;

  type === "new" ? setNewPin(target) : setConfirmPin(target);

  // ✅ Auto move to next box
  if (value && index < PIN_LENGTH - 1) {
    document
      .getElementById(`${type}-pin-${index + 1}`)
      ?.focus();
  }
};



const handlePinKeyDown = (
  e: React.KeyboardEvent<HTMLInputElement>,
  index: number,
  type: "new" | "confirm"
) => {
  const target = type === "new" ? newPin : confirmPin;

  if (e.key === "Backspace" && !target[index] && index > 0) {
    document
      .getElementById(`${type}-pin-${index - 1}`)
      ?.focus();
  }
};

  const handleReset = () => {
    const newPinValue = newPin.join("");
    const confirmPinValue = confirmPin.join("");

    if (!/^\d{4}$/.test(newPinValue)) {
      setError("PIN must be exactly 4 digits");
      return;
    }

    if (newPinValue !== confirmPinValue) {
      setError("New PIN and Confirm PIN do not match");
      return;
    }

    // ✅ Save new PIN
    localStorage.setItem(
      `staff_pin_${email}`,
      JSON.stringify({ pin: newPinValue })
    );

    // ✅ Remove token after use
    localStorage.removeItem(`reset_pin_token_${token}`);

    alert("PIN reset successful");
    navigate("/");
  };
  

  return (
    <div className="reset-pin-container">
      <div className="login-card">
        <h2 style={{ textAlign: "center" }}>Reset Security PIN</h2>

        {/* NEW PIN */}
        <label>New PIN</label>
        <div className="pin-box-container">
          {newPin.map((digit, i) => (
  <input
    key={i}
    id={`new-pin-${i}`}
    type={showPin ? "text" : "password"}
    inputMode="numeric"
    maxLength={1}
    className="pin-box"
    value={digit}
    onChange={(e) =>
      handlePinChange(e.target.value, i, "new")
    }
    onKeyDown={(e) =>
      handlePinKeyDown(e, i, "new")
    }
  />
))}

        </div>

        {/* CONFIRM PIN */}
        <label style={{ marginTop: "12px" }}>Confirm PIN</label>
        <div className="pin-box-container">
          {confirmPin.map((digit, i) => (
  <input
    key={i}
    id={`confirm-pin-${i}`}
    type={showPin ? "text" : "password"}
    inputMode="numeric"
    maxLength={1}
    className="pin-box"
    value={digit}
    onChange={(e) =>
      handlePinChange(e.target.value, i, "confirm")
    }
    onKeyDown={(e) =>
      handlePinKeyDown(e, i, "confirm")
    }
  />
))}

        </div>

        {/* SHOW / HIDE */}
        <div
          style={{ textAlign: "center", cursor: "pointer", marginTop: "10px" }}
          onClick={() => setShowPin(!showPin)}
        >
          {showPin ? "🙈" : "👁️"}
        </div>

        {error && <p className="error-text">{error}</p>}

        <button className="signin-btn" onClick={handleReset}>
          Reset PIN
        </button>
      </div>
    </div>
  );
};

export default ResetPin;
