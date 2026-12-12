'use client';

import Link from 'next/link';

export default function SoulMatchPrivacy() {
  return (
    <div className="sm-legal-page">
      <div className="sm-legal-card">
        <h1>SoulMatch — Privacy Policy</h1>
        <p className="sm-legal-updated">Last updated: December 2026</p>

        <section>
          <h2>1. Authentic Matrimony Use &amp; Prohibited Content</h2>
          <p>
            SoulMatch is intended strictly for the true purpose of matrimony. Uploading fake,
            impersonated, misleading, or inappropriate data or photographs is strictly prohibited
            and may be illegal under applicable laws.
          </p>
        </section>

        <section>
          <h2>2. Information We Collect</h2>
          <p>
            When you register on SoulMatch, we store the profile details you provide (such as your
            name, email, contact number, biodata, matrimonial preferences, lifestyle details,
            interests sent/received, and profile photo) in our Supabase database and storage.
          </p>
        </section>

        <section>
          <h2>3. Profile Visibility</h2>
          <p>
            You can choose whether your matrimonial profile is <strong>Public</strong> (visible to
            other members in Browse Matches) or <strong>Private</strong> (hidden from public
            browsing) during registration or from your dashboard.
          </p>
        </section>

        <section>
          <h2>4. Authentication &amp; Demo OTP</h2>
          <p>
            Account authentication is handled via Supabase Auth. The 6-digit OTP step during
            registration is a simulated verification check for demonstration purposes and does not
            send real SMS messages.
          </p>
        </section>

        <section>
          <h2>5. Prototype Limitations &amp; Data Retention</h2>
          <p>
            Because this is not a final production-ready app, there may be bugs or incomplete
            features, and stored demo data may be cleared periodically during development and
            testing.
          </p>
        </section>

        <section>
          <h2>6. Account Deletion Requests</h2>
          <p>
            If you wish to discontinue using SoulMatch, you can request to delete your account at any
            time by contacting us via email. Once your account is deleted, all details from your
            profile will be permanently erased from our databases.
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
