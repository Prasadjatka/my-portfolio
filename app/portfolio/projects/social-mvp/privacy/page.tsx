'use client'

import { useState, useEffect } from 'react'

export default function PrivacyPage() {
  const [lastUpdated, setLastUpdated] = useState('')
  useEffect(() => {
    setLastUpdated(new Date().toLocaleDateString())
  }, [])
  return (
    <main style={{
      maxWidth: "900px",
      margin: "0 auto",
      padding: "40px 20px",
      backgroundColor: '#000000',
      color: '#ffffff',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      lineHeight: '1.6',
    }}>
      <h1 style={{
        fontSize: '2.5rem',
        fontWeight: '900',
        color: '#3B82F6',
        textAlign: 'center',
        marginBottom: '1rem',
        textTransform: 'uppercase',
        letterSpacing: '2px'
      }}>
        Privacy Policy
      </h1>
      <p style={{
        fontSize: '12px',
        color: '#64748B',
        textAlign: 'center',
        marginBottom: '3rem',
        fontWeight: '700',
        textTransform: 'uppercase'
      }}>
        Compliant with Digital Personal Data Protection Act (DPDPA), 2023 (India){lastUpdated ? ` | Last updated: ${lastUpdated}` : ''}
      </p>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>1. Introduction & Consent</h2>
        <p>
          This Privacy Policy governs the collection and processing of personal data by this Messaging MVP ("the App"). By using this App, you ("Data Principal") provide your free, specific, informed, unconditional, and unambiguous consent to the processing of your personal data for the purposes of communication and social interaction, in accordance with the <strong>Digital Personal Data Protection Act (DPDPA), 2023</strong>.
        </p>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>2. Information We Collect (Data Minimization)</h2>
        <p>In adherence to the principle of data minimization, we collect only the essential information required to provide our services:</p>
        <ul style={{ paddingLeft: '20px', listStyleType: 'square' }}>
          <li><strong>Identity Data:</strong> Username , contact number and email address provided during signup.</li>
          <li><strong>Communication Data:</strong> Messages and media files sent through the platform.</li>
          <li><strong>Technical Data:</strong> Browser type, device information, and IP addresses for security and performance optimization.</li>
          <li><strong>Local Preferences:</strong> Interface settings stored in your browser's local storage (IndexedDB).</li>
        </ul>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>3. Ephemeral Messaging & Data Erasure</h2>
        <p>
          We prioritize your privacy through <strong>Ephemeral Messaging</strong>. Messages and associated media are automatically and permanently deleted from our central servers ("Supabase") immediately after they are marked as "seen" by the recipient. 
        </p>
        <p style={{ marginTop: '1rem' }}>
          <strong>Local History:</strong> For your convenience, a copy of your chat history is maintained locally in your browser's IndexedDB. This data remains under your control and is not accessible by our servers once the ephemeral deletion process is complete.
        </p>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>4. Your Rights as a Data Principal</h2>
        <p>Under the DPDPA 2023, you have the following rights:</p>
        <ul style={{ paddingLeft: '20px', listStyleType: 'square' }}>
          <li>Right to access information about your personal data being processed.</li>
          <li>Right to correction and erasure of your personal data (automated via our ephemeral systems).</li>
          <li>Right to request deletion of your account via email if you wish to discontinue using the service; once deleted, all details from your profile will be permanently erased from our databases.</li>
          <li>Right of grievance redressal.</li>
          <li>Right to nominate an individual to exercise your rights in the event of death or incapacity.</li>
        </ul>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>5. Data Protection & Security</h2>
        <p>
          We implement industry-standard encryption and security protocols (AES-256 for local storage) to protect your data. However, you acknowledge that no method of transmission over the internet is 100% secure.
        </p>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>6. Grievance Redressal</h2>
        <p>
          In compliance with Indian law, we have appointed a Grievance Officer to address any concerns or complaints regarding your personal data.
        </p>
        <div style={{
          marginTop: '1rem',
          padding: '1.5rem',
          backgroundColor: '#111827',
          border: '1px solid #1E293B',
          borderRadius: '12px'
        }}>
          <p><strong>Grievance Officer:</strong> Prasad Jatkar</p>
          <p><strong>Email:</strong> support@socialmvp.in</p>
          <p><strong>Response Time:</strong> We aim to acknowledge grievances within 7 Days and resolve them within 90 days.</p>
        </div>
      </section>

      <footer style={{ marginTop: '4rem', padding: '2rem 0', borderTop: '1px solid #1E293B', textAlign: 'center' }}>
        <p style={{ fontSize: '12px', color: '#64748B' }}>
          &copy; 2026 Social Messaging MVP. Built for secure communication in India.
        </p>
      </footer>
    </main>
  );
}