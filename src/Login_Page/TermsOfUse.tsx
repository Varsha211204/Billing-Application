import { Link } from "react-router-dom";
import "./TermsOfUse.css";

const TermsOfUse = () => {
  return (
    <div className="terms-container">

      <div className="terms-card">
        <h1>Terms of Use</h1>
        <p className="last-updated">Last Updated: February 2026</p>

        <section>
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing and using the Billing Application powered by iRecMan,
            you agree to comply with and be bound by these Terms of Use. If you
            do not agree with these terms, you must not use this application.
          </p>
        </section>

        <section>
          <h2>2. Use of the Application</h2>
          <p>
            This application is intended for authorized users to manage billing,
            invoices, and related financial operations. You agree to use the
            system only for lawful business purposes.
          </p>
          <ul>
            <li>You must provide accurate information.</li>
            <li>You must not misuse or attempt to hack the system.</li>
            <li>You must maintain the confidentiality of your login credentials.</li>
          </ul>
        </section>

        <section>
          <h2>3. Account Responsibilities</h2>
          <p>
            Users are responsible for maintaining the security of their account
            credentials. Any activity performed using your account will be
            considered your responsibility.
          </p>
        </section>

        <section>
          <h2>4. Data Protection</h2>
          <p>
            We are committed to protecting your data. All billing and user
            information is handled securely and in accordance with applicable
            data protection laws.
          </p>
        </section>

        <section>
          <h2>5. Intellectual Property</h2>
          <p>
            All content, branding, design, and functionality of this application
            are the intellectual property of iRecMan. Unauthorized copying or
            distribution is strictly prohibited.
          </p>
        </section>

        <section>
          <h2>6. Limitation of Liability</h2>
          <p>
            iRecMan shall not be liable for any indirect, incidental, or
            consequential damages arising from the use or inability to use this
            application.
          </p>
        </section>

        <section>
          <h2>7. Termination</h2>
          <p>
            We reserve the right to suspend or terminate access to the
            application at any time if misuse or violation of these terms is
            detected.
          </p>
        </section>

        <section>
          <h2>8. Changes to Terms</h2>
          <p>
            These Terms of Use may be updated periodically. Continued use of
            the application after updates implies acceptance of the revised
            terms.
          </p>
        </section>

        <section>
          <h2>9. Contact Information</h2>
          <p>
            For any questions regarding these Terms of Use, please contact us at:
          </p>
          <p><strong>Email:</strong> support@irecman.com</p>
          <p><strong>Website:</strong> https://irecman.com</p>
        </section>

        <div className="terms-footer">
          <Link to="/login" className="back-btn">← Back to Login</Link>
        </div>

      </div>
    </div>
  );
};

export default TermsOfUse;
