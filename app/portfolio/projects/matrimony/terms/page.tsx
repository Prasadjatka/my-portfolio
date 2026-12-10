'use client';

import Link from 'next/link';

export default function SoulMatchTerms() {
  return (
    <div className="sm-legal-page">
      <div className="sm-legal-card">
        <h1>SoulMatch — Terms &amp; Conditions</h1>
        <p className="sm-legal-updated">Last updated: December 2026</p>

        <section>
          <h2>1. Purpose of This Application</h2>
          <p>
            SoulMatch is a matrimonial web application prototype built to demonstrate user
            registration, simulated OTP verification, authentication, interest tracking, and profile
            browsing. Any use of this platform must strictly align with the true purpose of
            matrimony.
          </p>
        </section>

        <section>
          <h2>2. Prohibition of Fake or Inappropriate Data</h2>
          <p>
            Uploading fake, misleading, impersonated, offensive, or inappropriate data, photos, or
            biodata is strictly prohibited and may be illegal under applicable laws. This app must
            only be used genuinely for the true purpose of matrimony. Accounts found submitting
            fabricated or inappropriate content are subject to immediate removal.
          </p>
        </section>

        <section>
          <h2>3. User Accounts &amp; Non-Production Disclaimer</h2>
          <p>
            You are responsible for the accuracy and appropriateness of the information you enter.
            Because this is not a final production-ready app, certain features may behave
            unexpectedly or remain under active development, and stored profiles or interests may be
            reset at any time without notice.
          </p>
        </section>

        <section>
          <h2>4. Acceptable Use</h2>
          <p>
            Please use respectful language in your biodata and profile details. Harassment,
            automated scraping, abusive content, or unauthorized access attempts are strictly
            forbidden.
          </p>
        </section>

        <section>
          <h2>5. No Warranty</h2>
          <p>
            This application is provided &ldquo;as is&rdquo; for demonstration and evaluation
            purposes only, with no guarantees of uptime, bug-free operation, match accuracy, or data
            persistence.
          </p>
        </section>

        <div className="sm-legal-actions">
          <Link href="/portfolio/projects/matrimony" className="sm-legal-btn">
            ← Back to SoulMatch
          </Link>
        </div>
      </div>

      <style jsx global>{`
        .sm-legal-page {
          min-height: 100vh;
          background: #fff5f8;
          padding: 48px 20px;
          font-family: 'Poppins', sans-serif;
          color: #2d2d2d;
          display: flex;
          justify-content: center;
          align-items: flex-start;
        }
        .sm-legal-card {
          max-width: 760px;
          width: 100%;
          background: #fff;
          border-radius: 18px;
          padding: 36px;
          border: 1px solid #f4dce4;
          box-shadow: 0 12px 30px rgba(255, 77, 121, 0.08);
        }
        .sm-legal-badge {
          display: inline-block;
          background: #ffe9f0;
          color: #ff4d79;
          font-size: 12px;
          font-weight: 600;
          padding: 4px 12px;
          border-radius: 999px;
          margin-bottom: 12px;
        }
        .sm-legal-card h1 {
          font-size: 28px;
          color: #1f1f1f;
          margin-bottom: 6px;
        }
        .sm-legal-updated {
          font-size: 13px;
          color: #777;
          margin-bottom: 20px;
        }
        .sm-legal-alert {
          background: #fff0f4;
          border-left: 4px solid #ff4d79;
          padding: 14px 16px;
          border-radius: 8px;
          font-size: 14px;
          line-height: 1.6;
          margin-bottom: 24px;
        }
        .sm-legal-card section {
          margin-bottom: 20px;
        }
        .sm-legal-card h2 {
          font-size: 17px;
          color: #ff4d79;
          margin-bottom: 6px;
        }
        .sm-legal-card p {
          font-size: 14px;
          line-height: 1.7;
          color: #555;
        }
        .sm-legal-actions {
          margin-top: 28px;
        }
        .sm-legal-btn {
          display: inline-block;
          background: #ff4d79;
          color: #fff;
          text-decoration: none;
          padding: 10px 20px;
          border-radius: 999px;
          font-size: 14px;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}
