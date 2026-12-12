'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import PhotoCropperModal from '../PhotoCropperModal';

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
  height?: string;
  marital_status?: string;
  education?: string;
  income?: string;
  mother_tongue?: string;
  diet?: string;
  hobbies?: string;
  partner_preferences?: string;
  created_at?: string;
}

interface InterestRecord {
  id?: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at?: string;
}

interface ContactRequestRecord {
  id?: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'approved' | 'declined';
  created_at?: string;
}

export default function SoulMatchDashboard() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState('');
  const [activeTab, setActiveTab] = useState<'matches' | 'interests' | 'shortlist' | 'profile'>('matches');
  const [interestSubTab, setInterestSubTab] = useState<'received' | 'sent' | 'contacts'>('received');
  const [selectedProfile, setSelectedProfile] = useState<MatrimonyProfile | null>(null);
  const [photoLightboxUrl, setPhotoLightboxUrl] = useState<string | null>(null);
  const [photoLightboxName, setPhotoLightboxName] = useState('');
  const [cropTargetSrc, setCropTargetSrc] = useState<string | null>(null);
  const [cropTargetName, setCropTargetName] = useState('');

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
  const [height, setHeight] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('Never Married');
  const [education, setEducation] = useState('');
  const [income, setIncome] = useState('');
  const [motherTongue, setMotherTongue] = useState('');
  const [diet, setDiet] = useState('');
  const [hobbies, setHobbies] = useState('');
  const [partnerPreferences, setPartnerPreferences] = useState('');
  const [biodata, setBiodata] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  // Matches & Interests state
  const [matches, setMatches] = useState<MatrimonyProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [religionFilter, setReligionFilter] = useState('All');
  const [lookingForFilter, setLookingForFilter] = useState('All');
  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);
  const [sentInterests, setSentInterests] = useState<InterestRecord[]>([]);
  const [receivedInterests, setReceivedInterests] = useState<InterestRecord[]>([]);
  const [interestBusyId, setInterestBusyId] = useState<string | null>(null);
  const [sentContactRequests, setSentContactRequests] = useState<ContactRequestRecord[]>([]);
  const [receivedContactRequests, setReceivedContactRequests] = useState<ContactRequestRecord[]>([]);
  const [contactBusyId, setContactBusyId] = useState<string | null>(null);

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

      // Load shortlist from localStorage
      try {
        const savedShortlist = localStorage.getItem(`sm_shortlist_${uid}`);
        if (savedShortlist) setShortlistedIds(JSON.parse(savedShortlist));
      } catch {
        // ignore storage errors
      }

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
        setHeight(ownProfile.height || '');
        setMaritalStatus(ownProfile.marital_status || 'Never Married');
        setEducation(ownProfile.education || '');
        setIncome(ownProfile.income || '');
        setMotherTongue(ownProfile.mother_tongue || '');
        setDiet(ownProfile.diet || '');
        setHobbies(ownProfile.hobbies || '');
        setPartnerPreferences(ownProfile.partner_preferences || '');
        setBiodata(ownProfile.biodata || '');
        setIsPublic(ownProfile.is_public ?? true);
        setPhotoPreview(ownProfile.photo_url || null);
        const preferred =
          ownProfile.looking_for ||
          (ownProfile.gender === 'Groom' ? 'Bride' : ownProfile.gender === 'Bride' ? 'Groom' : 'All');
        setLookingForFilter(preferred);
      } else {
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

      // Load sent & received interests from Supabase (with localStorage fallback)
      const { data: interestsData, error: interestsError } = await supabase
        .from('matrimony_interests')
        .select('*')
        .or(`sender_id.eq.${uid},receiver_id.eq.${uid}`)
        .order('created_at', { ascending: false });

      if (!interestsError && interestsData) {
        setSentInterests(interestsData.filter((i: InterestRecord) => i.sender_id === uid));
        setReceivedInterests(interestsData.filter((i: InterestRecord) => i.receiver_id === uid));
      } else {
        try {
          const cachedSent = localStorage.getItem(`sm_sent_interests_${uid}`);
          if (cachedSent) setSentInterests(JSON.parse(cachedSent));
        } catch {
          // ignore
        }
      }

      // Load sent & received contact requests from Supabase (with localStorage fallback)
      const { data: contactData, error: contactError } = await supabase
        .from('matrimony_contact_requests')
        .select('*')
        .or(`sender_id.eq.${uid},receiver_id.eq.${uid}`)
        .order('created_at', { ascending: false });

      if (!contactError && contactData) {
        setSentContactRequests(contactData.filter((c: ContactRequestRecord) => c.sender_id === uid));
        setReceivedContactRequests(contactData.filter((c: ContactRequestRecord) => c.receiver_id === uid));
      } else {
        try {
          const cachedContacts = localStorage.getItem(`sm_sent_contacts_${uid}`);
          if (cachedContacts) setSentContactRequests(JSON.parse(cachedContacts));
        } catch {
          // ignore
        }
      }

      setLoading(false);
    };

    loadDashboard();
  }, [router]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileError('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }
    setProfileError('');
    setCropTargetName(file.name);
    setCropTargetSrc(URL.createObjectURL(file));
    e.target.value = '';
  };

  const uploadProfilePhoto = async (uid: string): Promise<string> => {
    if (!photoFile) return myProfile?.photo_url || '';
    try {
      const ext = photoFile.name.split('.').pop() || 'jpg';
      const filePath = `matrimony/${uid}-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('post-images')
        .upload(filePath, photoFile, { upsert: true });

      if (uploadError) {
        console.warn('[SoulMatch] Photo upload error:', uploadError.message);
        return myProfile?.photo_url || '';
      }

      const { data: { publicUrl } } = supabase.storage
        .from('post-images')
        .getPublicUrl(filePath);
      return publicUrl;
    } catch {
      return myProfile?.photo_url || '';
    }
  };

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
      const nextPhotoUrl = await uploadProfilePhoto(userId);
      const payload = {
        id: userId,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: userEmail,
        contact_no: contactNo.trim(),
        photo_url: nextPhotoUrl,
        biodata: biodata.trim(),
        is_public: isPublic,
        age: age ? Number(age) : null,
        gender,
        looking_for: lookingFor,
        religion,
        city: city.trim(),
        profession: profession.trim(),
        height: height.trim(),
        marital_status: maritalStatus,
        education: education.trim(),
        income: income.trim(),
        mother_tongue: motherTongue.trim(),
        diet,
        hobbies: hobbies.trim(),
        partner_preferences: partnerPreferences.trim(),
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
        setPhotoFile(null);
        if (data?.photo_url) setPhotoPreview(data.photo_url);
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
    router.replace('/portfolio/projects/matrimony');
  };

  const toggleShortlist = (id: string) => {
    setShortlistedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      if (userId) {
        try {
          localStorage.setItem(`sm_shortlist_${userId}`, JSON.stringify(next));
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  const handleToggleInterest = async (targetId: string) => {
    if (!userId || interestBusyId) return;
    setInterestBusyId(targetId);

    const existing = sentInterests.find((i) => i.receiver_id === targetId);
    try {
      if (existing) {
        const { error } = await supabase
          .from('matrimony_interests')
          .delete()
          .eq('sender_id', userId)
          .eq('receiver_id', targetId);

        if (!error || error.code === '42P01') {
          const next = sentInterests.filter((i) => i.receiver_id !== targetId);
          setSentInterests(next);
          localStorage.setItem(`sm_sent_interests_${userId}`, JSON.stringify(next));
        }
      } else {
        const newRecord: InterestRecord = {
          sender_id: userId,
          receiver_id: targetId,
          status: 'pending',
          created_at: new Date().toISOString(),
        };
        const { data, error } = await supabase
          .from('matrimony_interests')
          .upsert([newRecord], { onConflict: 'sender_id,receiver_id' })
          .select()
          .single();

        const saved = !error && data ? data : newRecord;
        const next = [saved, ...sentInterests];
        setSentInterests(next);
        localStorage.setItem(`sm_sent_interests_${userId}`, JSON.stringify(next));
      }
    } catch {
      // ignore network error
    } finally {
      setInterestBusyId(null);
    }
  };

  const handleRespondInterest = async (senderId: string, status: 'accepted' | 'declined') => {
    if (!userId || interestBusyId) return;
    setInterestBusyId(senderId);

    try {
      const { error } = await supabase
        .from('matrimony_interests')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('sender_id', senderId)
        .eq('receiver_id', userId);

      if (!error) {
        setReceivedInterests((prev) =>
          prev.map((item) => (item.sender_id === senderId ? { ...item, status } : item))
        );
      }
    } finally {
      setInterestBusyId(null);
    }
  };

  const handleRequestContact = async (targetId: string) => {
    if (!userId || contactBusyId) return;
    setContactBusyId(targetId);

    const existing = sentContactRequests.find((c) => c.receiver_id === targetId);
    try {
      if (existing && existing.status === 'pending') {
        const { error } = await supabase
          .from('matrimony_contact_requests')
          .delete()
          .eq('sender_id', userId)
          .eq('receiver_id', targetId);

        if (!error || error.code === '42P01') {
          const next = sentContactRequests.filter((c) => c.receiver_id !== targetId);
          setSentContactRequests(next);
          localStorage.setItem(`sm_sent_contacts_${userId}`, JSON.stringify(next));
        }
      } else if (!existing) {
        const newReq: ContactRequestRecord = {
          sender_id: userId,
          receiver_id: targetId,
          status: 'pending',
          created_at: new Date().toISOString(),
        };
        const { data, error } = await supabase
          .from('matrimony_contact_requests')
          .upsert([newReq], { onConflict: 'sender_id,receiver_id' })
          .select()
          .single();

        const saved = !error && data ? data : newReq;
        const next = [saved, ...sentContactRequests];
        setSentContactRequests(next);
        localStorage.setItem(`sm_sent_contacts_${userId}`, JSON.stringify(next));
      }
    } finally {
      setContactBusyId(null);
    }
  };

  const handleRespondContact = async (senderId: string, status: 'approved' | 'declined') => {
    if (!userId || contactBusyId) return;
    setContactBusyId(senderId);

    try {
      const { error } = await supabase
        .from('matrimony_contact_requests')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('sender_id', senderId)
        .eq('receiver_id', userId);

      if (!error) {
        setReceivedContactRequests((prev) =>
          prev.map((item) => (item.sender_id === senderId ? { ...item, status } : item))
        );
      }
    } finally {
      setContactBusyId(null);
    }
  };

  const filteredMatches = matches.filter((m) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      `${m.first_name} ${m.last_name}`.toLowerCase().includes(query) ||
      (m.city || '').toLowerCase().includes(query) ||
      (m.profession || '').toLowerCase().includes(query) ||
      (m.education || '').toLowerCase().includes(query);

    const matchesReligion =
      religionFilter === 'All' || (m.religion || '').toLowerCase() === religionFilter.toLowerCase();

    const targetGender =
      lookingFor ||
      (gender === 'Groom' ? 'Bride' : gender === 'Bride' ? 'Groom' : '');

    const matchesLookingFor = targetGender
      ? (m.gender || '').toLowerCase() === targetGender.toLowerCase()
      : lookingForFilter === 'All' || (m.gender || '').toLowerCase() === lookingForFilter.toLowerCase();

    return matchesSearch && matchesReligion && matchesLookingFor;
  });

  const shortlistedProfiles = matches.filter((m) => shortlistedIds.includes(m.id));
  const pendingReceivedCount = receivedInterests.filter((i) => i.status === 'pending').length;
  const pendingContactCount = receivedContactRequests.filter((c) => c.status === 'pending').length;
  const totalNotificationsCount = pendingReceivedCount + pendingContactCount;

  // Profile completeness calculation
  const completenessFields = [
    firstName, lastName, contactNo, age, gender, lookingFor,
    religion, city, profession, education, height, motherTongue, diet, biodata,
  ];
  const filledCount = completenessFields.filter((v) => String(v || '').trim().length > 0).length;
  const completenessPct = Math.round((filledCount / completenessFields.length) * 100);

  if (loading) {
    return (
      <div className="smd-loading" role="status" aria-live="polite">
        <div className="smd-splash-icon">
          <i className="fa-solid fa-heart fa-beat"></i>
        </div>
        <h2>SoulMatch</h2>
        <p>Loading your matches &amp; profile...</p>
        <div className="smd-splash-track">
          <div className="smd-splash-bar"></div>
        </div>
        <style jsx>{`
          .smd-loading {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 12px;
            background: linear-gradient(135deg, #fff5f8 0%, #ffe6ee 50%, #fff0f5 100%);
            font-family: 'Poppins', sans-serif;
            padding: 24px;
            text-align: center;
          }
          .smd-splash-icon {
            width: 76px;
            height: 76px;
            border-radius: 50%;
            background: linear-gradient(135deg, #ff4d79, #ff7597);
            color: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 32px;
            box-shadow: 0 16px 36px rgba(255, 77, 121, 0.3);
            margin-bottom: 4px;
          }
          .smd-loading h2 {
            font-size: 28px;
            font-weight: 800;
            color: #ff4d79;
            margin: 0;
          }
          .smd-loading p {
            font-size: 14px;
            color: #6b4b57;
            margin: 0;
          }
          .smd-splash-track {
            width: 220px;
            height: 5px;
            border-radius: 999px;
            background: rgba(255, 77, 121, 0.16);
            overflow: hidden;
            margin-top: 6px;
          }
          .smd-splash-bar {
            width: 45%;
            height: 100%;
            border-radius: 999px;
            background: linear-gradient(90deg, #ff4d79, #ff85a3);
            animation: smdSplashSlide 1.15s ease-in-out infinite;
          }
          @keyframes smdSplashSlide {
            0% { transform: translateX(-110%); }
            100% { transform: translateX(240%); }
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
          <div className="smd-top-row">
            <Link href="/portfolio/projects/matrimony" className="smd-logo">
              <i className="fa-solid fa-heart"></i> SoulMatch
            </Link>

            <div className="smd-user-actions">
              <span className="smd-welcome">
                Hi, {firstName || userEmail.split('@')[0]}
              </span>
              <button type="button" className="smd-logout-btn" onClick={handleLogout}>
                <i className="fa-solid fa-right-from-bracket"></i> <span>Logout</span>
              </button>
            </div>
          </div>

          <nav className="smd-tabs" aria-label="Dashboard sections">
            <button
              type="button"
              className={activeTab === 'matches' ? 'active' : ''}
              onClick={() => setActiveTab('matches')}
            >
              <i className="fa-solid fa-users"></i> Matches
            </button>
            <button
              type="button"
              className={activeTab === 'interests' ? 'active' : ''}
              onClick={() => setActiveTab('interests')}
            >
              <i className="fa-solid fa-heart-pulse"></i> Interests
              {totalNotificationsCount > 0 && <span className="smd-badge">{totalNotificationsCount}</span>}
            </button>
            <button
              type="button"
              className={activeTab === 'shortlist' ? 'active' : ''}
              onClick={() => setActiveTab('shortlist')}
            >
              <i className="fa-solid fa-bookmark"></i> Shortlist ({shortlistedIds.length})
            </button>
            <button
              type="button"
              className={activeTab === 'profile' ? 'active' : ''}
              onClick={() => setActiveTab('profile')}
            >
              <i className="fa-solid fa-user"></i> My Profile
            </button>
          </nav>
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
              <div className="smd-banner-tag">
                <i className={`fa-solid ${isPublic ? 'fa-globe' : 'fa-lock'}`}></i>
                {isPublic ? 'Public Profile' : 'Private Profile'} • {completenessPct}% Complete
              </div>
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
            <button
              type="button"
              className={`smd-stat-pill ${activeTab === 'matches' ? 'active' : ''}`}
              onClick={() => setActiveTab('matches')}
            >
              <strong>{filteredMatches.length}</strong>
              <span>Matches</span>
            </button>
            <button
              type="button"
              className={`smd-stat-pill ${activeTab === 'interests' && interestSubTab === 'sent' ? 'active' : ''}`}
              onClick={() => {
                setInterestSubTab('sent');
                setActiveTab('interests');
              }}
            >
              <strong>{sentInterests.length}</strong>
              <span>Sent</span>
            </button>
            <button
              type="button"
              className={`smd-stat-pill ${activeTab === 'interests' && interestSubTab === 'received' ? 'active' : ''}`}
              onClick={() => {
                setInterestSubTab('received');
                setActiveTab('interests');
              }}
            >
              <strong>{receivedInterests.length}</strong>
              <span>Received</span>
            </button>
            <button
              type="button"
              className={`smd-stat-pill ${activeTab === 'shortlist' ? 'active' : ''}`}
              onClick={() => setActiveTab('shortlist')}
            >
              <strong>{shortlistedIds.length}</strong>
              <span>Shortlisted</span>
            </button>
          </div>
        </section>

        {/* Contact Request Notification Alert */}
        {pendingContactCount > 0 && (
          <div className="smd-contact-notice">
            <div>
              <i className="fa-solid fa-bell"></i>
              <span>
                <strong>{pendingContactCount}</strong> member{pendingContactCount > 1 ? 's have' : ' has'} requested your contact info. Approve or decline in Contact Requests.
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setInterestSubTab('contacts');
                setActiveTab('interests');
              }}
            >
              Review Requests
            </button>
          </div>
        )}

        {/* Browse Matches Tab */}
        {activeTab === 'matches' && (
          <section>
            <div className="smd-filter-bar">
              <div className="smd-search-wrap">
                <i className="fa-solid fa-magnifying-glass"></i>
                <input
                  type="text"
                  placeholder="Search by name, city, profession, or education..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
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
                <option value="Jain">Jain</option>
                <option value="Buddhist">Buddhist</option>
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
                  const sentRecord = sentInterests.find((i) => i.receiver_id === profile.id);
                  const isInterested = !!sentRecord;
                  return (
                    <article key={profile.id} className="smd-card">
                      <div className="smd-card-img" onClick={() => setSelectedProfile(profile)}>
                        {profile.photo_url ? (
                          <img src={profile.photo_url} alt={`${profile.first_name} ${profile.last_name}`} />
                        ) : (
                          <div className="smd-card-placeholder">
                            <span>{(profile.first_name[0] || 'S').toUpperCase()}</span>
                          </div>
                        )}
                        {profile.religion && <span className="smd-tag">{profile.religion}</span>}
                        {profile.marital_status && (
                          <span className="smd-tag-left">{profile.marital_status}</span>
                        )}
                      </div>

                      <div className="smd-card-body">
                        <div className="smd-card-title-row">
                          <h3>
                            {profile.first_name} {profile.last_name}
                            {profile.age ? `, ${profile.age}` : ''}
                          </h3>
                          {profile.height && <span className="smd-chip-mini">{profile.height}</span>}
                        </div>

                        <p className="smd-meta">
                          <i className="fa-solid fa-briefcase"></i> {profile.profession || 'Member'}
                          {profile.city ? ` • ${profile.city}` : ''}
                        </p>

                        {(profile.education || profile.mother_tongue) && (
                          <div className="smd-mini-chips">
                            {profile.education && <span>{profile.education}</span>}
                            {profile.mother_tongue && <span>{profile.mother_tongue}</span>}
                            {profile.diet && <span>{profile.diet}</span>}
                          </div>
                        )}

                        <p className="smd-bio">{profile.biodata || 'Looking for a meaningful life partnership.'}</p>

                        <div className="smd-card-actions">
                          <button
                            type="button"
                            className={`smd-btn-interest ${isInterested ? 'sent' : ''}`}
                            disabled={interestBusyId === profile.id}
                            onClick={() => handleToggleInterest(profile.id)}
                          >
                            <i className={`fa-${isInterested ? 'solid' : 'regular'} fa-heart`}></i>
                            {sentRecord?.status === 'accepted'
                              ? 'Accepted'
                              : isInterested
                              ? 'Interest Sent'
                              : 'Express Interest'}
                          </button>
                          <button
                            type="button"
                            className="smd-btn-view"
                            onClick={() => setSelectedProfile(profile)}
                            title="View full profile"
                          >
                            <i className="fa-regular fa-eye"></i>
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

        {/* Interests & Contact Requests Tab */}
        {activeTab === 'interests' && (
          <section>
            <div className="smd-subtabs" style={{ flexWrap: 'wrap' }}>
              <button
                type="button"
                className={interestSubTab === 'received' ? 'active' : ''}
                onClick={() => setInterestSubTab('received')}
              >
                <i className="fa-solid fa-inbox"></i> Received ({receivedInterests.length})
              </button>
              <button
                type="button"
                className={interestSubTab === 'sent' ? 'active' : ''}
                onClick={() => setInterestSubTab('sent')}
              >
                <i className="fa-solid fa-paper-plane"></i> Sent ({sentInterests.length})
              </button>
              <button
                type="button"
                className={interestSubTab === 'contacts' ? 'active' : ''}
                onClick={() => setInterestSubTab('contacts')}
              >
                <i className="fa-solid fa-address-book"></i> Contact Requests ({receivedContactRequests.length})
              </button>
            </div>

            {interestSubTab === 'contacts' ? (
              receivedContactRequests.length === 0 ? (
                <div className="smd-empty">
                  <i className="fa-regular fa-address-book"></i>
                  <h3>No contact requests yet</h3>
                  <p>When another member requests your phone or email, you can approve or decline it here.</p>
                </div>
              ) : (
                <div className="smd-grid">
                  {receivedContactRequests.map((req) => {
                    const requester = matches.find((m) => m.id === req.sender_id);
                    return (
                      <article key={req.sender_id} className="smd-card">
                        <div className="smd-card-body">
                          <div className="smd-interest-header">
                            <div className="smd-interest-avatar">
                              {requester?.photo_url ? (
                                <img src={requester.photo_url} alt={requester.first_name} />
                              ) : (
                                <span>{(requester?.first_name?.[0] || 'M').toUpperCase()}</span>
                              )}
                            </div>
                            <div>
                              <h3>
                                {requester ? `${requester.first_name} ${requester.last_name}` : 'SoulMatch Member'}
                                {requester?.age ? `, ${requester.age}` : ''}
                              </h3>
                              <p className="smd-meta">
                                {requester?.profession || 'Member'}
                                {requester?.city ? ` • ${requester.city}` : ''}
                              </p>
                            </div>
                            <span className={`smd-status-pill ${req.status === 'approved' ? 'accepted' : req.status}`}>
                              {req.status}
                            </span>
                          </div>

                          <p className="smd-bio">
                            Requested access to your contact number and email address.
                          </p>

                          <div className="smd-card-actions">
                            {req.status === 'pending' ? (
                              <>
                                <button
                                  type="button"
                                  className="smd-btn-interest"
                                  disabled={contactBusyId === req.sender_id}
                                  onClick={() => handleRespondContact(req.sender_id, 'approved')}
                                >
                                  <i className="fa-solid fa-check"></i> Approve Contact
                                </button>
                                <button
                                  type="button"
                                  className="smd-btn-decline"
                                  disabled={contactBusyId === req.sender_id}
                                  onClick={() => handleRespondContact(req.sender_id, 'declined')}
                                >
                                  <i className="fa-solid fa-xmark"></i> Decline
                                </button>
                                {requester && (
                                  <button
                                    type="button"
                                    className="smd-btn-view-profile"
                                    onClick={() => setSelectedProfile(requester)}
                                  >
                                    <i className="fa-regular fa-eye"></i> View Profile
                                  </button>
                                )}
                              </>
                            ) : (
                              requester && (
                                <button
                                  type="button"
                                  className="smd-btn-interest sent"
                                  onClick={() => setSelectedProfile(requester)}
                                >
                                  <i className="fa-regular fa-eye"></i> View Profile
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )
            ) : interestSubTab === 'received' ? (
              receivedInterests.length === 0 ? (
                <div className="smd-empty">
                  <i className="fa-regular fa-envelope-open"></i>
                  <h3>No interests received yet</h3>
                  <p>Keep your profile public and complete to receive match interests from other members.</p>
                </div>
              ) : (
                <div className="smd-grid">
                  {receivedInterests.map((item) => {
                    const sender = matches.find((m) => m.id === item.sender_id);
                    return (
                      <article key={item.sender_id} className="smd-card">
                        <div className="smd-card-body">
                          <div className="smd-interest-header">
                            <div className="smd-interest-avatar">
                              {sender?.photo_url ? (
                                <img src={sender.photo_url} alt={sender.first_name} />
                              ) : (
                                <span>{(sender?.first_name?.[0] || 'M').toUpperCase()}</span>
                              )}
                            </div>
                            <div>
                              <h3>
                                {sender ? `${sender.first_name} ${sender.last_name}` : 'SoulMatch Member'}
                                {sender?.age ? `, ${sender.age}` : ''}
                              </h3>
                              <p className="smd-meta">
                                {sender?.profession || 'Member'}
                                {sender?.city ? ` • ${sender.city}` : ''}
                              </p>
                            </div>
                            <span className={`smd-status-pill ${item.status}`}>
                              {item.status}
                            </span>
                          </div>

                          <p className="smd-bio">
                            {sender?.biodata || 'Expressed interest in connecting with your profile.'}
                          </p>

                          <div className="smd-card-actions">
                            {item.status === 'pending' ? (
                              <>
                                <button
                                  type="button"
                                  className="smd-btn-interest"
                                  disabled={interestBusyId === item.sender_id}
                                  onClick={() => handleRespondInterest(item.sender_id, 'accepted')}
                                >
                                  <i className="fa-solid fa-check"></i> Accept
                                </button>
                                <button
                                  type="button"
                                  className="smd-btn-decline"
                                  disabled={interestBusyId === item.sender_id}
                                  onClick={() => handleRespondInterest(item.sender_id, 'declined')}
                                >
                                  <i className="fa-solid fa-xmark"></i> Decline
                                </button>
                                {sender && (
                                  <button
                                    type="button"
                                    className="smd-btn-view-profile"
                                    onClick={() => setSelectedProfile(sender)}
                                  >
                                    <i className="fa-regular fa-eye"></i> View Profile
                                  </button>
                                )}
                              </>
                            ) : (
                              sender && (
                                <button
                                  type="button"
                                  className="smd-btn-interest sent"
                                  onClick={() => setSelectedProfile(sender)}
                                >
                                  <i className="fa-regular fa-eye"></i> View Profile
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )
            ) : sentInterests.length === 0 ? (
              <div className="smd-empty">
                <i className="fa-regular fa-paper-plane"></i>
                <h3>No interests sent yet</h3>
                <p>Browse matches and tap &ldquo;Express Interest&rdquo; to connect with someone.</p>
              </div>
            ) : (
              <div className="smd-grid">
                {sentInterests.map((item) => {
                  const receiver = matches.find((m) => m.id === item.receiver_id);
                  return (
                    <article key={item.receiver_id} className="smd-card">
                      <div className="smd-card-body">
                        <div className="smd-interest-header">
                          <div className="smd-interest-avatar">
                            {receiver?.photo_url ? (
                              <img src={receiver.photo_url} alt={receiver.first_name} />
                            ) : (
                              <span>{(receiver?.first_name?.[0] || 'M').toUpperCase()}</span>
                            )}
                          </div>
                          <div>
                            <h3>
                              {receiver ? `${receiver.first_name} ${receiver.last_name}` : 'SoulMatch Member'}
                              {receiver?.age ? `, ${receiver.age}` : ''}
                            </h3>
                            <p className="smd-meta">
                              {receiver?.profession || 'Member'}
                              {receiver?.city ? ` • ${receiver.city}` : ''}
                            </p>
                          </div>
                          <span className={`smd-status-pill ${item.status}`}>
                            {item.status}
                          </span>
                        </div>

                        <div className="smd-card-actions">
                          {receiver && (
                            <button
                              type="button"
                              className="smd-btn-interest sent"
                              onClick={() => setSelectedProfile(receiver)}
                            >
                              View Profile
                            </button>
                          )}
                          <button
                            type="button"
                            className="smd-btn-decline"
                            disabled={interestBusyId === item.receiver_id}
                            onClick={() => handleToggleInterest(item.receiver_id)}
                          >
                            Withdraw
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
                    <div className="smd-card-img" onClick={() => setSelectedProfile(profile)}>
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
                          onClick={() => setSelectedProfile(profile)}
                        >
                          View Profile
                        </button>
                        <button
                          type="button"
                          className="smd-btn-decline"
                          onClick={() => toggleShortlist(profile.id)}
                        >
                          Remove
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
            <div className="smd-profile-head">
              <div>
                <h2>My Matrimonial Profile</h2>
                <p className="smd-subtitle">
                  Keep your details up to date so compatible matches can find you.
                </p>
              </div>
              <div className="smd-completeness-box">
                <span>Completeness: <strong>{completenessPct}%</strong></span>
                <div className="smd-progress-track">
                  <div className="smd-progress-fill" style={{ width: `${completenessPct}%` }} />
                </div>
              </div>
            </div>

            {profileError && <div className="smd-alert error">{profileError}</div>}
            {profileNotice && <div className="smd-alert success">{profileNotice}</div>}

            <form onSubmit={handleSaveProfile} className="smd-form">
              <div className="smd-photo-edit-row">
                <div className="smd-photo-edit-preview">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Profile preview" />
                  ) : (
                    <span>{(firstName[0] || userEmail[0] || 'S').toUpperCase()}</span>
                  )}
                </div>
                <div className="smd-photo-edit-actions">
                  <label htmlFor="smd-photo-input" className="smd-photo-upload-btn">
                    <i className="fa-solid fa-camera"></i> {photoPreview ? 'Change Profile Photo' : 'Upload Profile Photo'}
                  </label>
                  <input
                    id="smd-photo-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/*"
                    onChange={handlePhotoChange}
                    style={{ display: 'none' }}
                  />
                  <small>
                    {photoFile ? `Selected: ${photoFile.name} (click Save below to apply)` : 'JPG, PNG or WEBP'}
                  </small>
                </div>
              </div>

              <div className="smd-row">
                <div className="smd-field">
                  <label>First Name *</label>
                  <input value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                </div>
                <div className="smd-field">
                  <label>Last Name *</label>
                  <input value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                </div>
              </div>

              <div className="smd-row">
                <div className="smd-field">
                  <label>Email</label>
                  <input value={userEmail} disabled />
                </div>
                <div className="smd-field">
                  <label>Contact Number *</label>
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
                    <option value="Jain">Jain</option>
                    <option value="Buddhist">Buddhist</option>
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

              <div className="smd-row">
                <div className="smd-field">
                  <label>Education</label>
                  <input
                    placeholder="e.g. B.Tech / MBA"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                  />
                </div>
                <div className="smd-field">
                  <label>Height</label>
                  <input
                    placeholder={`e.g. 5'8"`}
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                  />
                </div>
                <div className="smd-field">
                  <label>Marital Status</label>
                  <select value={maritalStatus} onChange={(e) => setMaritalStatus(e.target.value)}>
                    <option value="Never Married">Never Married</option>
                    <option value="Divorced">Divorced</option>
                    <option value="Widowed">Widowed</option>
                    <option value="Awaiting Divorce">Awaiting Divorce</option>
                  </select>
                </div>
              </div>

              <div className="smd-row">
                <div className="smd-field">
                  <label>Mother Tongue</label>
                  <input
                    placeholder="e.g. Marathi, Hindi"
                    value={motherTongue}
                    onChange={(e) => setMotherTongue(e.target.value)}
                  />
                </div>
                <div className="smd-field">
                  <label>Diet</label>
                  <select value={diet} onChange={(e) => setDiet(e.target.value)}>
                    <option value="">Select</option>
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                    <option value="Eggetarian">Eggetarian</option>
                    <option value="Vegan">Vegan</option>
                  </select>
                </div>
                <div className="smd-field">
                  <label>Annual Income</label>
                  <input
                    placeholder="e.g. ₹12–18 LPA"
                    value={income}
                    onChange={(e) => setIncome(e.target.value)}
                  />
                </div>
              </div>

              <div className="smd-row">
                <div className="smd-field">
                  <label>Hobbies &amp; Interests</label>
                  <input
                    placeholder="e.g. Reading, Travel, Music"
                    value={hobbies}
                    onChange={(e) => setHobbies(e.target.value)}
                  />
                </div>
                <div className="smd-field">
                  <label>Partner Preferences</label>
                  <input
                    placeholder="e.g. Well-educated, family-oriented"
                    value={partnerPreferences}
                    onChange={(e) => setPartnerPreferences(e.target.value)}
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

      {/* Full Profile Detail Modal */}
      {selectedProfile && (
        <div className="smd-modal-backdrop" onClick={() => setSelectedProfile(null)}>
          <div className="smd-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="smd-modal-close"
              onClick={() => setSelectedProfile(null)}
              aria-label="Close profile details"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>

            <div className="smd-modal-top">
              <div
                className={`smd-modal-avatar ${selectedProfile.photo_url ? 'clickable' : ''}`}
                onClick={() => {
                  if (selectedProfile.photo_url) {
                    setPhotoLightboxUrl(selectedProfile.photo_url);
                    setPhotoLightboxName(`${selectedProfile.first_name} ${selectedProfile.last_name}`.trim());
                  }
                }}
                title={selectedProfile.photo_url ? 'Click to view full photo' : undefined}
              >
                {selectedProfile.photo_url ? (
                  <>
                    <img src={selectedProfile.photo_url} alt={selectedProfile.first_name} />
                    <span className="smd-avatar-zoom" aria-hidden="true">
                      <i className="fa-solid fa-magnifying-glass-plus"></i>
                    </span>
                  </>
                ) : (
                  <span>{(selectedProfile.first_name[0] || 'S').toUpperCase()}</span>
                )}
              </div>
              <div>
                <h2>
                  {selectedProfile.first_name} {selectedProfile.last_name}
                  {selectedProfile.age ? `, ${selectedProfile.age}` : ''}
                </h2>
                <p>
                  {selectedProfile.profession || 'Member'}
                  {selectedProfile.city ? ` • ${selectedProfile.city}` : ''}
                </p>
                {selectedProfile.photo_url && (
                  <button
                    type="button"
                    className="smd-view-photo-btn"
                    onClick={() => {
                      setPhotoLightboxUrl(selectedProfile.photo_url);
                      setPhotoLightboxName(`${selectedProfile.first_name} ${selectedProfile.last_name}`.trim());
                    }}
                  >
                    <i className="fa-regular fa-image"></i> View Photo
                  </button>
                )}
              </div>
            </div>

            <div className="smd-detail-grid">
              {selectedProfile.religion && <div><span>Religion</span><strong>{selectedProfile.religion}</strong></div>}
              {selectedProfile.marital_status && <div><span>Marital Status</span><strong>{selectedProfile.marital_status}</strong></div>}
              {selectedProfile.height && <div><span>Height</span><strong>{selectedProfile.height}</strong></div>}
              {selectedProfile.education && <div><span>Education</span><strong>{selectedProfile.education}</strong></div>}
              {selectedProfile.mother_tongue && <div><span>Mother Tongue</span><strong>{selectedProfile.mother_tongue}</strong></div>}
              {selectedProfile.diet && <div><span>Diet</span><strong>{selectedProfile.diet}</strong></div>}
              {selectedProfile.income && <div><span>Income</span><strong>{selectedProfile.income}</strong></div>}
              {selectedProfile.looking_for && <div><span>Looking For</span><strong>{selectedProfile.looking_for}</strong></div>}
            </div>

            {selectedProfile.biodata && (
              <div className="smd-detail-block">
                <h4>About</h4>
                <p>{selectedProfile.biodata}</p>
              </div>
            )}
            {selectedProfile.hobbies && (
              <div className="smd-detail-block">
                <h4>Hobbies &amp; Interests</h4>
                <p>{selectedProfile.hobbies}</p>
              </div>
            )}
            {selectedProfile.partner_preferences && (
              <div className="smd-detail-block">
                <h4>Partner Preferences</h4>
                <p>{selectedProfile.partner_preferences}</p>
              </div>
            )}

            {/* Gated Contact Info Section */}
            <div className="smd-detail-block" style={{ marginTop: '18px', paddingTop: '14px', borderTop: '1px solid #f4dce4' }}>
              <h4>Contact Information</h4>
              {(() => {
                const contactReq = sentContactRequests.find((c) => c.receiver_id === selectedProfile.id);
                if (contactReq?.status === 'approved') {
                  return (
                    <div className="smd-contact-reveal" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                      <span><i className="fa-solid fa-phone"></i> {selectedProfile.contact_no}</span>
                      <span><i className="fa-regular fa-envelope"></i> {selectedProfile.email}</span>
                    </div>
                  );
                }
                if (contactReq?.status === 'pending') {
                  return (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '13px', color: '#b45309', fontWeight: 500 }}>
                        <i className="fa-regular fa-clock"></i> Contact request pending approval
                      </span>
                      <button
                        type="button"
                        className="smd-btn-decline"
                        disabled={contactBusyId === selectedProfile.id}
                        onClick={() => handleRequestContact(selectedProfile.id)}
                      >
                        Cancel Request
                      </button>
                    </div>
                  );
                }
                if (contactReq?.status === 'declined') {
                  return (
                    <span style={{ fontSize: '13px', color: '#b91c1c' }}>
                      <i className="fa-solid fa-circle-xmark"></i> Contact request was declined by this member.
                    </span>
                  );
                }
                return (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '13px', color: '#666' }}>
                      <i className="fa-solid fa-lock"></i> Protected — request permission to view contact details.
                    </span>
                    <button
                      type="button"
                      className="smd-btn-interest"
                      style={{ flex: 'none', padding: '9px 16px' }}
                      disabled={contactBusyId === selectedProfile.id}
                      onClick={() => handleRequestContact(selectedProfile.id)}
                    >
                      <i className="fa-solid fa-address-book"></i> Request Contact Info
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Full-Size Photo Lightbox */}
      {photoLightboxUrl && (
        <div className="smd-lightbox-backdrop" onClick={() => setPhotoLightboxUrl(null)}>
          <div className="smd-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <div className="smd-lightbox-bar">
              <span>{photoLightboxName || 'Profile Photo'}</span>
              <button
                type="button"
                className="smd-lightbox-exit"
                onClick={() => setPhotoLightboxUrl(null)}
                aria-label="Exit photo view"
              >
                <i className="fa-solid fa-xmark"></i> Exit
              </button>
            </div>
            <img src={photoLightboxUrl} alt={photoLightboxName || 'Profile photo'} />
          </div>
        </div>
      )}

      <PhotoCropperModal
        imageSrc={cropTargetSrc}
        fileName={cropTargetName}
        onCancel={() => setCropTargetSrc(null)}
        onConfirm={(croppedFile, previewUrl) => {
          setPhotoFile(croppedFile);
          setPhotoPreview(previewUrl);
          setCropTargetSrc(null);
        }}
      />

      <style jsx global>{`
        .smd-page {
          min-height: 100vh;
          background: linear-gradient(180deg, #fff5f8 0%, #ffffff 45%, #fff8fa 100%);
          color: #2d2d2d;
          font-family: 'Poppins', sans-serif;
          padding-bottom: 48px;
        }
        .smd-container {
          width: 92%;
          max-width: 1200px;
          margin: 0 auto;
        }
        .smd-header {
          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(14px);
          border-bottom: 1px solid #f5dbe3;
          position: sticky;
          top: 0;
          z-index: 40;
        }
        .smd-nav {
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 12px 0;
        }
        .smd-top-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .smd-logo {
          font-size: 22px;
          font-weight: 700;
          color: #ff4d79;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .smd-tabs {
          position: static;
          width: auto;
          z-index: auto;
          background: transparent;
          backdrop-filter: none;
          box-shadow: none;
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          padding-top: 10px;
          border-top: 1px solid #f5dbe3;
        }
        .smd-tabs button {
          border: 1px solid #f4dce4;
          background: #fff;
          color: #555;
          padding: 8px 14px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s ease;
        }
        .smd-tabs button:hover {
          border-color: #ff4d79;
          color: #ff4d79;
        }
        .smd-tabs button.active {
          background: linear-gradient(135deg, #ff4d79, #ff7597);
          border-color: transparent;
          color: #fff;
          box-shadow: 0 6px 16px rgba(255, 77, 121, 0.25);
        }
        .smd-badge {
          background: #fff;
          color: #ff4d79;
          border-radius: 999px;
          padding: 1px 7px;
          font-size: 11px;
          font-weight: 700;
        }
        .smd-tabs button.active .smd-badge {
          background: rgba(255, 255, 255, 0.25);
          color: #fff;
        }
        .smd-user-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .smd-welcome {
          font-size: 13px;
          font-weight: 600;
          color: #444;
        }
        .smd-logout-btn {
          border: 1px solid #f4dce4;
          background: #fff;
          color: #ff4d79;
          padding: 8px 14px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .smd-logout-btn:hover {
          background: #fff0f4;
        }
        .smd-main {
          padding-top: 24px;
        }
        .smd-banner {
          background: linear-gradient(135deg, #ff4d79 0%, #ff7a9c 60%, #ff9eb5 100%);
          color: #fff;
          border-radius: 22px;
          padding: 24px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 24px;
          box-shadow: 0 16px 34px rgba(255, 77, 121, 0.22);
        }
        .smd-contact-notice {
          background: #fff0f4;
          border: 1px solid #f9c8d8;
          border-radius: 14px;
          padding: 12px 16px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          font-size: 13px;
          color: #881337;
        }
        .smd-contact-notice > div {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .smd-contact-notice i {
          color: #ff4d79;
          font-size: 16px;
        }
        .smd-contact-notice button {
          background: #ff4d79;
          color: #fff;
          border: none;
          padding: 8px 14px;
          border-radius: 10px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .smd-banner-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .smd-banner-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 600;
          background: rgba(255, 255, 255, 0.2);
          padding: 3px 10px;
          border-radius: 999px;
          margin-bottom: 6px;
        }
        .smd-avatar {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.25);
          border: 2px solid rgba(255, 255, 255, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 26px;
          font-weight: 700;
          overflow: hidden;
          flex-shrink: 0;
        }
        .smd-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 18%;
        }
        .smd-banner h1 {
          font-size: 22px;
          font-weight: 700;
          margin: 0;
        }
        .smd-banner p {
          font-size: 13px;
          opacity: 0.92;
          margin: 2px 0 0;
        }
        .smd-stats-row {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .smd-stat-pill {
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.28);
          border-radius: 14px;
          padding: 10px 16px;
          text-align: center;
          min-width: 82px;
          color: #fff;
          cursor: pointer;
          transition: background 0.2s ease, transform 0.15s ease, border-color 0.2s ease;
        }
        .smd-stat-pill:hover {
          background: rgba(255, 255, 255, 0.32);
          transform: translateY(-2px);
        }
        .smd-stat-pill.active {
          background: rgba(255, 255, 255, 0.36);
          border-color: #fff;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
        }
        .smd-stat-pill strong {
          display: block;
          font-size: 18px;
          line-height: 1.2;
        }
        .smd-stat-pill span {
          font-size: 11px;
          opacity: 0.92;
        }
        .smd-filter-bar {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 12px;
          margin-bottom: 22px;
        }
        .smd-search-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .smd-search-wrap i {
          position: absolute;
          left: 14px;
          color: #999;
          font-size: 14px;
        }
        .smd-search-wrap input {
          width: 100%;
          padding: 11px 14px 11px 38px;
          border: 1px solid #eed6de;
          border-radius: 12px;
          font-size: 14px;
          background: #fff;
          outline: none;
        }
        .smd-filter-bar select {
          padding: 11px 12px;
          border: 1px solid #eed6de;
          border-radius: 12px;
          font-size: 14px;
          background: #fff;
          outline: none;
        }
        .smd-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 290px), 1fr));
          gap: 20px;
        }
        .smd-card {
          background: #fff;
          border-radius: 18px;
          border: 1px solid #f4dce4;
          overflow: hidden;
          box-shadow: 0 8px 22px rgba(255, 77, 121, 0.06);
          display: flex;
          flex-direction: column;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .smd-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 14px 28px rgba(255, 77, 121, 0.12);
        }
        .smd-card-img {
          height: 210px;
          position: relative;
          background: #ffeef4;
          cursor: pointer;
          overflow: hidden;
        }
        .smd-card-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 18%;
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
          font-size: 11px;
          font-weight: 600;
        }
        .smd-tag-left {
          position: absolute;
          top: 12px;
          left: 12px;
          background: rgba(15, 23, 42, 0.72);
          color: #fff;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 500;
        }
        .smd-card-body {
          padding: 18px;
          display: flex;
          flex-direction: column;
          flex: 1;
          gap: 8px;
        }
        .smd-card-title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .smd-card-body h3 {
          font-size: 17px;
          margin: 0;
          color: #1f1f1f;
        }
        .smd-chip-mini {
          font-size: 11px;
          font-weight: 600;
          color: #ff4d79;
          background: #fff0f4;
          padding: 3px 8px;
          border-radius: 8px;
          white-space: nowrap;
        }
        .smd-meta {
          font-size: 13px;
          color: #666;
          margin: 0;
        }
        .smd-mini-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .smd-mini-chips span {
          font-size: 11px;
          background: #f8f2f5;
          color: #555;
          padding: 3px 8px;
          border-radius: 6px;
        }
        .smd-bio {
          font-size: 13px;
          color: #555;
          line-height: 1.5;
          margin: 2px 0 8px;
          flex: 1;
        }
        .smd-card-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: auto;
        }
        .smd-btn-interest {
          flex: 1;
          border: none;
          background: linear-gradient(135deg, #ff4d79, #ff7597);
          color: #fff;
          padding: 10px 12px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }
        .smd-btn-interest.sent {
          background: #ffe9f0;
          color: #ff4d79;
        }
        .smd-btn-view,
        .smd-btn-shortlist {
          border: 1px solid #f0cfd9;
          background: #fff;
          color: #666;
          width: 40px;
          border-radius: 10px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .smd-btn-shortlist.saved {
          background: #fff0f4;
          border-color: #ff4d79;
          color: #ff4d79;
        }
        .smd-btn-decline {
          border: 1px solid #e5e7eb;
          background: #f9fafb;
          color: #555;
          padding: 10px 14px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }
        .smd-btn-view-profile {
          flex: 1 1 100%;
          border: 1px solid #f0cfd9;
          background: #fff8fa;
          color: #ff4d79;
          padding: 9px 12px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          transition: all 0.2s ease;
        }
        .smd-btn-view-profile:hover {
          background: #fff0f4;
          border-color: #ff4d79;
        }
        .smd-subtabs {
          display: flex;
          gap: 10px;
          margin-bottom: 18px;
        }
        .smd-subtabs button {
          border: 1px solid #f4dce4;
          background: #fff;
          color: #555;
          padding: 9px 16px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .smd-subtabs button.active {
          background: #ff4d79;
          border-color: #ff4d79;
          color: #fff;
        }
        .smd-interest-header {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .smd-interest-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: #ffeef4;
          color: #ff4d79;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          overflow: hidden;
          flex-shrink: 0;
        }
        .smd-interest-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 18%;
        }
        .smd-status-pill {
          margin-left: auto;
          font-size: 11px;
          font-weight: 600;
          text-transform: capitalize;
          padding: 4px 10px;
          border-radius: 999px;
        }
        .smd-status-pill.pending {
          background: #fef3c7;
          color: #b45309;
        }
        .smd-status-pill.accepted {
          background: #dcfce7;
          color: #15803d;
        }
        .smd-status-pill.declined {
          background: #fee2e2;
          color: #b91c1c;
        }
        .smd-contact-reveal {
          background: #ecfdf5;
          color: #065f46;
          padding: 8px 12px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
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
          border-radius: 18px;
          padding: 28px;
          border: 1px solid #f4dce4;
        }
        .smd-profile-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }
        .smd-completeness-box {
          min-width: 180px;
          font-size: 12px;
          color: #555;
        }
        .smd-progress-track {
          height: 8px;
          background: #fce7ef;
          border-radius: 999px;
          overflow: hidden;
          margin-top: 6px;
        }
        .smd-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #ff4d79, #ff85a2);
          border-radius: 999px;
          transition: width 0.3s ease;
        }
        .smd-subtitle {
          color: #666;
          font-size: 14px;
          margin: 4px 0 0;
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
        .smd-photo-edit-row {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 14px 16px;
          background: #fff8fa;
          border: 1px dashed #e9bfd0;
          border-radius: 14px;
          flex-wrap: wrap;
        }
        .smd-photo-edit-preview {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: #ffe9f0;
          color: #ff4d79;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 26px;
          font-weight: 700;
          overflow: hidden;
          border: 2px solid #ff4d79;
          flex-shrink: 0;
        }
        .smd-photo-edit-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .smd-photo-edit-actions {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .smd-photo-upload-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          align-self: flex-start;
          background: #fff;
          color: #ff4d79;
          border: 1px solid #f0cfd9;
          padding: 8px 14px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s ease, border-color 0.2s ease;
        }
        .smd-photo-upload-btn:hover {
          background: #fff0f4;
          border-color: #ff4d79;
        }
        .smd-photo-edit-actions small {
          font-size: 12px;
          color: #666;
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
          font-family: inherit;
        }
        .smd-field input:focus,
        .smd-field select:focus,
        .smd-field textarea:focus {
          border-color: #ff4d79;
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
          background: linear-gradient(135deg, #ff4d79, #ff7597);
          color: #fff;
          border: none;
          padding: 12px 24px;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 8px 20px rgba(255, 77, 121, 0.25);
        }
        .smd-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          z-index: 60;
        }
        .smd-modal {
          background: #fff;
          border-radius: 22px;
          width: 100%;
          max-width: 580px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 26px;
          position: relative;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.22);
        }
        .smd-modal-close {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: none;
          background: #fff0f4;
          color: #ff4d79;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .smd-modal-top {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 18px;
          padding-right: 36px;
        }
        .smd-modal-avatar {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: #ffeef4;
          color: #ff4d79;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          font-weight: 700;
          overflow: hidden;
          flex-shrink: 0;
          position: relative;
        }
        .smd-modal-avatar.clickable {
          cursor: pointer;
          border: 2px solid #ff4d79;
        }
        .smd-avatar-zoom {
          position: absolute;
          bottom: 2px;
          right: 2px;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: rgba(255, 77, 121, 0.92);
          color: #fff;
          font-size: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .smd-modal-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 18%;
        }
        .smd-view-photo-btn {
          margin-top: 6px;
          border: 1px solid #f0cfd9;
          background: #fff8fa;
          color: #ff4d79;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }
        .smd-view-photo-btn:hover {
          background: #ffeef4;
          border-color: #ff4d79;
        }
        .smd-lightbox-backdrop {
          position: fixed;
          inset: 0;
          z-index: 80;
          background: rgba(15, 23, 42, 0.88);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .smd-lightbox-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          max-width: 92vw;
          max-height: 92vh;
        }
        .smd-lightbox-bar {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          color: #fff;
          font-size: 15px;
          font-weight: 600;
        }
        .smd-lightbox-exit {
          border: 1px solid rgba(255, 255, 255, 0.35);
          background: rgba(255, 255, 255, 0.14);
          color: #fff;
          padding: 7px 14px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .smd-lightbox-exit:hover {
          background: #ff4d79;
          border-color: #ff4d79;
        }
        .smd-lightbox-inner img {
          max-width: 92vw;
          max-height: 80vh;
          border-radius: 16px;
          object-fit: contain;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
          background: #111827;
        }
        .smd-modal-top h2 {
          margin: 0;
          font-size: 20px;
        }
        .smd-modal-top p {
          margin: 2px 0 0;
          font-size: 13px;
          color: #666;
        }
        .smd-detail-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 10px;
          margin-bottom: 16px;
        }
        .smd-detail-grid div {
          background: #fff8fa;
          border: 1px solid #f4dce4;
          border-radius: 10px;
          padding: 10px 12px;
        }
        .smd-detail-grid span {
          display: block;
          font-size: 11px;
          color: #888;
        }
        .smd-detail-grid strong {
          font-size: 13px;
          color: #2d2d2d;
        }
        .smd-detail-block {
          margin-top: 12px;
        }
        .smd-detail-block h4 {
          font-size: 13px;
          color: #ff4d79;
          margin: 0 0 4px;
        }
        .smd-detail-block p {
          font-size: 13px;
          color: #444;
          line-height: 1.6;
          margin: 0;
        }
        button:active {
          transform: scale(0.96);
        }
        @media (max-width: 768px) {
          .smd-container {
            width: 94%;
          }
          .smd-nav {
            gap: 10px;
            padding: 10px 0 12px;
          }
          .smd-logo {
            font-size: 20px;
          }
          .smd-logout-btn {
            padding: 7px 12px;
            font-size: 12.5px;
          }
          .smd-tabs {
            order: 3;
            width: 100%;
            flex-wrap: nowrap;
            overflow-x: auto;
            padding-top: 8px;
            padding-bottom: 4px;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
          }
          .smd-tabs::-webkit-scrollbar {
            display: none;
          }
          .smd-tabs button {
            white-space: nowrap;
            flex-shrink: 0;
            padding: 7px 12px;
            font-size: 12.5px;
          }
          .smd-welcome {
            display: none;
          }
          .smd-main {
            padding-top: 16px;
          }
          .smd-banner {
            padding: 18px 16px;
            border-radius: 18px;
            gap: 14px;
            margin-bottom: 18px;
          }
          .smd-avatar {
            width: 54px;
            height: 54px;
            font-size: 20px;
          }
          .smd-banner h1 {
            font-size: 19px;
          }
          .smd-stats-row {
            width: 100%;
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
          }
          .smd-stat-pill {
            min-width: 0;
            padding: 8px 6px;
            border-radius: 12px;
          }
          .smd-stat-pill strong {
            font-size: 16px;
          }
          .smd-filter-bar {
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin-bottom: 16px;
          }
          .smd-search-wrap {
            grid-column: 1 / -1;
          }
          .smd-card-img {
            height: 240px;
          }
          .smd-profile-card {
            padding: 18px;
          }
          .smd-save-btn {
            width: 100%;
          }
          .smd-modal-backdrop {
            padding: 10px;
            align-items: flex-end;
          }
          .smd-modal {
            border-radius: 22px 22px 16px 16px;
            padding: 20px 18px;
            max-height: 88svh;
          }
        }
      `}</style>
    </div>
  );
}
