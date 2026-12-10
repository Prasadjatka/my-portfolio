'use client'

import { useState, useEffect } from 'react'

export default function TermsPage() {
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
        Terms of Use
      </h1>
      <p style={{
        fontSize: '12px',
        color: '#64748B',
        textAlign: 'center',
        marginBottom: '3rem',
        fontWeight: '700',
        textTransform: 'uppercase'
      }}>
        Governed by Information Technology Act, 2000 (India){lastUpdated ? ` | Last updated: ${lastUpdated}` : ''}
      </p>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>1. Acceptance of Terms</h2>
        <p>
          By accessing or using this messaging platform, you agree to be bound by these Terms of Use and all applicable laws and regulations in India. If you do not agree with any of these terms, you are prohibited from using or accessing this site.
        </p>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>2. Compliance with IT Rules, 2021</h2>
        <p>
          As an intermediary service providing communication features, we adhere to the <strong>Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021</strong>. Users are strictly prohibited from hosting, displaying, uploading, modifying, publishing, transmitting, updating, or sharing any information that:
        </p>
        <ul style={{ paddingLeft: '20px', listStyleType: 'square', marginTop: '1rem', fontSize: '14px', color: '#CBD5E1' }}>
          <li>Belongs to another person and to which the user does not have any right;</li>
          <li>Is defamatory, obscene, pornographic, pedophilic, invasive of another's privacy, or racially/ethnically objectionable;</li>
          <li>Encourages money laundering or gambling;</li>
          <li>Harmful to child;</li>
          <li>Infringes any patent, trademark, copyright or other proprietary rights;</li>
          <li>Deceives or misleads the addressee about the origin of the message or knowingly communicates any information which is patently false or misleading;</li>
          <li>Threatens the unity, integrity, defense, security or sovereignty of India, friendly relations with foreign States, or public order;</li>
          <li>Contains software virus or any other computer code designed to interrupt, destroy or limit the functionality of any computer resource;</li>
          <li>Is patently false and untrue, and is written or published in any form, with the intent to mislead or harass a person, entity or agency for financial gain or to cause any injury to any person.</li>
        </ul>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>3. User Conduct</h2>
        <p>
          You are solely responsible for your conduct and any data, text, files, information, usernames, images, graphics, photos, profiles, audio and video clips, sounds, musical works, works of authorship, applications, links and other content or materials that you submit, post or display on the service.
        </p>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>4. Intended Use — Pure Messaging Only</h2>
        <p>
          This application is built strictly for <strong>pure, lawful personal and professional messaging</strong>. You agree to use this app solely for genuine communication purposes and <strong>not for any illegal, fraudulent, harmful, abusive, harassing, deceptive, or bad-faith intentions</strong>. Any misuse of the platform for unlawful activities, spam, threats, or malicious intent is strictly prohibited and may result in immediate termination of access and reporting to appropriate authorities.
        </p>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>5. Ephemeral Service Disclaimer</h2>
        <p>
          The service is designed for <strong>ephemeral communication</strong>. You acknowledge that once a message is marked as seen, it is permanently deleted from our servers. We do not provide backup services for your communication history. It is your responsibility to maintain local copies of important information.
        </p>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>6. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by applicable law in India, the application shall not be liable for any indirect, incidental, special, consequential or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses.
        </p>
      </section>
	  
	  <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>7. Not Yet Published</h2>
        <p>By registering You Agree that , i also know that this app is still in Development Phase so bugs may be seen, which is acceptible by me.<br />
		Once this app becomes Production Ready then only i will treat it as a normal app.
        </p>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>8. Governing Law & Jurisdiction</h2>
        <p>
          These Terms shall be governed by and construed in accordance with the laws of <strong>India</strong>. Any disputes relating to these Terms shall be subject to the exclusive jurisdiction of the courts located in Mumbai, Maharashtra, India.
        </p>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3B82F6', marginBottom: '1rem', textTransform: 'uppercase' }}>9. Reporting Violations</h2>
        <p>
          To report any violations of these Terms or the IT Rules, 2021, please contact our Grievance Officer at <strong>support@socialmvp.in</strong>.
        </p>
      </section>

      <footer style={{ marginTop: '4rem', padding: '2rem 0', borderTop: '1px solid #1E293B', textAlign: 'center' }}>
        <p style={{ fontSize: '12px', color: '#64748B' }}>
          &copy; 2026 Social Messaging MVP. Facilitating compliant and secure digital interaction.
        </p>
      </footer>
    </main>
  );
}