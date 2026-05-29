import { Link } from "react-router-dom";
import "./PrivacyPolicy.css";

const PrivacyPolicy = () => {
  return (
    <div className="terms-container">
      <div className="terms-card">
        <h1>Privacy Policy</h1>
        <p className="last-updated">Last Updated: February 2026</p>

        <section>
          <h2>1. Introduction</h2>
          <p>
            At iRecMan, we respect your privacy and are committed to protecting
            your personal information. This Privacy Policy explains how we
            collect, use, and safeguard your data when using the Billing
            Application.
          </p>
        </section>

        <section>
          <h2>2. Information We Collect</h2>
          <p>We may collect the following information:</p>
          <ul>
            <li>Personal details such as name and email address</li>
            <li>Login credentials and security information</li>
            <li>Billing, invoice, and transaction data</li>
            <li>Usage and activity logs</li>
          </ul>
        </section>

        <section>
          <h2>3. How We Use Your Information</h2>
          <p>Your information is used to:</p>
          <ul>
            <li>Provide and maintain the application</li>
            <li>Process billing and invoices</li>
            <li>Improve system performance and security</li>
            <li>Comply with legal obligations</li>
          </ul>
        </section>

        <section>
          <h2>4. Data Security</h2>
          <p>
            We implement appropriate technical and organizational measures to
            protect your data against unauthorized access, alteration, or
            disclosure.
          </p>
        </section>

        <section>
          <h2>5. Data Sharing</h2>
          <p>
            We do not sell or share your personal data with third parties,
            except where required by law or necessary to operate the
            application.
          </p>
        </section>

        <section>
          <h2>6. Your Rights</h2>
          <p>
            You have the right to access, update, or request deletion of your
            personal data, subject to applicable laws.
          </p>
        </section>

        <section>
          <h2>7. Changes to This Policy</h2>
          <p>
            This Privacy Policy may be updated periodically. Continued use of
            the application after changes implies acceptance of the updated
            policy.
          </p>
        </section>

        <section>
          <h2>8. Contact Information</h2>
          <p>
            If you have questions about this Privacy Policy, contact us at:
          </p>
          <p><strong>Email:</strong> support@irecman.com</p>
          <p><strong>Website:</strong> https://irecman.com</p>
        </section>

        <div className="terms-footer">
          <Link to="/" className="back-btn">← Back to Login</Link>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
