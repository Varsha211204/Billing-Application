import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "./Login.css";

interface Staff {
  id: string;        // email
  name: string;
  avatar: string;
  pin: string;       // staff-specific PIN
}

const PIN_LENGTH = 4;

// Placeholder staff for "Recent logins" when no recent logins yet (opens PIN modal on click)
const PLACEHOLDER_STAFF: Staff[] = [
  { id: "staff1@demo.com", name: "Staff one", avatar: "/images/staff1.jpg", pin: "" },
  { id: "staff2@demo.com", name: "Staff two", avatar: "/images/staff2.jpg", pin: "" },
  { id: "staff3@demo.com", name: "Staff three", avatar: "/images/staff3.jpg", pin: "" },
];

const Login = () => {
  const navigate = useNavigate();

  // ---------- Normal login ----------
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordRules, setShowPasswordRules] = useState(false);
  const [showPin, setShowPin] = useState(false);


  // ---------- Recent login ----------
  const [recentStaff, setRecentStaff] = useState<Staff[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);

  // ---------- PIN modal ----------
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState<string[]>(Array(PIN_LENGTH).fill(""));
  const [pinError, setPinError] = useState("");

  const allowedDomains = ["@gmail.com", "@yahoo.com"];

  // ---------- Password rules ----------
  const passwordRules = {
    firstCapital: /^[A-Z]/.test(password),
    minLength: password.length >= 8,
    hasNumber: /\d/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  const isPasswordValid =
    passwordRules.firstCapital &&
    passwordRules.minLength &&
    passwordRules.hasNumber &&
    passwordRules.hasSpecial;

  // ---------- Get PIN stored during Signup ----------
  const getStoredPinForStaff = (email: string): string | null => {
    const data = localStorage.getItem(`staff_pin_${email}`);
    if (!data) return null;

    try {
      return JSON.parse(data).pin;
    } catch {
      return null;
    }
  };

  // ---------- Avatar helper ----------
  const getAvatarForStaff = (email: string) => {
    const avatars = [
      "/images/staff1.jpg",
      "/images/staff2.jpg",
      "/images/staff3.jpg",
    ];
    return avatars[email.charCodeAt(0) % avatars.length];
  };

  // ---------- Load recent logins ----------
  useEffect(() => {
    const stored = localStorage.getItem("recentLogins");
    if (stored) {
      setRecentStaff(JSON.parse(stored));
    }
  }, []);

  // ---------- Update recent logins ----------
  const updateRecentLogins = (staff: Staff) => {
    const updated = [
      staff,
      ...recentStaff.filter((s) => s.id !== staff.id),
    ].slice(0, 3);

    setRecentStaff(updated);
    localStorage.setItem("recentLogins", JSON.stringify(updated));
  };

  // ---------- Normal Sign In ----------
  const handleSignIn = () => {
    let hasError = false;

    if (!allowedDomains.some((d) => email.endsWith(d))) {
      setError("Please enter an email address with a valid domain");
      hasError = true;
    } else setError("");

    if (!isPasswordValid) {
      setPasswordError(
        "Please ensure the password meets all the requirements"
      );
      hasError = true;
    } else setPasswordError("");

    if (hasError) return;

    const storedPin = getStoredPinForStaff(email);
    if (!storedPin) {
      alert("Security PIN not found. Please contact admin.");
      return;
    }

    const staff: Staff = {
      id: email,
      name: email.split("@")[0],
      avatar: getAvatarForStaff(email),
      pin: storedPin,
    };

    updateRecentLogins(staff);
    navigate("/dashboard", { replace: true });
  };

  // ---------- Recent staff click ----------
  const handleStaffClick = (staff: Staff) => {
    setSelectedStaff(staff);
    setPin(Array(PIN_LENGTH).fill(""));
    setPinError("");
    setShowPinModal(true);
  };

  // ---------- PIN handlers ----------
  const handlePinChange = (value: string, index: number) => {
    if (!/^\d?$/.test(value)) return;

    const updated = [...pin];
    updated[index] = value;
    setPin(updated);

    if (value && index < PIN_LENGTH - 1) {
      document.getElementById(`pin-${index + 1}`)?.focus();
    }
  };

  const handlePinKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Backspace" && !pin[index] && index > 0) {
      document.getElementById(`pin-${index - 1}`)?.focus();
    }
  };

  // ---------- Verify PIN ----------
  const verifyPin = () => {
  if (!selectedStaff) return;

  const storedPin = getStoredPinForStaff(selectedStaff.id);

  if (!storedPin) {
    setPinError("Security PIN not found");
    return;
  }

  if (pin.join("") === storedPin) {
    // ✅ Update recent login with latest PIN
    updateRecentLogins({
      ...selectedStaff,
      pin: storedPin,
    });

    setShowPinModal(false);
    navigate("/dashboard", { replace: true });
  } else {
    setPinError("Invalid Security PIN");
  }
};


  return (
  <div className="login-container">

    {/* CENTER WRAPPER */}
    <div className="login-wrapper">

      {/* LEFT LOGIN CARD */}
      <div className="login-card">
        <h1 className="app-title">BILLING APPLICATION</h1>

        <label>Email Address <span className="required">*</span></label>
        <div className="input-group">
          <span className="input-icon">✉</span>
          <input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        {error && <p className="error-text">{error}</p>}

        <label>Password <span className="required">*</span></label>
        <div className="input-group">
          <span className="input-icon">🔒</span>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setShowPasswordRules(e.target.value.length > 0);
            }}
          />
          <span
            className="toggle-icon"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "🙈" : "👁"}
          </span>
        </div>

        {showPasswordRules && (
          <div className="password-rules">
            <p className={passwordRules.firstCapital ? "valid" : "invalid"}>
              {passwordRules.firstCapital ? "✓" : "✗"} First letter should be capital
            </p>
            <p className={passwordRules.minLength ? "valid" : "invalid"}>
              ✓ Minimum 8 characters
            </p>
            <p className={passwordRules.hasNumber ? "valid" : "invalid"}>
              ✓ At least one number
            </p>
            <p className={passwordRules.hasSpecial ? "valid" : "invalid"}>
              {passwordRules.hasSpecial ? "✓" : "✗"} At least one special character
            </p>
          </div>
        )}

        {passwordError && (
          <p className="password-warning">{passwordError}</p>
        )}

        <Link to="/forgot-password" className="forgot-password">
        Forgot Password?
        </Link>


        <button className="signin-btn" onClick={handleSignIn}>
          Sign In
        </button>
      </div>

      {/* RIGHT SIDE CONTENT */}
      <div className="welcome-section">
        <h2>WELCOME BACK !</h2>
        <p>Log in to manage billing and invoices efficiently</p>

        <h4 className="recent-title">Recent logins</h4>

        <div className="recent-logins">
          {recentStaff.length > 0 ? (
            recentStaff.map((staff) => (
              <div
                key={staff.id}
                className="login-user"
                onClick={() => handleStaffClick(staff)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && handleStaffClick(staff)}
              >
                <img src={staff.avatar} alt={staff.name} />
                <p>{staff.name}</p>
              </div>
            ))
          ) : (
            PLACEHOLDER_STAFF.map((staff) => (
              <div
                key={staff.id}
                className="login-user"
                onClick={() => handleStaffClick(staff)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && handleStaffClick(staff)}
              >
                <img src={staff.avatar} alt={staff.name} />
                <p>{staff.name}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>

    {/* FOOTER */}
    <div className="login-footer">
      <div className="footer-text">
        By signing in, you are agreeing to our{" "}
        <span className="footer-link">Terms of Use</span> and{" "}
        <span className="footer-link">Privacy Policy</span>
      </div>
      <div className="footer-powered">
        ⚡ by{" "}
        <a
          href="https://irecman.com"
          target="_blank"
          rel="noopener noreferrer"
          className="footer-link"
        >
          iRecMan
        </a>
      </div>
    </div>

    {/* PIN Modal */}
    {showPinModal && (
      <div className="pin-overlay" onClick={() => setShowPinModal(false)}>
        <div className="pin-modal" onClick={(e) => e.stopPropagation()}>
          <h3 className="pin-title">Enter Security PIN</h3>
          <button
            type="button"
            className="pin-toggle"
            onClick={() => setShowPin(!showPin)}
            aria-label={showPin ? "Hide PIN" : "Show PIN"}
          >
            {showPin ? "🙈 Hide" : "👁 Show"}
          </button>
          <div className="pin-box-container">
            {pin.map((digit, index) => (
              <input
                key={index}
                id={`pin-${index}`}
                className="pin-box"
                type={showPin ? "text" : "password"}
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handlePinChange(e.target.value, index)}
                onKeyDown={(e) => handlePinKeyDown(e, index)}
              />
            ))}
          </div>
          {pinError && <p className="error-text">{pinError}</p>}
          <div className="pin-btn-row">
            <button type="button" className="cancel-btn" onClick={() => setShowPinModal(false)}>
              Cancel
            </button>
            <button type="button" className="verify-btn" onClick={verifyPin}>
              Verify
            </button>
          </div>
        </div>
      </div>
    )}
  </div>
);

};

export default Login;