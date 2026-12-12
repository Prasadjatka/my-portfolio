'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import PhotoCropperModal from './PhotoCropperModal';

export default function SoulMatch() {
  const router = useRouter();

  // Auth session state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRedirectingDashboard, setIsRedirectingDashboard] = useState(false);

  // Registration dialog state
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoName, setPhotoName] = useState('');
  const [cropTargetSrc, setCropTargetSrc] = useState<string | null>(null);
  const [cropTargetName, setCropTargetName] = useState('');
  const [biodata, setBiodata] = useState('');
  const [isPublicProfile, setIsPublicProfile] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(false);
  // Step 4: Personal & Lifestyle Details
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [lookingFor, setLookingFor] = useState('');
  const [religion, setReligion] = useState('');
  const [city, setCity] = useState('');
  const [profession, setProfession] = useState('');
  const [education, setEducation] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('Never Married');
  const [height, setHeight] = useState('');
  const [motherTongue, setMotherTongue] = useState('');
  const [diet, setDiet] = useState('');
  const [otp, setOtp] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Login dialog state
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginMessage, setLoginMessage] = useState('');
  const [loginError, setLoginError] = useState('');

  // Forgot Password dialog state
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotStage, setForgotStage] = useState<1 | 2 | 3>(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotPhone, setForgotPhone] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotMatchedUuid, setForgotMatchedUuid] = useState<string | null>(null);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');

  useEffect(() => {
    // Inject FontAwesome globally if not already declared in layout framework layers
    if (!document.getElementById('soulmatch-fa')) {
      const link = document.createElement('link');
      link.id = 'soulmatch-fa';
      link.rel = 'stylesheet';
      link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css';
      document.head.appendChild(link);
    }

    // Active Navigation Highlighting Scroll Script
    const handleScroll = () => {
      const sections = document.querySelectorAll('section[id], footer[id]');
      const navLinks = document.querySelectorAll('.nav-links a');
      let current = '';

      sections.forEach((section) => {
        const element = section as HTMLElement;
        const sectionTop = element.offsetTop - 120;
        if (window.scrollY >= sectionTop) {
          const id = element.getAttribute('id');
          if (id) current = id;
        }
      });

      navLinks.forEach((link) => {
        const element = link as HTMLElement;
        element.style.color = '#333';

        if (element.getAttribute('href') === '#' + current) {
          element.style.color = '#ff4d79';
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsLoggedIn(!!session);
      if (!session) setIsRedirectingDashboard(false);
    };
    checkSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session);
      if (!session) setIsRedirectingDashboard(false);
    });

    const handlePageShow = () => setIsRedirectingDashboard(false);
    window.addEventListener('pageshow', handlePageShow);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsRegisterOpen(false);
        setIsLoginOpen(false);
        setIsForgotOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('keydown', handleKeyDown);
      authListener.subscription.unsubscribe();
    };
  }, []);

  const resetRegistrationForm = () => {
    setStep(1);
    setFirstName('');
    setLastName('');
    setEmail('');
    setContactNo('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setPhotoPreview(null);
    setPhotoFile(null);
    setPhotoName('');
    setBiodata('');
    setIsPublicProfile(true);
    setAgreeTerms(false);
    setAge('');
    setGender('');
    setLookingFor('');
    setReligion('');
    setCity('');
    setProfession('');
    setEducation('');
    setMaritalStatus('Never Married');
    setHeight('');
    setMotherTongue('');
    setDiet('');
    setOtp('');
    setFormError('');
    setIsSubmitting(false);
    setIsSubmitted(false);
  };

  const openRegisterModal = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setIsLoginOpen(false);
    resetRegistrationForm();
    setIsRegisterOpen(true);
  };

  const openLoginModal = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setIsRegisterOpen(false);
    setIsForgotOpen(false);
    setLoginEmail('');
    setLoginPassword('');
    setShowLoginPassword(false);
    setLoginMessage('');
    setLoginError('');
    setIsLoginOpen(true);
  };

  const openForgotModal = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setIsLoginOpen(false);
    setIsRegisterOpen(false);
    setForgotStage(1);
    setForgotEmail(loginEmail.trim());
    setForgotPhone('');
    setForgotOtp('');
    setForgotNewPassword('');
    setForgotConfirmPassword('');
    setShowForgotPassword(false);
    setForgotMatchedUuid(null);
    setForgotError('');
    setForgotSuccess('');
    setIsForgotOpen(true);
  };

  const handleForgotVerifyIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');

    const trimmedEmail = forgotEmail.trim().toLowerCase();
    const cleanedPhone = forgotPhone.replace(/[\s-]/g, '');

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setForgotError('Please enter your registered email address.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setForgotError('Please enter a valid 10-digit registered mobile number.');
      return;
    }

    setForgotLoading(true);
    try {
      const { data: profile, error } = await supabase
        .from('matrimony_profiles')
        .select('id, email, contact_no')
        .eq('email', trimmedEmail)
        .eq('contact_no', cleanedPhone)
        .maybeSingle();

      if (error || !profile) {
        setForgotError('No SoulMatch profile found with this email and mobile number.');
        return;
      }

      setForgotMatchedUuid(profile.id);
      setForgotStage(2);
    } catch {
      setForgotError('Failed to verify account. Please try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleForgotVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');

    const cleanedOtp = forgotOtp.trim();
    const expectedOtp = generateExpectedOtp(forgotPhone);
    if (!/^\d{6}$/.test(cleanedOtp) || cleanedOtp !== expectedOtp) {
      setForgotError('Invalid OTP. Please enter the correct 6-digit OTP.');
      return;
    }

    setForgotStage(3);
  };

  const handleForgotResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');

    if (forgotNewPassword.length < 6 || forgotNewPassword.length > 29) {
      setForgotError('Password must be 6 to 29 characters.');
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      setForgotError('Passwords do not match.');
      return;
    }
    if (!forgotMatchedUuid) {
      setForgotError('Session expired. Please start over.');
      setForgotStage(1);
      return;
    }

    setForgotLoading(true);
    try {
      const cleanedPhone = forgotPhone.replace(/[\s-]/g, '');
      const { error } = await supabase.rpc('reset_matrimony_password_by_identity', {
        p_user_id: forgotMatchedUuid,
        p_contact_no: cleanedPhone,
        p_new_password: forgotNewPassword,
      });

      if (error) {
        setForgotError(error.message || 'Could not reset password.');
        return;
      }

      setForgotSuccess('Password updated successfully! You can now sign in with your new password.');
    } catch {
      setForgotError('Failed to reset password. Please try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  const validateStep1 = (): boolean => {
    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedEmail = email.trim();
    const cleanedPhone = contactNo.replace(/[\s-]/g, '');

    if (!trimmedFirst || trimmedFirst.length < 2 || !/^[a-zA-Z\s'-]+$/.test(trimmedFirst)) {
      setFormError('Please enter a valid first name (at least 2 letters).');
      return false;
    }
    if (!trimmedLast || trimmedLast.length < 2 || !/^[a-zA-Z\s'-]+$/.test(trimmedLast)) {
      setFormError('Please enter a valid last name (at least 2 letters).');
      return false;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return false;
    }
    if (!cleanedPhone || !/^(?:\+?\d{1,3})?[6-9]\d{9}$/.test(cleanedPhone)) {
      setFormError('Please enter a valid 10-digit contact number.');
      return false;
    }

    setFormError('');
    return true;
  };

  const validateStep2 = (): boolean => {
    if (!password || password.length < 6 || password.length > 29) {
      setFormError('Password must be between 6 and 29 characters.');
      return false;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return false;
    }

    setFormError('');
    return true;
  };

  const handleNextStep = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handlePreviousStep = () => {
    setFormError('');
    if (step === 2) setStep(1);
    if (step === 3) setStep(2);
    if (step === 4) setStep(3);
    if (step === 5) setStep(4);
  };

  const generateExpectedOtp = (phoneNumber: string): string => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    // First two digits: tomorrow's date, 0 replaced with 9
    const part1 = String(tomorrow.getDate()).padStart(2, '0').replace(/0/g, '9');

    // Second two digits: next month number (1-12), 0 replaced with 8
    const nextMonth = ((today.getMonth() + 1) % 12) + 1;
    const part2 = String(nextMonth).padStart(2, '0').replace(/0/g, '8');

    // Last two digits: sum of phone number's last two digits, 0 replaced with 7
    const digits = phoneNumber.replace(/\D/g, '');
    const lastTwoSum =
      Number(digits[digits.length - 2] || 0) + Number(digits[digits.length - 1] || 0);
    const part3 = String(lastTwoSum).padStart(2, '0').replace(/0/g, '7');

    return `${part1}${part2}${part3}`;
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setFormError('Only JPG, PNG, or WEBP images are allowed.');
      return;
    }

    setFormError('');
    setCropTargetName(file.name);
    setCropTargetSrc(URL.createObjectURL(file));
    e.target.value = '';
  };

  const uploadMatrimonyPhoto = async (userId: string): Promise<string> => {
    if (!photoFile) return '';
    try {
      const ext = photoFile.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `${userId}/matrimony_avatar_${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('post-images')
        .upload(filePath, photoFile, {
          cacheControl: '3600',
          upsert: true,
          contentType: photoFile.type || 'image/jpeg',
        });

      if (uploadError) {
        console.warn('[SoulMatch] Avatar upload skipped:', uploadError.message);
        return '';
      }

      const { data: { publicUrl } } = supabase.storage
        .from('post-images')
        .getPublicUrl(filePath);
      return publicUrl;
    } catch (err) {
      console.warn('[SoulMatch] Avatar upload error:', err);
      return '';
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (step === 3) {
      if (!photoPreview) {
        setFormError('Please upload a profile photo.');
        return;
      }
      if (!biodata.trim()) {
        setFormError('Please enter a short biodata about yourself.');
        return;
      }

      setStep(4);
      return;
    }

    if (step === 4) {
      const parsedAge = Number(age);
      if (!age || isNaN(parsedAge) || parsedAge < 18 || parsedAge > 99) {
        setFormError('Please enter a valid age between 18 and 99.');
        return;
      }
      if (!gender) {
        setFormError('Please select whether you are registering as a Bride or Groom.');
        return;
      }
      if (!lookingFor) {
        setFormError('Please select who you are looking for.');
        return;
      }
      if (!city.trim()) {
        setFormError('Please enter your city / location.');
        return;
      }
      if (!profession.trim()) {
        setFormError('Please enter your profession.');
        return;
      }
      if (!agreeTerms) {
        setFormError('You must agree to the Terms & Conditions and Privacy Policy.');
        return;
      }

      setOtp('');
      setStep(5);
      return;
    }

    if (step !== 5) return;

    const cleanedOtp = otp.trim();
    const expectedOtp = generateExpectedOtp(contactNo);
    if (!/^\d{6}$/.test(cleanedOtp) || cleanedOtp !== expectedOtp) {
      setFormError('Invalid OTP. Please enter the correct 6-digit OTP.');
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanedEmail = email.trim().toLowerCase();
      const cleanedPhone = contactNo.replace(/[\s-]/g, '');

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: cleanedEmail,
        password,
        options: {
          data: {
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            full_name: `${firstName.trim()} ${lastName.trim()}`,
            contact_no: cleanedPhone,
          },
        },
      });

      if (authError) {
        setFormError('Error creating account: ' + authError.message);
        setIsSubmitting(false);
        return;
      }

      if (!authData.user) {
        setFormError('User registration failed. Please try again.');
        setIsSubmitting(false);
        return;
      }

      if (!authData.session) {
        setFormError('Account created! Please check your email to confirm your account, then sign in.');
        setIsSubmitting(false);
        return;
      }

      const photoUrl = await uploadMatrimonyPhoto(authData.user.id);

      const { error: profileError } = await supabase
        .from('matrimony_profiles')
        .upsert([
          {
            id: authData.user.id,
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            email: cleanedEmail,
            contact_no: cleanedPhone,
            photo_url: photoUrl,
            biodata: biodata.trim(),
            is_public: isPublicProfile,
            age: age ? Number(age) : null,
            gender,
            looking_for: lookingFor,
            religion,
            city: city.trim(),
            profession: profession.trim(),
            education: education.trim(),
            marital_status: maritalStatus,
            height: height.trim(),
            mother_tongue: motherTongue.trim(),
            diet,
          },
        ]);

      if (profileError) {
        setFormError('Error saving matrimonial profile: ' + profileError.message);
        setIsSubmitting(false);
        return;
      }

      setIsSubmitted(true);
      setIsLoggedIn(true);
    } catch {
      setFormError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail.trim())) {
      setLoginError('Please enter a valid email address.');
      return;
    }
    if (!loginPassword || loginPassword.length < 6) {
      setLoginError('Please enter your password (at least 6 characters).');
      return;
    }

    setLoginError('');
    setIsLoggingIn(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim().toLowerCase(),
        password: loginPassword,
      });

      if (error) {
        setLoginError(error.message);
        setIsLoggingIn(false);
        return;
      }

      if (data.session) {
        setIsLoggedIn(true);
        setIsLoginOpen(false);
        setIsRedirectingDashboard(true);
        router.replace('/portfolio/projects/matrimony/dashboard');
      }
    } catch {
      setLoginError('An unexpected error occurred while logging in.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsLoggedIn(false);
  };

  return (
    <>
      {/* Navigation */}
      <nav className="sm-landing-nav">
        <div className="container navbar">
          <div className="logo">
            <i className="fa-solid fa-heart"></i>SoulMatch
          </div>

          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#matches">Matches</a>
            <a href="#stories">Success Stories</a>
            <a href="#membership">Membership</a>
            <a href="#contact">Contact</a>
          </div>

          <div className="nav-actions">
            {isLoggedIn ? (
              <>
                <button
                  type="button"
                  className="nav-btn"
                  onClick={() => {
                    setIsRedirectingDashboard(true);
                    router.push('/portfolio/projects/matrimony/dashboard');
                  }}
                >
                  Dashboard
                </button>
                <button type="button" className="nav-btn-outline" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <button type="button" className="nav-btn-outline" onClick={openLoginModal}>
                  Login
                </button>
                <button type="button" className="nav-btn" onClick={openRegisterModal}>
                  Register Free
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="container">
          <div className="hero-content">
            <h1>Find Your Perfect Life Partner</h1>
            <p>
              Trusted by thousands of families and individuals to find meaningful relationships and lifelong companionship.
            </p>

            <div className="hero-buttons">
              <a href="#" className="btn btn-primary" onClick={openRegisterModal}>Start Your Journey</a>
              <a href="#matches" className="btn btn-secondary">Browse Profiles</a>
            </div>
          </div>
        </div>
      </section>

      {/* Search Filter Widget Section */}
      <section className="search-section">
        <div className="container">
          <div className="search-box">
            <select aria-label="Looking For">
              <option>Looking For</option>
              <option>Bride</option>
              <option>Groom</option>
            </select>

            <select aria-label="Age Range">
              <option>Age</option>
              <option>21-25</option>
              <option>26-30</option>
              <option>31-35</option>
            </select>

            <select aria-label="Religion">
              <option>Religion</option>
              <option>Hindu</option>
              <option>Muslim</option>
              <option>Christian</option>
              <option>Sikh</option>
            </select>

            <input type="text" placeholder="Location" aria-label="Location" />

            <button className="search-btn" type="button">
              <i className="fa fa-search"></i> Search
            </button>
          </div>
        </div>
      </section>

      {/* Features Value Proposition Grid */}
      <section className="section">
        <div className="container">
          <div className="section-title">
            <h2>Why Choose Us</h2>
            <p>Your trusted partner in finding true love.</p>
          </div>

          <div className="features">
            <div className="feature-card">
              <i className="fa-solid fa-user-shield"></i>
              <h3>Verified Profiles</h3>
              <p>100% genuine and verified members.</p>
            </div>

            <div className="feature-card">
              <i className="fa-solid fa-heart-circle-check"></i>
              <h3>Perfect Matches</h3>
              <p>Advanced matchmaking algorithms.</p>
            </div>

            <div className="feature-card">
              <i className="fa-solid fa-lock"></i>
              <h3>Privacy Protected</h3>
              <p>Your information stays secure.</p>
            </div>

            <div className="feature-card">
              <i className="fa-solid fa-comments"></i>
              <h3>Easy Communication</h3>
              <p>Connect and chat with confidence.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Profiles Catalog Section */}
      <section className="section" style={{ background: '#fafafa' }} id="matches">
        <div className="container">
          <div className="section-title">
            <h2>Featured Profiles</h2>
            <p>Meet some of our popular members.</p>
          </div>

          <div className="profiles">
            <div className="profile-card">
              <img src="https://asset.gecdesigns.com/img/wallpapers/hyper-realistic-beautiful-young-indian-woman-ai-generated-wallpaper-sr22072407-cover.webp" alt="Priya Sharma" />
              <div className="profile-content">
                <h3>Priya Sharma, 27</h3>
                <p>Software Engineer • Pune</p>
                <span className="badge">Verified</span>
              </div>
            </div>

            <div className="profile-card">
              <img src="https://img.magnific.com/premium-photo/handsome-young-fit-man-casual-clothing-wrist-watch-posing-grey-background_662214-383998.jpg" alt="Rahul Mehta" />
              <div className="profile-content">
                <h3>Rahul Mehta, 29</h3>
                <p>Business Owner • Mumbai</p>
                <span className="badge">Premium Member</span>
              </div>
            </div>

            <div className="profile-card">
              <img src="https://img.magnific.com/premium-photo/indian-girl-modern-portrait-photo_841014-10999.jpg" alt="Anjali Verma" />
              <div className="profile-content">
                <h3>Anjali Verma, 26</h3>
                <p>Doctor • Delhi</p>
                <span className="badge">Verified</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Data Counter Area */}
      <section className="section stats">
        <div className="container">
          <div className="stats-grid">
            <div className="stat">
              <h2>50K+</h2>
              <p>Registered Members</p>
            </div>

            <div className="stat">
              <h2>15K+</h2>
              <p>Successful Marriages</p>
            </div>

            <div className="stat">
              <h2>98%</h2>
              <p>Satisfaction Rate</p>
            </div>

            <div className="stat">
              <h2>24/7</h2>
              <p>Support Available</p>
            </div>
          </div>
        </div>
      </section>

      {/* Success Testimonials Section */}
      <section className="section" id="stories">
        <div className="container">
          <div className="section-title">
            <h2>Success Stories</h2>
            <p>Real couples, real happiness.</p>
          </div>

          <div className="testimonials">
            <div className="testimonial">
              <img src="https://auraprompt.in/wp-content/uploads/al_opt_content/IMAGE/auraprompt.in/wp-content/uploads/2026/07/Indian-Couple-AI-Photo-Editing-Prompt-for-ChatGPT-2-480.webp.bv.webp" alt="Aman and Sneha" />
              <h3>Aman & Sneha</h3>
              <p>
                We found each other through SoulMatch and got married within a year. Thank you for bringing us together.
              </p>
            </div>

            <div className="testimonial">
              <img src="https://media.easy-peasy.ai/28b76a15-8a00-403a-a1b0-25ded8f0b7cf/d101a891-9735-4393-bb6d-38affc8421df_medium.webp" alt="Rohit and Pooja" />
              <h3>Rohit & Pooja</h3>
              <p>
                The platform made it easy to connect with like-minded people and find the perfect partner.
              </p>
            </div>

            <div className="testimonial">
              <img src="https://couple-ai.com/_next/image/?url=https%3A%2F%2Fimages.couple-ai.com%2Fstyle-previews%2Fseated_indian_wedding_portrait.png&w=1200&q=75&dpl=dpl_GBU6XAi1UQG7bojgD7kQgMbvUuUd" alt="Vikram and Neha" />
              <h3>Vikram & Neha</h3>
              <p>
                A beautiful experience from registration to finding our soulmate.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Membership Pricing Structure Section */}
      <section className="section" style={{ background: '#fafafa' }} id="membership">
        <div className="container">
          <div className="section-title">
            <h2>Membership Plans</h2>
            <p>Choose a plan that suits you.</p>
          </div>

          <div className="plans">
            <div className="plan">
              <h3>Basic</h3>
              <h2>₹499</h2>
              <ul>
                <li>Profile Creation</li>
                <li>Limited Matches</li>
                <li>Email Support</li>
              </ul>
              <a href="#" className="btn btn-primary" onClick={openRegisterModal}>Choose Plan</a>
            </div>

            <div className="plan active">
              <h3>Premium</h3>
              <h2>₹1499</h2>
              <ul>
                <li>Unlimited Matches</li>
                <li>Direct Messaging</li>
                <li>Priority Support</li>
              </ul>
              <a href="#" className="btn btn-secondary" onClick={openRegisterModal}>Most Popular</a>
            </div>

            <div className="plan">
              <h3>Elite</h3>
              <h2>₹2999</h2>
              <ul>
                <li>Personal Matchmaker</li>
                <li>Verified Contacts</li>
                <li>VIP Support</li>
              </ul>
              <a href="#" className="btn btn-primary" onClick={openRegisterModal}>Choose Plan</a>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Closure Layer */}
      <section className="cta">
        <h2>Your Soulmate Is Waiting</h2>
        <p style={{ marginBottom: '30px', fontSize: '18px' }}>
          Join thousands of happy couples who found love through SoulMatch.
        </p>
        <a href="#" className="btn btn-primary" onClick={openRegisterModal}>Create Free Account</a>
      </section>

      {/* Site Footer Block map */}
      <footer id="contact">
        <div className="container">
          <div className="footer-grid">
            <div>
              <h3>SoulMatch</h3>
              <p>India's trusted matrimonial platform connecting hearts and families.</p>
              <div className="social">
                <a href="#" aria-label="Facebook"><i className="fab fa-facebook-f"></i></a>
                <a href="#" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
                <a href="#" aria-label="Twitter"><i className="fab fa-x-twitter"></i></a>
                <a href="#" aria-label="LinkedIn"><i className="fab fa-linkedin-in"></i></a>
              </div>
            </div>

            <div>
              <h3>Quick Links</h3>
              <a href="#">About Us</a>
              <a href="#">Membership</a>
              <a href="#">Success Stories</a>
              <a href="#">Contact</a>
            </div>

            <div>
              <h3>Support</h3>
              <a href="#">Help Center</a>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms & Conditions</a>
              <a href="#">Safety Tips</a>
            </div>
          </div>

          <div className="copy">
            © 2026 SoulMatch by Prasad Jatkar All Rights Reserved.
          </div>
        </div>
      </footer>

      {/* 3-Step Registration Dialog */}
      {isRegisterOpen && (
        <div
          className="sm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="register-modal-title"
          onClick={() => setIsRegisterOpen(false)}
        >
          <div className="sm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="sm-modal-top-bar" />
            <button
              type="button"
              className="sm-modal-close"
              aria-label="Close registration dialog"
              onClick={() => setIsRegisterOpen(false)}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>

            <div className="sm-modal-header">
              <div className="sm-modal-logo">
                <i className="fa-solid fa-heart"></i>
              </div>
              <h2 id="register-modal-title">Create Your SoulMatch Profile</h2>
              <p>Begin your journey to finding your perfect life partner</p>
            </div>

            {!isSubmitted ? (
              <>
                {/* 5-Step Progress Indicator */}
                <div className="sm-stepper">
                  <div className={`sm-step-item ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
                    <div className="sm-step-circle">
                      {step > 1 ? <i className="fa-solid fa-check"></i> : '1'}
                    </div>
                    <span>Info</span>
                  </div>
                  <div className={`sm-step-line ${step > 1 ? 'active' : ''}`} />
                  <div className={`sm-step-item ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
                    <div className="sm-step-circle">
                      {step > 2 ? <i className="fa-solid fa-check"></i> : '2'}
                    </div>
                    <span>Security</span>
                  </div>
                  <div className={`sm-step-line ${step > 2 ? 'active' : ''}`} />
                  <div className={`sm-step-item ${step >= 3 ? 'active' : ''} ${step > 3 ? 'completed' : ''}`}>
                    <div className="sm-step-circle">
                      {step > 3 ? <i className="fa-solid fa-check"></i> : '3'}
                    </div>
                    <span>Photo</span>
                  </div>
                  <div className={`sm-step-line ${step > 3 ? 'active' : ''}`} />
                  <div className={`sm-step-item ${step >= 4 ? 'active' : ''} ${step > 4 ? 'completed' : ''}`}>
                    <div className="sm-step-circle">
                      {step > 4 ? <i className="fa-solid fa-check"></i> : '4'}
                    </div>
                    <span>Details</span>
                  </div>
                  <div className={`sm-step-line ${step > 4 ? 'active' : ''}`} />
                  <div className={`sm-step-item ${step === 5 ? 'active' : ''}`}>
                    <div className="sm-step-circle">5</div>
                    <span>OTP</span>
                  </div>
                </div>

                {formError && (
                  <div className="sm-alert-error">
                    <i className="fa-solid fa-circle-exclamation"></i>
                    <span>{formError}</span>
                  </div>
                )}

                <form onSubmit={handleRegisterSubmit} className="sm-form" noValidate>
                  {/* Step 1: First Name, Last Name, Email, Contact No */}
                  {step === 1 && (
                    <div className="sm-step-content">
                      <div className="sm-row-2">
                        <div className="sm-field">
                          <label htmlFor="sm-first-name">First Name</label>
                          <div className="sm-input-wrap">
                            <i className="fa-regular fa-user"></i>
                            <input
                              id="sm-first-name"
                              type="text"
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                              placeholder="First name"
                            />
                          </div>
                        </div>

                        <div className="sm-field">
                          <label htmlFor="sm-last-name">Last Name</label>
                          <div className="sm-input-wrap">
                            <i className="fa-regular fa-user"></i>
                            <input
                              id="sm-last-name"
                              type="text"
                              value={lastName}
                              onChange={(e) => setLastName(e.target.value)}
                              placeholder="Last name"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="sm-field">
                        <label htmlFor="sm-email">Email Address</label>
                        <div className="sm-input-wrap">
                          <i className="fa-regular fa-envelope"></i>
                          <input
                            id="sm-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                          />
                        </div>
                      </div>

                      <div className="sm-field">
                        <label htmlFor="sm-contact">Contact No</label>
                        <div className="sm-input-wrap">
                          <i className="fa-solid fa-phone"></i>
                          <input
                            id="sm-contact"
                            type="tel"
                            value={contactNo}
                            onChange={(e) => setContactNo(e.target.value)}
                            placeholder="10-digit mobile number"
                          />
                        </div>
                      </div>

                      <button type="button" className="sm-btn-primary" onClick={handleNextStep}>
                        Continue <i className="fa-solid fa-arrow-right"></i>
                      </button>
                    </div>
                  )}

                  {/* Step 2: Password & Confirm Password */}
                  {step === 2 && (
                    <div className="sm-step-content">
                      <div className="sm-field">
                        <label htmlFor="sm-password">Password</label>
                        <div className="sm-input-wrap">
                          <i className="fa-solid fa-lock"></i>
                          <input
                            id="sm-password"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Create a password (min 6 chars)"
                          />
                          <button
                            type="button"
                            className="sm-eye-btn"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            <i className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                          </button>
                        </div>
                      </div>

                      <div className="sm-field">
                        <label htmlFor="sm-confirm-password">Confirm Password</label>
                        <div className="sm-input-wrap">
                          <i className="fa-solid fa-shield-halved"></i>
                          <input
                            id="sm-confirm-password"
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter your password"
                          />
                          <button
                            type="button"
                            className="sm-eye-btn"
                            aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            <i className={`fa-regular ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                          </button>
                        </div>
                      </div>

                      <div className="sm-btn-row">
                        <button type="button" className="sm-btn-secondary" onClick={handlePreviousStep}>
                          <i className="fa-solid fa-arrow-left"></i> Back
                        </button>
                        <button type="button" className="sm-btn-primary" onClick={handleNextStep}>
                          Continue <i className="fa-solid fa-arrow-right"></i>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Photo Uploader, Biodata, Public/Private Toggle, Agreements */}
                  {step === 3 && (
                    <div className="sm-step-content">
                      <div className="sm-field">
                        <label>Profile Photo</label>
                        <label htmlFor="sm-photo-upload" className="sm-photo-uploader">
                          {photoPreview ? (
                            <div className="sm-photo-preview-wrap">
                              <img src={photoPreview} alt="Profile preview" className="sm-photo-preview" />
                              <div className="sm-photo-meta">
                                <span className="sm-photo-filename">{photoName}</span>
                                <span className="sm-photo-change">Click to change photo</span>
                              </div>
                            </div>
                          ) : (
                            <div className="sm-photo-placeholder">
                              <div className="sm-camera-circle">
                                <i className="fa-solid fa-camera"></i>
                              </div>
                              <span>Upload your profile photo</span>
                              <small>JPG, PNG or WEBP</small>
                            </div>
                          )}
                          <input
                            id="sm-photo-upload"
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/*"
                            onChange={handlePhotoChange}
                            style={{ display: 'none' }}
                          />
                        </label>
                      </div>

                      <div className="sm-field">
                        <div className="sm-label-row">
                          <label htmlFor="sm-biodata">Short Biodata</label>
                          <span className="sm-char-count">{biodata.length}/300</span>
                        </div>
                        <textarea
                          id="sm-biodata"
                          rows={3}
                          maxLength={300}
                          value={biodata}
                          onChange={(e) => setBiodata(e.target.value)}
                          placeholder="Mention yourself in short — profession, hobbies, values, and what you seek..."
                          className="sm-textarea"
                        />
                      </div>

                      {/* Public / Private Profile Toggle Switch */}
                      <div className="sm-toggle-card">
                        <div className="sm-toggle-info">
                          <div className="sm-toggle-title">
                            <i className={`fa-solid ${isPublicProfile ? 'fa-globe' : 'fa-user-lock'}`}></i>
                            <span>{isPublicProfile ? 'Public Profile' : 'Private Profile'}</span>
                          </div>
                          <small>
                            {isPublicProfile
                              ? 'Visible to all verified SoulMatch members'
                              : 'Only visible to matches you approve'}
                          </small>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isPublicProfile}
                          aria-label="Toggle public or private profile"
                          className={`sm-switch ${isPublicProfile ? 'on' : ''}`}
                          onClick={() => setIsPublicProfile(!isPublicProfile)}
                        >
                          <span className="sm-switch-thumb" />
                        </button>
                      </div>

                      <div className="sm-btn-row">
                        <button type="button" className="sm-btn-secondary" onClick={handlePreviousStep}>
                          <i className="fa-solid fa-arrow-left"></i> Back
                        </button>
                        <button type="submit" className="sm-btn-primary">
                          Continue to Details <i className="fa-solid fa-arrow-right"></i>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 4: Matrimonial & Lifestyle Details */}
                  {step === 4 && (
                    <div className="sm-step-content">
                      <div className="sm-row-2">
                        <div className="sm-field">
                          <label htmlFor="sm-age">Age *</label>
                          <div className="sm-input-wrap">
                            <i className="fa-regular fa-calendar"></i>
                            <input
                              id="sm-age"
                              type="number"
                              min={18}
                              max={99}
                              value={age}
                              onChange={(e) => setAge(e.target.value)}
                              placeholder="e.g. 26"
                            />
                          </div>
                        </div>

                        <div className="sm-field">
                          <label htmlFor="sm-height">Height</label>
                          <div className="sm-input-wrap">
                            <i className="fa-solid fa-ruler-vertical"></i>
                            <input
                              id="sm-height"
                              type="text"
                              value={height}
                              onChange={(e) => setHeight(e.target.value)}
                              placeholder={`e.g. 5'8"`}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="sm-row-2">
                        <div className="sm-field">
                          <label htmlFor="sm-gender">Registering As *</label>
                          <select
                            id="sm-gender"
                            value={gender}
                            onChange={(e) => setGender(e.target.value)}
                            className="sm-select"
                          >
                            <option value="">Select</option>
                            <option value="Bride">Bride (Female)</option>
                            <option value="Groom">Groom (Male)</option>
                          </select>
                        </div>

                        <div className="sm-field">
                          <label htmlFor="sm-looking-for">Looking For *</label>
                          <select
                            id="sm-looking-for"
                            value={lookingFor}
                            onChange={(e) => setLookingFor(e.target.value)}
                            className="sm-select"
                          >
                            <option value="">Select</option>
                            <option value="Bride">Bride</option>
                            <option value="Groom">Groom</option>
                          </select>
                        </div>
                      </div>

                      <div className="sm-row-2">
                        <div className="sm-field">
                          <label htmlFor="sm-religion">Religion</label>
                          <select
                            id="sm-religion"
                            value={religion}
                            onChange={(e) => setReligion(e.target.value)}
                            className="sm-select"
                          >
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

                        <div className="sm-field">
                          <label htmlFor="sm-marital">Marital Status</label>
                          <select
                            id="sm-marital"
                            value={maritalStatus}
                            onChange={(e) => setMaritalStatus(e.target.value)}
                            className="sm-select"
                          >
                            <option value="Never Married">Never Married</option>
                            <option value="Divorced">Divorced</option>
                            <option value="Widowed">Widowed</option>
                            <option value="Awaiting Divorce">Awaiting Divorce</option>
                          </select>
                        </div>
                      </div>

                      <div className="sm-row-2">
                        <div className="sm-field">
                          <label htmlFor="sm-city">City / Location *</label>
                          <div className="sm-input-wrap">
                            <i className="fa-solid fa-location-dot"></i>
                            <input
                              id="sm-city"
                              type="text"
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                              placeholder="e.g. Pune"
                            />
                          </div>
                        </div>

                        <div className="sm-field">
                          <label htmlFor="sm-profession">Profession *</label>
                          <div className="sm-input-wrap">
                            <i className="fa-solid fa-briefcase"></i>
                            <input
                              id="sm-profession"
                              type="text"
                              value={profession}
                              onChange={(e) => setProfession(e.target.value)}
                              placeholder="e.g. Software Engineer"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="sm-row-2">
                        <div className="sm-field">
                          <label htmlFor="sm-education">Education</label>
                          <div className="sm-input-wrap">
                            <i className="fa-solid fa-graduation-cap"></i>
                            <input
                              id="sm-education"
                              type="text"
                              value={education}
                              onChange={(e) => setEducation(e.target.value)}
                              placeholder="e.g. B.Tech / MBA"
                            />
                          </div>
                        </div>

                        <div className="sm-field">
                          <label htmlFor="sm-tongue">Mother Tongue &amp; Diet</label>
                          <div className="sm-row-2" style={{ gap: '8px' }}>
                            <input
                              id="sm-tongue"
                              type="text"
                              value={motherTongue}
                              onChange={(e) => setMotherTongue(e.target.value)}
                              placeholder="Language"
                              className="sm-select"
                            />
                            <select
                              value={diet}
                              onChange={(e) => setDiet(e.target.value)}
                              className="sm-select"
                            >
                              <option value="">Diet</option>
                              <option value="Vegetarian">Veg</option>
                              <option value="Non-Vegetarian">Non-Veg</option>
                              <option value="Eggetarian">Eggetarian</option>
                              <option value="Vegan">Vegan</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Agreements Checkbox */}
                      <label className="sm-checkbox-row">
                        <input
                          type="checkbox"
                          checked={agreeTerms}
                          onChange={(e) => setAgreeTerms(e.target.checked)}
                        />
                        <span>
                          I agree to the{' '}
                          <a
                            href="/portfolio/projects/matrimony/terms"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Terms &amp; Conditions
                          </a>{' '}
                          and{' '}
                          <a
                            href="/portfolio/projects/matrimony/privacy"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Privacy Policy
                          </a>
                          .
                        </span>
                      </label>

                      <div className="sm-btn-row">
                        <button type="button" className="sm-btn-secondary" onClick={handlePreviousStep}>
                          <i className="fa-solid fa-arrow-left"></i> Back
                        </button>
                        <button type="submit" className="sm-btn-primary">
                          Continue to Verify <i className="fa-solid fa-arrow-right"></i>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 5: Fake OTP Verification */}
                  {step === 5 && (
                    <div className="sm-step-content">
                      <div className="sm-field">
                        <label htmlFor="sm-otp">6-Digit Verification OTP</label>
                        <div className="sm-input-wrap">
                          <i className="fa-solid fa-shield-halved"></i>
                          <input
                            id="sm-otp"
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="Enter 6-digit OTP"
                          />
                        </div>
                        <small style={{ color: '#6b7280', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                          Enter the 6-digit verification code sent for {contactNo}.
                        </small>
                      </div>

                      <div className="sm-btn-row">
                        <button
                          type="button"
                          className="sm-btn-secondary"
                          onClick={handlePreviousStep}
                          disabled={isSubmitting}
                        >
                          <i className="fa-solid fa-arrow-left"></i> Back
                        </button>
                        <button type="submit" className="sm-btn-primary" disabled={isSubmitting}>
                          {isSubmitting ? 'Creating Profile...' : 'Verify & Complete'} <i className="fa-solid fa-heart"></i>
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              </>
            ) : (
              /* Registration Success Message */
              <div className="sm-success-box">
                <div className="sm-success-icon">
                  <i className="fa-solid fa-circle-check"></i>
                </div>
                <h3>Registration Successful!</h3>
                <p>
                  Welcome to SoulMatch{firstName ? `, ${firstName}` : ''}! Your {isPublicProfile ? 'public' : 'private'} matrimonial profile has been created.
                </p>
                <button
                  type="button"
                  className="sm-btn-primary"
                  onClick={() => {
                    setIsRegisterOpen(false);
                    setIsRedirectingDashboard(true);
                    router.push('/portfolio/projects/matrimony/dashboard');
                  }}
                >
                  Go to Dashboard <i className="fa-solid fa-arrow-right"></i>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Login Dialog */}
      {isLoginOpen && (
        <div
          className="sm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-modal-title"
          onClick={() => setIsLoginOpen(false)}
        >
          <div className="sm-modal-card sm-modal-card-sm" onClick={(e) => e.stopPropagation()}>
            <div className="sm-modal-top-bar" />
            <button
              type="button"
              className="sm-modal-close"
              aria-label="Close login dialog"
              onClick={() => setIsLoginOpen(false)}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>

            <div className="sm-modal-header">
              <div className="sm-modal-logo">
                <i className="fa-solid fa-heart"></i>
              </div>
              <h2 id="login-modal-title">Welcome Back</h2>
              <p>Sign in to your SoulMatch account</p>
            </div>

            {loginError && (
              <div className="sm-alert-error">
                <i className="fa-solid fa-circle-exclamation"></i>
                <span>{loginError}</span>
              </div>
            )}

            {loginMessage ? (
              <div className="sm-success-box">
                <div className="sm-success-icon">
                  <i className="fa-solid fa-circle-check"></i>
                </div>
                <h3>{loginMessage}</h3>
                <button
                  type="button"
                  className="sm-btn-primary"
                  onClick={() => setIsLoginOpen(false)}
                >
                  Continue
                </button>
              </div>
            ) : (
              <form onSubmit={handleLoginSubmit} className="sm-form" noValidate>
                <div className="sm-field">
                  <label htmlFor="sm-login-email">Email Address</label>
                  <div className="sm-input-wrap">
                    <i className="fa-regular fa-envelope"></i>
                    <input
                      id="sm-login-email"
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="sm-field">
                  <label htmlFor="sm-login-password">Password</label>
                  <div className="sm-input-wrap">
                    <i className="fa-solid fa-lock"></i>
                    <input
                      id="sm-login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      className="sm-eye-btn"
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                    >
                      <i className={`fa-regular ${showLoginPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-6px' }}>
                  <button
                    type="button"
                    onClick={openForgotModal}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#ff4d79',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Forgot Password?
                  </button>
                </div>

                <button type="submit" className="sm-btn-primary" disabled={isLoggingIn}>
                  {isLoggingIn ? 'Logging in...' : 'Login'} <i className="fa-solid fa-right-to-bracket"></i>
                </button>

                <p className="sm-switch-auth">
                  New to SoulMatch?{' '}
                  <button type="button" onClick={openRegisterModal}>
                    Register Free
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Forgot Password Dialog (Fake OTP like SocialMVP) */}
      {isForgotOpen && (
        <div
          className="sm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-modal-title"
          onClick={() => setIsForgotOpen(false)}
        >
          <div className="sm-modal-card sm-modal-card-sm" onClick={(e) => e.stopPropagation()}>
            <div className="sm-modal-top-bar" />
            <button
              type="button"
              className="sm-modal-close"
              aria-label="Close forgot password dialog"
              onClick={() => setIsForgotOpen(false)}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>

            <div className="sm-modal-header">
              <div className="sm-modal-logo">
                <i className="fa-solid fa-key"></i>
              </div>
              <h2 id="forgot-modal-title">Reset Password</h2>
              <p>
                {forgotStage === 1 && 'Verify your registered email & mobile number'}
                {forgotStage === 2 && 'Enter the 6-digit verification OTP'}
                {forgotStage === 3 && 'Create a new password for your account'}
              </p>
            </div>

            {forgotError && (
              <div className="sm-alert-error">
                <i className="fa-solid fa-circle-exclamation"></i>
                <span>{forgotError}</span>
              </div>
            )}

            {forgotSuccess ? (
              <div className="sm-success-box">
                <div className="sm-success-icon">
                  <i className="fa-solid fa-circle-check"></i>
                </div>
                <h3>Password Updated!</h3>
                <p>{forgotSuccess}</p>
                <button
                  type="button"
                  className="sm-btn-primary"
                  onClick={openLoginModal}
                >
                  Back to Login <i className="fa-solid fa-arrow-right"></i>
                </button>
              </div>
            ) : forgotStage === 1 ? (
              <form onSubmit={handleForgotVerifyIdentity} className="sm-form" noValidate>
                <div className="sm-field">
                  <label htmlFor="sm-forgot-email">Registered Email</label>
                  <div className="sm-input-wrap">
                    <i className="fa-regular fa-envelope"></i>
                    <input
                      id="sm-forgot-email"
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="sm-field">
                  <label htmlFor="sm-forgot-phone">Registered Mobile Number</label>
                  <div className="sm-input-wrap">
                    <i className="fa-solid fa-phone"></i>
                    <input
                      id="sm-forgot-phone"
                      type="tel"
                      value={forgotPhone}
                      onChange={(e) => setForgotPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                    />
                  </div>
                </div>

                <button type="submit" className="sm-btn-primary" disabled={forgotLoading}>
                  {forgotLoading ? 'Verifying...' : 'Verify Account'} <i className="fa-solid fa-arrow-right"></i>
                </button>

                <p className="sm-switch-auth">
                  Remembered your password?{' '}
                  <button type="button" onClick={openLoginModal}>
                    Back to Login
                  </button>
                </p>
              </form>
            ) : forgotStage === 2 ? (
              <form onSubmit={handleForgotVerifyOtp} className="sm-form" noValidate>
                <div className="sm-field">
                  <label htmlFor="sm-forgot-otp">6-Digit Verification OTP</label>
                  <div className="sm-input-wrap">
                    <i className="fa-solid fa-shield-halved"></i>
                    <input
                      id="sm-forgot-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={forgotOtp}
                      onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Enter 6-digit OTP"
                    />
                  </div>
                  <small style={{ color: '#6b7280', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                    Enter the 6-digit verification code for {forgotPhone}.
                  </small>
                </div>

                <div className="sm-btn-row">
                  <button
                    type="button"
                    className="sm-btn-secondary"
                    onClick={() => { setForgotError(''); setForgotStage(1); }}
                  >
                    <i className="fa-solid fa-arrow-left"></i> Back
                  </button>
                  <button type="submit" className="sm-btn-primary">
                    Verify OTP <i className="fa-solid fa-arrow-right"></i>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleForgotResetPassword} className="sm-form" noValidate>
                <div className="sm-field">
                  <label htmlFor="sm-forgot-new-pass">New Password</label>
                  <div className="sm-input-wrap">
                    <i className="fa-solid fa-lock"></i>
                    <input
                      id="sm-forgot-new-pass"
                      type={showForgotPassword ? 'text' : 'password'}
                      value={forgotNewPassword}
                      onChange={(e) => setForgotNewPassword(e.target.value)}
                      placeholder="Min 6 characters"
                    />
                    <button
                      type="button"
                      className="sm-eye-btn"
                      aria-label={showForgotPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowForgotPassword(!showForgotPassword)}
                    >
                      <i className={`fa-regular ${showForgotPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                    </button>
                  </div>
                </div>

                <div className="sm-field">
                  <label htmlFor="sm-forgot-confirm-pass">Confirm New Password</label>
                  <div className="sm-input-wrap">
                    <i className="fa-solid fa-shield-halved"></i>
                    <input
                      id="sm-forgot-confirm-pass"
                      type={showForgotPassword ? 'text' : 'password'}
                      value={forgotConfirmPassword}
                      onChange={(e) => setForgotConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                    />
                  </div>
                </div>

                <button type="submit" className="sm-btn-primary" disabled={forgotLoading}>
                  {forgotLoading ? 'Updating...' : 'Update Password'} <i className="fa-solid fa-check"></i>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <PhotoCropperModal
        imageSrc={cropTargetSrc}
        fileName={cropTargetName}
        onCancel={() => setCropTargetSrc(null)}
        onConfirm={(croppedFile, previewUrl) => {
          setPhotoFile(croppedFile);
          setPhotoName(croppedFile.name);
          setPhotoPreview(previewUrl);
          setCropTargetSrc(null);
        }}
      />

      {isRedirectingDashboard && (
        <div className="sm-splash-overlay" role="status" aria-live="polite">
          <div className="sm-splash-card">
            <div className="sm-splash-icon">
              <i className="fa-solid fa-heart fa-beat"></i>
            </div>
            <h2>SoulMatch</h2>
            <p>Preparing your matches &amp; profile...</p>
            <div className="sm-splash-track">
              <div className="sm-splash-bar"></div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Styles Injection */}
      <style jsx global>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          font-family: 'Poppins', sans-serif;
        }

        /* Hide scrollbars globally */
        html::-webkit-scrollbar,
        body::-webkit-scrollbar {
          display: none;
        }

        html, body {
          -ms-overflow-style: none;
          scrollbar-width: none;
          scroll-behavior: smooth;
        }

        body {
          background: #fff;
          color: #333;
          overflow-x: hidden;
        }

        .container {
          width: 90%;
          max-width: 1300px;
          margin: auto;
        }

        .sm-landing-nav {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          z-index: 1000;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          box-shadow: 0 2px 15px rgba(0, 0, 0, 0.08);
        }

        .sm-splash-overlay {
          position: fixed;
          inset: 0;
          z-index: 3000;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #fff5f8 0%, #ffe6ee 50%, #fff0f5 100%);
          padding: 24px;
        }

        .sm-splash-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 12px;
          max-width: 340px;
          width: 100%;
        }

        .sm-splash-icon {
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

        .sm-splash-card h2 {
          font-size: 28px;
          font-weight: 800;
          color: #ff4d79;
          margin: 0;
        }

        .sm-splash-card p {
          font-size: 14px;
          color: #6b4b57;
          margin: 0;
        }

        .sm-splash-track {
          width: 220px;
          height: 5px;
          border-radius: 999px;
          background: rgba(255, 77, 121, 0.16);
          overflow: hidden;
          margin-top: 6px;
        }

        .sm-splash-bar {
          width: 45%;
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, #ff4d79, #ff85a3);
          animation: smSplashSlide 1.15s ease-in-out infinite;
        }

        @keyframes smSplashSlide {
          0% { transform: translateX(-110%); }
          100% { transform: translateX(240%); }
        }

        .navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 18px 0;
        }

        .logo {
          font-size: 30px;
          font-weight: 800;
          color: #ff4d79;
        }

        .logo i {
          margin-right: 8px;
        }

        .nav-links {
          display: flex;
          gap: 30px;
        }

        .nav-links a {
          text-decoration: none;
          color: #333;
          font-weight: 500;
          transition: 0.3s;
          position: relative;
        }

        .nav-links a::after {
          content: '';
          position: absolute;
          left: 0;
          bottom: -5px;
          width: 0;
          height: 2px;
          background: #ff4d79;
          transition: 0.3s;
        }

        .nav-links a:hover::after {
          width: 100%;
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .nav-btn {
          padding: 12px 24px;
          background: #ff4d79;
          color: #fff;
          border-radius: 30px;
          text-decoration: none;
          font-weight: 600;
          border: 2px solid #ff4d79;
          cursor: pointer;
          font-size: 14px;
          transition: 0.25s;
        }

        .nav-btn:hover {
          background: #e63965;
          border-color: #e63965;
          transform: translateY(-1px);
        }

        .nav-btn-outline {
          padding: 10px 22px;
          background: transparent;
          color: #ff4d79;
          border-radius: 30px;
          font-weight: 600;
          border: 2px solid #ff4d79;
          cursor: pointer;
          font-size: 14px;
          transition: 0.25s;
        }

        .nav-btn-outline:hover {
          background: #fff0f4;
          transform: translateY(-1px);
        }

        .hero {
          height: 100vh;
          min-height: 750px; /* Ensured solid standalone height footprint */
          background: linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.45)),
            url('https://img.magnific.com/premium-photo/indian-wedding-couple-are-holding-hands_762785-34942.jpg?w=2000');
          background-size: cover;
          background-position: center;
          display: flex;
          align-items: center;
        }

        .hero-content {
          max-width: 700px;
          color: #fff;
        }

        .hero-content h1 {
          font-size: 65px;
          line-height: 1.1;
          margin-bottom: 20px;
          font-weight: 800;
        }

        .hero-content p {
          font-size: 20px;
          margin-bottom: 35px;
          opacity: 0.95;
        }

        .hero-buttons {
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
        }

        .btn {
          padding: 15px 30px;
          border-radius: 40px;
          text-decoration: none;
          font-weight: 600;
          transition: 0.3s;
        }

        .btn-primary {
          background: #ff4d79;
          color: #fff;
        }

        .btn-primary:hover {
          transform: translateY(-3px);
        }

        .btn-secondary {
          background: #fff;
          color: #333;
        }

        .search-section {
          margin-top: -70px;
          position: relative;
          z-index: 10;
        }

        .search-box {
          background: #fff;
          padding: 35px;
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
        }

        .search-box select,
        .search-box input {
          padding: 15px;
          border: 1px solid #ddd;
          border-radius: 10px;
          outline: none;
          background: #fff;
        }

        .search-btn {
          background: #ff4d79;
          border: none;
          color: #fff;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 600;
          font-size: 16px;
        }

        .section {
          padding: 100px 0;
        }

        .section-title {
          text-align: center;
          margin-bottom: 60px;
        }

        .section-title h2 {
          font-size: 42px;
          color: #222;
          margin-bottom: 10px;
        }

        .section-title p {
          color: #777;
        }

        .features {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 30px;
        }

        .feature-card {
          padding: 35px;
          border-radius: 20px;
          background: #fff;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
          text-align: center;
          transition: 0.3s;
        }

        .feature-card:hover {
          transform: translateY(-10px);
        }

        .feature-card i {
          font-size: 50px;
          color: #ff4d79;
          margin-bottom: 20px;
        }

        .feature-card h3 {
          margin-bottom: 10px;
        }

        .profiles {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 30px;
        }

        .profile-card {
          position: relative; /* Crucial for overlaying the content box */
          background: #fff;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
          height: 480px; /* A tall, elegant portrait height */
        }

        .profile-card img {
          width: 100%;
          height: 100%; /* Image now takes up the entire card beautifully */
          object-fit: cover;
          object-position: top center; /* Keeps the focus on their faces */
        }

        .profile-content {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          padding: 25px 20px 20px 20px;
          /* A smooth dark gradient background so white text stands out clearly over any photo */
          background: linear-gradient(to top, rgba(0, 0, 0, 0.85) 40%, rgba(0, 0, 0, 0.4) 80%, transparent 100%);
          color: #fff; /* Switched text to white for absolute contrast over the dark overlay */
        }

        .profile-content h3 {
          margin-bottom: 4px;
          font-size: 1.3rem;
          color: #fff;
        }

        .profile-content p {
          color: #ddd;
          font-size: 0.95rem;
        }

        .badge {
          background: #ff4d79; /* Changed badge color to pop vibrantly against the dark card bottom */
          color: #fff;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          display: inline-block;
          margin-top: 10px;
          font-weight: 500;
        }

        .stats {
          background: linear-gradient(135deg, #ff4d79, #ff7b54);
          color: #fff;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 30px;
          text-align: center;
          align-items: center;
        }

        .stat h2 {
          font-size: 48px;
        }

        .testimonials {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 30px;
        }

        .testimonial {
          background: #fff;
          padding: 30px;
          border-radius: 20px;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
        }

        .testimonial img {
          width: 100%;
          height: 180px;
          border-radius: 20px;
          object-fit: cover;
          margin-bottom: 15px;
        }

        .plans {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 30px;
          align-items: center;
        }

        .plan {
          padding: 40px;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
          text-align: center;
          background: #fff;
        }

        .plan.active {
          background: #ff4d79;
          color: #fff;
          transform: scale(1.05);
        }

        .plan h2 {
          font-size: 45px;
          margin: 15px 0;
        }

        .plan ul {
          list-style: none;
          margin: 20px 0;
        }

        .plan ul li {
          padding: 10px 0;
        }

        .cta {
          background: linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)),
            url('https://i.pinimg.com/originals/c4/0c/4f/c40c4f032c9d2c187a27b0ce71ada4d4.jpg');
          background-size: cover;
          background-position: center;
          text-align: center;
          color: #fff;
          padding: 120px 20px;
        }

        .cta h2 {
          font-size: 50px;
          margin-bottom: 20px;
        }

        footer {
          background: #111;
          color: #ccc;
          padding: 60px 0 20px;
        }

        .footer-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 40px;
        }

        .footer-grid h3 {
          color: #fff;
          margin-bottom: 15px;
        }

        .footer-grid a {
          display: block;
          text-decoration: none;
          color: #ccc;
          margin-bottom: 10px;
        }

        .social {
          display: flex;
          gap: 15px;
          margin-top: 20px;
        }

        .social a {
          width: 45px;
          height: 45px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #222;
          border-radius: 50%;
          color: #ccc;
          transition: 0.3s;
        }

        .social a:hover {
          background: #ff4d79;
          color: #fff;
        }

        .copy {
          text-align: center;
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #333;
        }

        #home,
        #matches,
        #stories,
        #membership,
        #contact {
          scroll-margin-top: 100px;
        }

        /* ===== REGISTRATION & LOGIN DIALOG STYLES ===== */
        .sm-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 2000;
          background: rgba(17, 24, 39, 0.65);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          overflow-y: auto;
        }

        .sm-modal-card {
          width: 100%;
          max-width: 520px;
          background: #fff;
          border-radius: 24px;
          padding: 34px 32px 30px;
          position: relative;
          overflow: hidden;
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.28);
          animation: smModalIn 0.24s ease-out;
          max-height: 92vh;
          overflow-y: auto;
        }

        .sm-modal-card-sm {
          max-width: 430px;
        }

        @keyframes smModalIn {
          from {
            opacity: 0;
            transform: translateY(16px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .sm-modal-top-bar {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 5px;
          background: linear-gradient(90deg, #ff4d79, #ff7b54);
        }

        .sm-modal-close {
          position: absolute;
          top: 18px;
          right: 18px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: none;
          background: #f3f4f6;
          color: #555;
          font-size: 16px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: 0.2s;
        }

        .sm-modal-close:hover {
          background: #ffe4eb;
          color: #ff4d79;
        }

        .sm-modal-header {
          text-align: center;
          margin-bottom: 22px;
        }

        .sm-modal-logo {
          width: 52px;
          height: 52px;
          border-radius: 16px;
          background: linear-gradient(135deg, #ff4d79, #ff7b54);
          color: #fff;
          font-size: 22px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 12px;
          box-shadow: 0 10px 22px rgba(255, 77, 121, 0.28);
        }

        .sm-modal-header h2 {
          font-size: 22px;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 4px;
        }

        .sm-modal-header p {
          font-size: 13px;
          color: #6b7280;
        }

        .sm-stepper {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 22px;
          padding: 0 6px;
        }

        .sm-step-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }

        .sm-step-circle {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #f3f4f6;
          color: #9ca3af;
          font-size: 13px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: 0.25s;
        }

        .sm-step-item.active .sm-step-circle {
          background: linear-gradient(135deg, #ff4d79, #ff7b54);
          color: #fff;
          box-shadow: 0 4px 12px rgba(255, 77, 121, 0.3);
        }

        .sm-step-item.completed .sm-step-circle {
          background: #10b981;
          color: #fff;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);
        }

        .sm-step-item span {
          font-size: 11px;
          font-weight: 600;
          color: #9ca3af;
        }

        .sm-step-item.active span,
        .sm-step-item.completed span {
          color: #1f2937;
        }

        .sm-step-line {
          flex: 1;
          height: 3px;
          background: #e5e7eb;
          margin: 0 10px 18px;
          border-radius: 99px;
          transition: 0.25s;
        }

        .sm-step-line.active {
          background: linear-gradient(90deg, #10b981, #ff4d79);
        }

        .sm-alert-error {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #dc2626;
          padding: 10px 14px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 16px;
        }

        .sm-form,
        .sm-step-content {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sm-row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .sm-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .sm-field label {
          font-size: 12px;
          font-weight: 600;
          color: #374151;
          letter-spacing: 0.02em;
        }

        .sm-label-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .sm-char-count {
          font-size: 11px;
          color: #9ca3af;
          font-weight: 500;
        }

        .sm-input-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
          border: 1.5px solid #e5e7eb;
          border-radius: 12px;
          padding: 0 14px;
          background: #fafafa;
          transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
        }

        .sm-input-wrap:focus-within {
          border-color: #ff4d79;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(255, 77, 121, 0.12);
        }

        .sm-input-wrap > i {
          color: #9ca3af;
          font-size: 14px;
          flex-shrink: 0;
        }

        .sm-input-wrap input {
          width: 100%;
          border: none;
          background: transparent;
          padding: 12px 0;
          font-size: 14px;
          color: #1f2937;
          outline: none;
        }

        .sm-eye-btn {
          border: none;
          background: transparent;
          color: #6b7280;
          cursor: pointer;
          padding: 4px;
          font-size: 14px;
        }

        .sm-eye-btn:hover {
          color: #ff4d79;
        }

        .sm-textarea {
          width: 100%;
          border: 1.5px solid #e5e7eb;
          border-radius: 12px;
          padding: 12px 14px;
          font-size: 14px;
          color: #1f2937;
          background: #fafafa;
          outline: none;
          resize: vertical;
          transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
        }

        .sm-textarea:focus {
          border-color: #ff4d79;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(255, 77, 121, 0.12);
        }

        .sm-photo-uploader {
          border: 2px dashed #f3b2c3;
          background: #fff9fb;
          border-radius: 16px;
          padding: 16px;
          cursor: pointer;
          display: block;
          transition: 0.2s;
        }

        .sm-photo-uploader:hover {
          border-color: #ff4d79;
          background: #fff0f4;
        }

        .sm-photo-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 6px;
          color: #4b5563;
          font-size: 13px;
          font-weight: 500;
        }

        .sm-photo-placeholder small {
          font-size: 11px;
          color: #9ca3af;
        }

        .sm-camera-circle {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: #ffe4eb;
          color: #ff4d79;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          margin-bottom: 2px;
        }

        .sm-photo-preview-wrap {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .sm-photo-preview {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid #ff4d79;
          flex-shrink: 0;
        }

        .sm-photo-meta {
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .sm-photo-filename {
          font-size: 13px;
          font-weight: 600;
          color: #1f2937;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sm-photo-change {
          font-size: 12px;
          color: #ff4d79;
          font-weight: 500;
        }

        .sm-toggle-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 14px;
          border-radius: 14px;
          border: 1.5px solid #e5e7eb;
          background: #fafafa;
        }

        .sm-toggle-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .sm-toggle-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 600;
          color: #1f2937;
        }

        .sm-toggle-title i {
          color: #ff4d79;
        }

        .sm-toggle-info small {
          font-size: 11px;
          color: #6b7280;
        }

        .sm-switch {
          width: 48px;
          height: 26px;
          border-radius: 99px;
          border: none;
          background: #d1d5db;
          padding: 3px;
          cursor: pointer;
          position: relative;
          flex-shrink: 0;
          transition: background 0.25s;
        }

        .sm-switch.on {
          background: #ff4d79;
        }

        .sm-switch-thumb {
          display: block;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #fff;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
          transition: transform 0.25s;
        }

        .sm-switch.on .sm-switch-thumb {
          transform: translateX(22px);
        }

        .sm-checkbox-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          font-size: 12px;
          color: #4b5563;
          cursor: pointer;
          line-height: 1.4;
        }

        .sm-checkbox-row input {
          margin-top: 2px;
          width: 16px;
          height: 16px;
          accent-color: #ff4d79;
          cursor: pointer;
          flex-shrink: 0;
        }

        .sm-checkbox-row a {
          color: #ff4d79;
          font-weight: 600;
          text-decoration: none;
        }

        .sm-checkbox-row a:hover {
          text-decoration: underline;
        }

        .sm-btn-row {
          display: flex;
          gap: 12px;
          margin-top: 4px;
        }

        .sm-btn-primary {
          flex: 1;
          padding: 13px 20px;
          border: none;
          border-radius: 12px;
          background: linear-gradient(135deg, #ff4d79, #ff7b54);
          color: #fff;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-shadow: 0 8px 20px rgba(255, 77, 121, 0.28);
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .sm-btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 10px 24px rgba(255, 77, 121, 0.35);
        }

        .sm-btn-secondary {
          padding: 13px 18px;
          border: 1.5px solid #e5e7eb;
          border-radius: 12px;
          background: #fff;
          color: #374151;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: 0.2s;
        }

        .sm-btn-secondary:hover {
          background: #f9fafb;
          border-color: #d1d5db;
        }

        .sm-success-box {
          text-align: center;
          padding: 12px 6px 6px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .sm-success-icon {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          background: #ecfdf5;
          color: #10b981;
          font-size: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sm-success-box h3 {
          font-size: 20px;
          font-weight: 700;
          color: #1f2937;
        }

        .sm-success-box p {
          font-size: 14px;
          color: #6b7280;
          line-height: 1.5;
          margin-bottom: 6px;
        }

        .sm-success-box .sm-btn-primary {
          width: 100%;
        }

        .sm-switch-auth {
          text-align: center;
          font-size: 13px;
          color: #6b7280;
        }

        .sm-switch-auth button {
          border: none;
          background: transparent;
          color: #ff4d79;
          font-weight: 600;
          cursor: pointer;
          font-size: 13px;
        }

        .sm-switch-auth button:hover {
          text-decoration: underline;
        }

        .sm-select {
          width: 100%;
          padding: 11px 12px;
          border: 1px solid #f0cfd9;
          border-radius: 10px;
          font-size: 14px;
          font-family: inherit;
          background: #fff;
          color: #2d2d2d;
          outline: none;
          transition: border-color 0.2s ease;
        }

        .sm-select:focus {
          border-color: #ff4d79;
        }

        /* Responsive Breakpoints Layer */
        @media (max-width: 768px) {
          .hero {
            height: auto;
            min-height: clamp(500px, 66svh, 640px);
            padding: 108px 0 84px;
          }

          .hero-content h1 {
            font-size: 40px;
            line-height: 1.14;
          }

          .nav-links {
            display: none;
          }

          .search-section {
            margin-top: -46px;
          }

          .section {
            padding: 60px 0;
          }

          .section-title {
            margin-bottom: 34px;
          }

          .section-title h2 {
            font-size: 30px;
          }

          .features,
          .profiles,
          .testimonials,
          .plans,
          .footer-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }

          .profile-card {
            height: 380px;
          }

          .feature-card,
          .testimonial,
          .plan {
            padding: 26px 20px;
          }

          .plan.active {
            transform: scale(1);
          }

          .stat h2 {
            font-size: 36px;
          }

          .cta {
            padding: 76px 20px;
          }

          .cta h2 {
            font-size: 32px;
          }

          footer {
            padding: 44px 0 20px;
          }

          .sm-row-2 {
            grid-template-columns: 1fr;
          }

          .sm-modal-card {
            padding: 26px 20px 22px;
            max-height: 92svh;
            overflow-y: auto;
          }
        }

        button, .btn, a {
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
        }

        button:active, .btn:active {
          transform: scale(0.96);
        }

        @media (max-width: 640px) {
          .navbar {
            padding: 12px 0;
          }

          .logo {
            font-size: 22px;
          }

          .nav-actions {
            gap: 8px;
          }

          .nav-btn,
          .nav-btn-outline {
            padding: 8px 14px;
            font-size: 12.5px;
          }

          .hero {
            min-height: clamp(470px, 62svh, 580px);
            padding: 96px 0 76px;
          }

          .hero-content h1 {
            font-size: 32px;
            margin-bottom: 14px;
          }

          .hero-content p {
            font-size: 15.5px;
            line-height: 1.55;
            margin-bottom: 24px;
          }

          .hero-buttons {
            flex-direction: column;
            align-items: stretch;
            gap: 10px;
          }

          .hero-buttons .btn {
            width: 100%;
            text-align: center;
            padding: 13px 20px;
          }

          .search-box {
            padding: 18px;
            gap: 12px;
            border-radius: 16px;
          }

          .search-box select,
          .search-box input,
          .search-btn {
            padding: 13px 14px;
          }

          .sm-modal-backdrop {
            padding: 12px;
            align-items: flex-end;
          }

          .sm-modal-card {
            border-radius: 22px 22px 16px 16px;
            padding: 24px 18px 20px;
          }
        }
      `}</style>
    </>
  );
}
