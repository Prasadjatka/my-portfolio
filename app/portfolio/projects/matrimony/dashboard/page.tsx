'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface MatrimonyProfile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  contact_no: string;
  photo_url: string;
  biodata: string;
  is_public: boolean;
  age: number | null;
  gender: string;
  looking_for: string;
  religion: string;
  city: string;
  profession: string;
  created_at?: string;
}

export default function SoulMatchDashboard() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState('');
  const [activeTab, setActiveTab] = useState<'matches' | 'profile' | 'shortlist'>('matches');

  // My profile form state
  const [myProfile, setMyProfile] = useState<MatrimonyProfile | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [lookingFor, setLookingFor] = useState('');
  const [religion, setReligion] = useState('');
  const [city, setCity] = useState('');
  const [profession, setProfession] = useState('');
  const [biodata, setBiodata] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  // Matches state
  const [matches, setMatches] = useState<MatrimonyProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [religionFilter, setReligionFilter] = useState('All');
  const [lookingForFilter, setLookingForFilter] = useState('All');
  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);
  const [interestedIds, setInterestedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!document.getElementById('soulmatch-fa')) {
      const link = document.createElement('link');
      link.id = 'soulmatch-fa';
      link.rel = 'stylesheet';
      link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css';
      document.head.appendChild(link);
    }

    const loadDashboard = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        router.replace('/portfolio/projects/matrimony');
        return;
      }

      const uid = session.user.id;
      const email = session.user.email || '';
      setUserId(uid);
      setUserEmail(email);

      const { data: ownProfile, error: ownError } = await supabase
        .from('matrimony_profiles')
        .select('*')
        .eq('id', uid)
        .maybeSingle();

      if (ownError) {
        setProfileError(ownError.message);
      } else if (ownProfile) {
        setMyProfile(ownProfile);
        setFirstName(ownProfile.first_name || '');
        setLastName(ownProfile.last_name || '');
        setContactNo(ownProfile.contact_no || '');
        setAge(ownProfile.age ? String(ownProfile.age) : '');
        setGender(ownProfile.gender || '');
        setLookingFor(ownProfile.looking_for || '');
        setReligion(ownProfile.religion || '');
        setCity(ownProfile.city || '');
        setProfession(ownProfile.profession || '');
        setBiodata(ownProfile.biodata || '');
        setIsPublic(ownProfile.is_public ?? true);
      } else {
        // User signed in with an existing auth account that doesn't have a matrimony profile yet
        const meta = session.user.user_metadata || {};
        setFirstName(meta.first_name || meta.display_name || '');
        setLastName(meta.last_name || '');
        setContactNo(meta.contact_no || meta.phone || '');
        setActiveTab('profile');
      }

      const { data: publicProfiles, error: listError } = await supabase
        .from('matrimony_profiles')
        .select('*')
        .neq('id', uid)
        .eq('is_public', true)
        .order('created_at', { ascending: false });

      if (!listError && publicProfiles) {
        setMatches(publicProfiles);
      }

      setLoading(false);
    };

    loadDashboard();
  }, [router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setProfileError('');
    setProfileNotice('');

    if (!firstName.trim() || !lastName.trim() || !contactNo.trim()) {
      setProfileError('First name, last name, and contact number are required.');
      return;
    }

    setSavingProfile(true);
    try {
      const payload = {
        id: userId,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: userEmail,
        contact_no: contactNo.trim(),
        photo_url: myProfile?.photo_url || '',
        biodata: biodata.trim(),
        is_public: isPublic,
        age: age ? Number(age) : null,
        gender,
        looking_for: lookingFor,
        religion,
        city: city.trim(),
        profession: profession.trim(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('matrimony_profiles')
        .upsert([payload])
        .select()
        .single();

      if (error) {
        setProfileError(error.message);
      } else {
        setMyProfile(data);
        setProfileNotice('Your matrimonial profile has been saved.');
      }
    } catch {
      setProfileError('Failed to save profile. Please try again.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/portfolio/projects/matrimony');
  };

  const toggleShortlist = (id: string) => {
    setShortlistedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleInterest = (id: string) => {
    setInterestedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredMatches = matches.filter((m) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      `${m.first_name} ${m.last_name}`.toLowerCase().includes(query) ||
      (m.city || '').toLowerCase().includes(query) ||
      (m.profession || '').toLowerCase().includes(query);

    const matchesReligion =
      religionFilter === 'All' || (m.religion || '').toLowerCase() === religionFilter.toLowerCase();

    const matchesLookingFor =
      lookingForFilter === 'All' || (m.gender || '').toLowerCase() === lookingForFilter.toLowerCase();

    return matchesSearch && matchesReligion && matchesLookingFor;
  });

  const shortlistedProfiles = matches.filter((m) => shortlistedIds.includes(m.id));

  if (loading) {
    return (
      <div className="smd-loading">
        <i className="fa-solid fa-heart fa-beat"></i>
        <p>Loading your SoulMatch Dashboard...</p>
        <style jsx>{`
          .smd-loading {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 14px;
            background: #fff5f8;
            color: #ff4d79;
            font-family: 'Poppins', sans-serif;
            font-size: 18px;
          }
          .smd-loading i {
            font-size: 36px;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="smd-page">
      {/* Top Navbar */}
      <header className="smd-header">
        <div className="smd-container smd-nav">
          <Link href="/portfolio/projects/matrimony" className="smd-logo">
            <i className="fa-solid fa-heart"></i> SoulMatch
          </Link>

          <nav className="smd-tabs">
            <button
              type="button"
              className={activeTab === 'matches' ? 'active' : ''}
              onClick={() => setActiveTab('matches')}
            >
              <i className="fa-solid fa-users"></i> Browse Matches
            </button>
            <button
              type="button"
              className={activeTab === 'shortlist' ? 'active' : ''}
              onClick={() => setActiveTab('shortlist')}
            >
              <i className="fa-solid fa-bookmark"></i> Shortlisted ({shortlistedIds.length})
            </button>
            <button
              type="button"
              className={activeTab === 'profile' ? 'active' : ''}
              onClick={() => setActiveTab('profile')}
            >
              <i className="fa-solid fa-user"></i> My Profile
            </button>
          </nav>

          <div className="smd-user-actions">
            <span className="smd-welcome">
              Hi, {firstName || userEmail.split('@')[0]}
            </span>
            <button type="button" className="smd-logout-btn" onClick={handleLogout}>
              <i className="fa-solid fa-right-from-bracket"></i> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="smd-container smd-main">
        {/* Overview Banner */}
        <section className="smd-banner">
          <div className="smd-banner-left">
            <div className="smd-avatar">
              {myProfile?.photo_url ? (
                <img src={myProfile.photo_url} alt={`${firstName} ${lastName}`} />
              ) : (
                <span>{(firstName[0] || userEmail[0] || 'S').toUpperCase()}</span>
              )}
            </div>
            <div>
              <h1>
                {firstName || lastName ? `${firstName} ${lastName}`.trim() : 'Complete Your Profile'}
              </h1>
              <p>
                {profession ? `${profession}` : 'SoulMatch Member'}
                {city ? ` • ${city}` : ''}
                {age ? ` • ${age} yrs` : ''}
              </p>
            </div>
          </div>

          <div className="smd-stats-row">
            <div className="smd-stat-pill">
              <strong>{matches.length}</strong>
              <span>Active Profiles</span>
            </div>
            <div className="smd-stat-pill">
              <strong>{interestedIds.length}</strong>
              <span>Interests Sent</span>
            </div>
            <div className="smd-stat-pill">
              <strong>{isPublic ? 'Public' : 'Private'}</strong>
              <span>Visibility</span>
            </div>
          </div>
        </section>

        {/* Browse Matches Tab */}
        {activeTab === 'matches' && (
          <section>
            <div className="smd-filter-bar">
              <input
                type="text"
                placeholder="Search by name, city, or profession..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select value={lookingForFilter} onChange={(e) => setLookingForFilter(e.target.value)}>
                <option value="All">All Profiles</option>
                <option value="Bride">Bride (Female)</option>
                <option value="Groom">Groom (Male)</option>
              </select>
              <select value={religionFilter} onChange={(e) => setReligionFilter(e.target.value)}>
                <option value="All">All Religions</option>
                <option value="Hindu">Hindu</option>
                <option value="Muslim">Muslim</option>
                <option value="Christian">Christian</option>
                <option value="Sikh">Sikh</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {filteredMatches.length === 0 ? (
              <div className="smd-empty">
                <i className="fa-regular fa-heart"></i>
                <h3>No matching profiles found</h3>
                <p>
                  {matches.length === 0
                    ? 'No other public matrimonial profiles have registered yet. New profiles will appear here automatically!'
                    : 'Try adjusting your search or filter criteria.'}
                </p>
              </div>
            ) : (
              <div className="smd-grid">
                {filteredMatches.map((profile) => {
                  const isShortlisted = shortlistedIds.includes(profile.id);
                  const isInterested = interestedIds.includes(profile.id);
                  return (
                    <article key={profile.id} className="smd-card">
                      <div className="smd-card-img">
                        {profile.photo_url ? (
                          <img src={profile.photo_url} alt={`${profile.first_name} ${profile.last_name}`} />
                        ) : (
                          <div className="smd-card-placeholder">
                            <span>{(profile.first_name[0] || 'S').toUpperCase()}</span>
                          </div>
                        )}
                        {profile.religion && <span className="smd-tag">{profile.religion}</span>}
                      </div>

                      <div className="smd-card-body">
                        <h3>
                          {profile.first_name} {profile.last_name}
                          {profile.age ? `, ${profile.age}` : ''}
                        </h3>
                        <p className="smd-meta">
                          {profile.profession || 'Member'}
                          {profile.city ? ` • ${profile.city}` : ''}
                        </p>
                        <p className="smd-bio">{profile.biodata || 'Looking for a meaningful life partnership.'}</p>

                        <div className="smd-card-actions">
                          <button
                            type="button"
                            className={`smd-btn-interest ${isInterested ? 'sent' : ''}`}
                            onClick={() => toggleInterest(profile.id)}
                          >
                            <i className={`fa-${isInterested ? 'solid' : 'regular'} fa-heart`}></i>
                            {isInterested ? 'Interest Sent' : 'Express Interest'}
                          </button>
                          <button
                            type="button"
                            className={`smd-btn-shortlist ${isShortlisted ? 'saved' : ''}`}
                            onClick={() => toggleShortlist(profile.id)}
                            title={isShortlisted ? 'Remove from shortlist' : 'Shortlist profile'}
                          >
                            <i className={`fa-${isShortlisted ? 'solid' : 'regular'} fa-bookmark`}></i>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Shortlisted Tab */}
        {activeTab === 'shortlist' && (
          <section>
            {shortlistedProfiles.length === 0 ? (
              <div className="smd-empty">
                <i className="fa-regular fa-bookmark"></i>
                <h3>No shortlisted profiles yet</h3>
                <p>Click the bookmark icon on any match to shortlist them here.</p>
              </div>
            ) : (
              <div className="smd-grid">
                {shortlistedProfiles.map((profile) => (
                  <article key={profile.id} className="smd-card">
                    <div className="smd-card-img">
                      {profile.photo_url ? (
                        <img src={profile.photo_url} alt={`${profile.first_name} ${profile.last_name}`} />
                      ) : (
                        <div className="smd-card-placeholder">
                          <span>{(profile.first_name[0] || 'S').toUpperCase()}</span>
                        </div>
                      )}
                    </div>
                    <div className="smd-card-body">
                      <h3>
                        {profile.first_name} {profile.last_name}
                        {profile.age ? `, ${profile.age}` : ''}
                      </h3>
                      <p className="smd-meta">
                        {profile.profession || 'Member'}
                        {profile.city ? ` • ${profile.city}` : ''}
                      </p>
                      <p className="smd-bio">{profile.biodata}</p>
                      <div className="smd-card-actions">
                        <button
                          type="button"
                          className="smd-btn-interest"
                          onClick={() => toggleShortlist(profile.id)}
                        >
                          Remove from Shortlist
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* My Profile Tab */}
        {activeTab === 'profile' && (
          <section className="smd-profile-card">
            <h2>My Matrimonial Profile</h2>
            <p className="smd-subtitle">
              Keep your details up to date so compatible matches can find you.
            </p>

            {profileError && <div className="smd-alert error">{profileError}</div>}
            {profileNotice && <div className="smd-alert success">{profileNotice}</div>}

            <form onSubmit={handleSaveProfile} className="smd-form">
              <div className="smd-row">
                <div className="smd-field">
                  <label>First Name</label>
                  <input value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                </div>
                <div className="smd-field">
                  <label>Last Name</label>
                  <input value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                </div>
              </div>

              <div className="smd-row">
                <div className="smd-field">
                  <label>Email</label>
                  <input value={userEmail} disabled />
                </div>
                <div className="smd-field">
                  <label>Contact Number</label>
                  <input value={contactNo} onChange={(e) => setContactNo(e.target.value)} required />
                </div>
              </div>

              <div className="smd-row">
                <div className="smd-field">
                  <label>Age</label>
                  <input
                    type="number"
                    min={18}
                    max={99}
                    placeholder="e.g. 27"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />
                </div>
                <div className="smd-field">
                  <label>Profile Type</label>
                  <select value={gender} onChange={(e) => setGender(e.target.value)}>
                    <option value="">Select</option>
                    <option value="Bride">Bride (Female)</option>
                    <option value="Groom">Groom (Male)</option>
                  </select>
                </div>
                <div className="smd-field">
                  <label>Looking For</label>
                  <select value={lookingFor} onChange={(e) => setLookingFor(e.target.value)}>
                    <option value="">Select</option>
                    <option value="Bride">Bride</option>
                    <option value="Groom">Groom</option>
                  </select>
                </div>
              </div>

              <div className="smd-row">
                <div className="smd-field">
                  <label>Religion</label>
                  <select value={religion} onChange={(e) => setReligion(e.target.value)}>
                    <option value="">Select</option>
                    <option value="Hindu">Hindu</option>
                    <option value="Muslim">Muslim</option>
                    <option value="Christian">Christian</option>
                    <option value="Sikh">Sikh</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="smd-field">
                  <label>City / Location</label>
                  <input
                    placeholder="e.g. Pune"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="smd-field">
                  <label>Profession</label>
                  <input
                    placeholder="e.g. Software Engineer"
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                  />
                </div>
              </div>

              <div className="smd-field">
                <label>Short Biodata</label>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={biodata}
                  onChange={(e) => setBiodata(e.target.value)}
                  placeholder="Write a brief introduction about yourself and partner expectations..."
                />
              </div>

              <label className="smd-checkbox">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                />
                <span>Make my profile public to other verified SoulMatch members</span>
              </label>

              <button type="submit" className="smd-save-btn" disabled={savingProfile}>
                {savingProfile ? 'Saving...' : 'Save Matrimonial Profile'}
              </button>
            </form>
          </section>
        )}
      </main>

      <style jsx global>{`
        .smd-page {
          min-height: 100vh;
          background: #fff8fa;
          color: #2d2d2d;
          font-family: 'Poppins', sans-serif;
        }
        .smd-container {
          width: 92%;
          max-width: 1200px;
          margin: 0 auto;
        }
        .smd-header {
          background: #fff;
          border-bottom: 1px solid #f5dbe3;
          position: sticky;
          top: 0;
          z-index: 50;
        }
        .smd-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 14px 0;
          flex-wrap: wrap;
        }
        .smd-logo {
          font-size: 24px;
          font-weight: 800;
          color: #ff4d79;
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .smd-tabs {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .smd-tabs button {
          border: none;
          background: transparent;
          padding: 9px 16px;
          border-radius: 999px;
          font-weight: 500;
          color: #555;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 7px;
          transition: 0.2s;
        }
        .smd-tabs button.active,
        .smd-tabs button:hover {
          background: #ffe9f0;
          color: #ff4d79;
        }
        .smd-user-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .smd-welcome {
          font-size: 14px;
          font-weight: 500;
          color: #555;
        }
        .smd-logout-btn {
          background: #ff4d79;
          color: #fff;
          border: none;
          padding: 8px 16px;
          border-radius: 999px;
          cursor: pointer;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .smd-main {
          padding: 28px 0 60px;
        }
        .smd-banner {
          background: linear-gradient(135deg, #ff4d79 0%, #ff758c 100%);
          color: #fff;
          border-radius: 18px;
          padding: 24px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 24px;
          box-shadow: 0 12px 28px rgba(255, 77, 121, 0.22);
        }
        .smd-banner-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .smd-avatar {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 26px;
          font-weight: 700;
          border: 2px solid rgba(255, 255, 255, 0.7);
          flex-shrink: 0;
        }
        .smd-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .smd-banner-left h1 {
          font-size: 22px;
          margin-bottom: 4px;
        }
        .smd-banner-left p {
          font-size: 14px;
          opacity: 0.92;
        }
        .smd-stats-row {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }
        .smd-stat-pill {
          background: rgba(255, 255, 255, 0.18);
          padding: 10px 18px;
          border-radius: 12px;
          text-align: center;
          min-width: 105px;
        }
        .smd-stat-pill strong {
          display: block;
          font-size: 18px;
        }
        .smd-stat-pill span {
          font-size: 12px;
          opacity: 0.9;
        }
        .smd-filter-bar {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 12px;
          margin-bottom: 24px;
        }
        .smd-filter-bar input,
        .smd-filter-bar select {
          padding: 12px 14px;
          border-radius: 10px;
          border: 1px solid #eccfd8;
          background: #fff;
          font-size: 14px;
          outline: none;
        }
        .smd-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
          gap: 20px;
        }
        .smd-card {
          background: #fff;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid #f4dce4;
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.04);
          display: flex;
          flex-direction: column;
        }
        .smd-card-img {
          height: 220px;
          position: relative;
          background: #ffeaf0;
        }
        .smd-card-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .smd-card-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 48px;
          font-weight: 700;
          color: #ff4d79;
        }
        .smd-tag {
          position: absolute;
          top: 12px;
          right: 12px;
          background: rgba(255, 255, 255, 0.92);
          color: #ff4d79;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
        }
        .smd-card-body {
          padding: 18px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .smd-card-body h3 {
          font-size: 18px;
          margin-bottom: 4px;
        }
        .smd-meta {
          font-size: 13px;
          color: #ff4d79;
          font-weight: 500;
          margin-bottom: 10px;
        }
        .smd-bio {
          font-size: 13px;
          color: #666;
          line-height: 1.5;
          flex: 1;
          margin-bottom: 14px;
        }
        .smd-card-actions {
          display: flex;
          gap: 8px;
        }
        .smd-btn-interest {
          flex: 1;
          background: #ff4d79;
          color: #fff;
          border: none;
          padding: 10px 12px;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }
        .smd-btn-interest.sent {
          background: #16a34a;
        }
        .smd-btn-shortlist {
          width: 42px;
          border: 1px solid #f0cbd6;
          background: #fff;
          color: #ff4d79;
          border-radius: 10px;
          cursor: pointer;
        }
        .smd-btn-shortlist.saved {
          background: #ffe9f0;
        }
        .smd-empty {
          background: #fff;
          border: 1px dashed #e9bfd0;
          border-radius: 16px;
          padding: 48px 20px;
          text-align: center;
          color: #666;
        }
        .smd-empty i {
          font-size: 38px;
          color: #ff4d79;
          margin-bottom: 12px;
        }
        .smd-profile-card {
          background: #fff;
          border-radius: 16px;
          padding: 28px;
          border: 1px solid #f4dce4;
        }
        .smd-subtitle {
          color: #666;
          font-size: 14px;
          margin-bottom: 20px;
        }
        .smd-alert {
          padding: 12px 14px;
          border-radius: 10px;
          margin-bottom: 16px;
          font-size: 14px;
        }
        .smd-alert.error {
          background: #fee2e2;
          color: #b91c1c;
        }
        .smd-alert.success {
          background: #dcfce7;
          color: #15803d;
        }
        .smd-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .smd-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 14px;
        }
        .smd-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .smd-field label {
          font-size: 13px;
          font-weight: 600;
          color: #444;
        }
        .smd-field input,
        .smd-field select,
        .smd-field textarea {
          padding: 10px 12px;
          border: 1px solid #e5ccd4;
          border-radius: 10px;
          font-size: 14px;
          outline: none;
        }
        .smd-field input:disabled {
          background: #f5f5f5;
          color: #777;
        }
        .smd-checkbox {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
        }
        .smd-save-btn {
          align-self: flex-start;
          background: #ff4d79;
          color: #fff;
          border: none;
          padding: 12px 24px;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
        }
        @media (max-width: 768px) {
          .smd-filter-bar {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
