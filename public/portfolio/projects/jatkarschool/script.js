// ==========================================================================
// JATKAR SCHOOL - Interactive JavaScript
// Handles: Section Dialog Modal, Videos Grade Sub-Classification,
//          Thoughts PNG Slideshow, Student Forum, Blank Test Link Toast
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  // ------------------------------------------------------------------------
  // 0. SECTION DIALOG MODAL & VIDEOS GRADE SUB-CLASSIFICATION
  // ------------------------------------------------------------------------
  const sectionModal = document.getElementById('section-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const closeModalBtn = document.getElementById('close-modal');
  const modalTitle = document.getElementById('modal-title');
  const sectionPanels = document.querySelectorAll('.modal-section-panel');

  const sectionTitles = {
    videos: '🎬 Video Classroom',
    cartoons: '🎨 Educational Cartoons',
    games: '🎮 Fun Learning Games',
    thoughts: '💭 Great Minds & Wise Thoughts',
    forum: '💬 Jatkar School Community Forum',
    tests: '📝 Subject-Wise Practice Tests',
  };

  const videosClassesView = document.getElementById('videos-classes-view');
  const videosSubjectsView = document.getElementById('videos-subjects-view');
  const selectedGradeTitle = document.getElementById('selected-grade-title');
  const videosSubjectsGrid = document.getElementById('videos-subjects-grid');
  const backToClassesBtn = document.getElementById('back-to-classes');

  const subjectsByGradeGroup = {
    lower: [
      { name: 'English', slug: 'english', emoji: '📖' },
      { name: 'Maths', slug: 'maths', emoji: '➕' },
    ],
    middle: [
      { name: 'English', slug: 'english', emoji: '📖' },
      { name: 'Maths', slug: 'maths', emoji: '➗' },
      { name: 'EVS 1', slug: 'evs-1', emoji: '🌱' },
      { name: 'EVS 2', slug: 'evs-2', emoji: '🗺️' },
    ],
    upper: [
      { name: 'English', slug: 'english', emoji: '📖' },
      { name: 'Maths', slug: 'maths', emoji: '📐' },
      { name: 'History', slug: 'history', emoji: '🏛️' },
      { name: 'Geography', slug: 'geography', emoji: '🌍' },
      { name: 'Science', slug: 'science', emoji: '🔬' },
    ],
  };

  // Edit these example URLs with your actual video links for each class & subject
  const videoLinks = {
    1: {
      english: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD143',
      maths: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD144',
    },
    2: {
      english: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD208',
      maths: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD204',
    },
    3: {
      english: 'https://www.youtube.com/playlist?list=PLNDVnk5M36k4',
      maths: 'https://www.youtube.com/playlist?list=PLJJMg2AdXucs',
    },
    4: {
      english: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD147',
      maths: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD148',
      'evs-1': 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD145',
      'evs-2': 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD146',
    },
    5: {
      english: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD59',
      maths: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD58',
      'evs-1': 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD149',
      'evs-2': 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD150',
    },
    6: {
      english: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD61',
      maths: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD60',
      history: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD63',
      geography: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD65',
      science: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD62',
    },
    7: {
      english: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD69',
      maths: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD67',
      history: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD73',
      geography: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD77',
      science: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD71',
    },
    8: {
      english: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD152',
      maths: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD151',
      history: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD154',
      geography: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD156',
      science: 'https://digitalsakshar.com/CompetencySelection.aspx?moduleid=MOD153',
    },
  };

  function getSubjectsForGrade(grade) {
    if (grade >= 1 && grade <= 3) return subjectsByGradeGroup.lower;
    if (grade === 4 || grade === 5) return subjectsByGradeGroup.middle;
    return subjectsByGradeGroup.upper;
  }

  function showVideosClasses() {
    if (videosClassesView) videosClassesView.hidden = false;
    if (videosSubjectsView) videosSubjectsView.hidden = true;
  }

  function showSubjectsForGrade(grade) {
    const subjects = getSubjectsForGrade(grade);
    if (selectedGradeTitle) {
      selectedGradeTitle.textContent = `Class ${grade} — Pick a Subject 📚`;
    }
    if (videosSubjectsGrid) {
      videosSubjectsGrid.innerHTML = '';
      subjects.forEach((subject) => {
        const link = document.createElement('a');
        link.href = videoLinks[grade]?.[subject.slug] || `https://example.com/jatkar-school/videos/class-${grade}/${subject.slug}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'subject-video-btn';

        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'subject-video-emoji';
        emojiSpan.textContent = subject.emoji;

        const nameSpan = document.createElement('span');
        nameSpan.className = 'subject-video-name';
        nameSpan.textContent = subject.name;

        const hintSpan = document.createElement('span');
        hintSpan.className = 'subject-video-link-hint';
        hintSpan.textContent = 'Watch Videos →';

        link.append(emojiSpan, nameSpan, hintSpan);
        videosSubjectsGrid.appendChild(link);
      });
    }
    if (videosClassesView) videosClassesView.hidden = true;
    if (videosSubjectsView) videosSubjectsView.hidden = false;
  }

  function openSectionModal(sectionId) {
    if (!sectionModal) return;
    let found = false;
    sectionPanels.forEach((panel) => {
      const isMatch = panel.id === sectionId;
      panel.hidden = !isMatch;
      if (isMatch) found = true;
    });
    if (!found) return;

    if (sectionId === 'videos') {
      showVideosClasses();
    }

    if (modalTitle) {
      modalTitle.textContent = sectionTitles[sectionId] || 'Explore Section';
    }

    sectionModal.classList.add('open');
    sectionModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeSectionModal() {
    if (!sectionModal) return;
    sectionModal.classList.remove('open');
    sectionModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-section]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const targetSection = trigger.getAttribute('data-section');
      if (targetSection) openSectionModal(targetSection);
    });
  });

  document.querySelectorAll('.class-btn[data-grade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const grade = Number(btn.getAttribute('data-grade'));
      if (grade >= 1 && grade <= 8) {
        showSubjectsForGrade(grade);
      }
    });
  });

  backToClassesBtn?.addEventListener('click', showVideosClasses);
  closeModalBtn?.addEventListener('click', closeSectionModal);
  modalBackdrop?.addEventListener('click', closeSectionModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sectionModal?.classList.contains('open')) {
      closeSectionModal();
    }
  });

  // ------------------------------------------------------------------------
  // 1. THOUGHTS SLIDESHOW (PNG portraits + Educational & Inspirational Quotes)
  // ------------------------------------------------------------------------
  const thoughtsData = [
    {
      name: 'Sir Isaac Newton',
      role: 'Mathematician, Physicist & Astronomer',
      quote: '“If I have seen further, it is by standing on the shoulders of giants.”',
      image: 'images/newton.png',
    },
    {
      name: 'Albert Einstein',
      role: 'Theoretical Physicist & Nobel Laureate',
      quote: '“Education is not the learning of facts, but the training of the mind to think.”',
      image: 'images/einstein.png',
    },
    {
      name: 'Marie Curie',
      role: 'Pioneer in Physics & Chemistry',
      quote: '“Nothing in life is to be feared, it is only to be understood. Now is the time to understand more.”',
      image: 'images/curie.png',
    },
    {
      name: 'Savitribai Phule',
      role: 'Social Reformer & First Female Teacher of India',
      quote: '“Awake, arise and educate. Smash traditions—liberate!”',
      image: 'images/savitribai.png',
    },
  ];

  const slideImg = document.getElementById('thought-image');
  const quoteTextEl = document.getElementById('thought-quote');
  const quoteAuthorEl = document.getElementById('thought-author');
  const quoteRoleEl = document.getElementById('thought-role');
  const dotsContainer = document.getElementById('slide-dots');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');
  const togglePlayBtn = document.getElementById('toggle-autoplay');

  let currentSlide = 0;
  let isPlaying = true;
  let slideTimer = null;

  function renderDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    thoughtsData.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.className = `slide-dot ${idx === currentSlide ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Show quote ${idx + 1}`);
      dot.addEventListener('click', () => {
        goToSlide(idx);
        restartAutoPlay();
      });
      dotsContainer.appendChild(dot);
    });
  }

  function goToSlide(index) {
    currentSlide = (index + thoughtsData.length) % thoughtsData.length;
    const item = thoughtsData[currentSlide];

    if (slideImg) {
      slideImg.style.opacity = '0.35';
      setTimeout(() => {
        slideImg.src = item.image;
        slideImg.alt = `${item.name} illustration portrait`;
        slideImg.style.opacity = '1';
      }, 150);
    }

    if (quoteTextEl) quoteTextEl.textContent = item.quote;
    if (quoteAuthorEl) quoteAuthorEl.textContent = `— ${item.name}`;
    if (quoteRoleEl) quoteRoleEl.textContent = item.role;

    const dots = dotsContainer?.querySelectorAll('.slide-dot') || [];
    dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
  }

  function startAutoPlay() {
    stopAutoPlay();
    if (isPlaying) {
      slideTimer = setInterval(() => goToSlide(currentSlide + 1), 4500);
    }
  }

  function stopAutoPlay() {
    if (slideTimer) {
      clearInterval(slideTimer);
      slideTimer = null;
    }
  }

  function restartAutoPlay() {
    if (isPlaying) startAutoPlay();
  }

  prevBtn?.addEventListener('click', () => {
    goToSlide(currentSlide - 1);
    restartAutoPlay();
  });

  nextBtn?.addEventListener('click', () => {
    goToSlide(currentSlide + 1);
    restartAutoPlay();
  });

  togglePlayBtn?.addEventListener('click', () => {
    isPlaying = !isPlaying;
    togglePlayBtn.textContent = isPlaying ? '⏸️ Pause' : '▶️ Play';
    if (isPlaying) startAutoPlay();
    else stopAutoPlay();
  });

  renderDots();
  goToSlide(0);
  startAutoPlay();

  // ------------------------------------------------------------------------
  // 2. STUDENT & TEACHER FORUM (Sample Posts + Live Posting via localStorage)
  // ------------------------------------------------------------------------
  const FORUM_STORAGE_KEY = 'jatkar_school_forum_posts_v1';

  const defaultPosts = [
    {
      id: 'p1',
      avatar: '👧',
      author: 'Ananya Sharma • Class 5',
      tag: 'Science',
      text: 'Why does the sky look orange during sunset? I learned about light scattering in today’s Class 5 video—super cool! 🌅',
      time: 'Today, 10:15 AM',
      likes: 12,
    },
    {
      id: 'p2',
      avatar: '👩‍🏫',
      author: 'Meera Ma’am • Math Teacher',
      tag: 'Announcement',
      text: 'Hello champions! Remember to try the Fractions & Puzzles game before taking Friday’s Mathematics quiz. You’ve got this! ⭐',
      time: 'Today, 9:30 AM',
      likes: 24,
    },
    {
      id: 'p3',
      avatar: '👦',
      author: 'Rohan Patil • Class 7',
      tag: 'Coding & Logic',
      text: 'Just finished building my first solar system quiz using HTML & JS! Who wants to test their space knowledge? 🚀',
      time: 'Yesterday',
      likes: 18,
    },
    {
      id: 'p4',
      avatar: '🧒',
      author: 'Kabir Verma • Class 3',
      tag: 'Cartoons',
      text: 'The Water Cycle cartoon was so funny! Now I will never forget evaporation and condensation. 💧☁️',
      time: '2 days ago',
      likes: 15,
    },
  ];

  const forumFeed = document.getElementById('forum-feed');
  const forumForm = document.getElementById('forum-form');
  const nameInput = document.getElementById('forum-name');
  const topicInput = document.getElementById('forum-topic');
  const messageInput = document.getElementById('forum-message');

  function loadPosts() {
    try {
      const saved = localStorage.getItem(FORUM_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to default posts
    }
    return defaultPosts;
  }

  function savePosts(posts) {
    try {
      localStorage.setItem(FORUM_STORAGE_KEY, JSON.stringify(posts));
    } catch {
      // Ignore storage errors
    }
  }

  let forumPosts = loadPosts();

  function renderForumPosts() {
    if (!forumFeed) return;
    forumFeed.innerHTML = '';

    forumPosts.forEach((post) => {
      const card = document.createElement('article');
      card.className = 'forum-post';

      const header = document.createElement('div');
      header.className = 'forum-post-header';

      const userDiv = document.createElement('div');
      userDiv.className = 'forum-user';
      const avatarSpan = document.createElement('span');
      avatarSpan.className = 'forum-avatar';
      avatarSpan.textContent = post.avatar || '🎓';
      const nameSpan = document.createElement('span');
      nameSpan.textContent = post.author;
      userDiv.append(avatarSpan, nameSpan);

      const tagSpan = document.createElement('span');
      tagSpan.className = 'forum-tag';
      tagSpan.textContent = post.tag || 'General';

      header.append(userDiv, tagSpan);

      const bodyP = document.createElement('p');
      bodyP.className = 'forum-body';
      bodyP.textContent = post.text;

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'forum-actions';

      const timeSpan = document.createElement('span');
      timeSpan.textContent = `🕒 ${post.time}`;

      const likeBtn = document.createElement('button');
      likeBtn.type = 'button';
      likeBtn.className = `like-btn ${post.liked ? 'liked' : ''}`;
      likeBtn.textContent = `⭐ Helpful (${post.likes})`;
      likeBtn.addEventListener('click', () => {
        post.liked = !post.liked;
        post.likes += post.liked ? 1 : -1;
        savePosts(forumPosts);
        renderForumPosts();
      });

      actionsDiv.append(timeSpan, likeBtn);
      card.append(header, bodyP, actionsDiv);
      forumFeed.appendChild(card);
    });
  }

  forumForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = messageInput?.value.trim();
    if (!text) {
      showToast('✏️ Please write a message before sending!');
      messageInput?.focus();
      return;
    }

    const authorName = nameInput?.value.trim() || 'Young Explorer • Student';
    const topicName = topicInput?.value.trim() || 'Discussion';
    const avatars = ['🦁', '🐼', '🦊', '🦉', '🚀', '🌟'];
    const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];

    const newPost = {
      id: `p-${Date.now()}`,
      avatar: randomAvatar,
      author: authorName,
      tag: topicName,
      text,
      time: 'Just now',
      likes: 1,
      liked: true,
    };

    forumPosts.unshift(newPost);
    savePosts(forumPosts);
    renderForumPosts();

    if (messageInput) messageInput.value = '';
    if (forumFeed) forumFeed.scrollTop = 0;
    showToast('🎉 Your message was posted to the Jatkar School Forum!');
  });

  renderForumPosts();

  // ------------------------------------------------------------------------
  // 3. TOAST FOR BLANK TEST LINKS
  // ------------------------------------------------------------------------
  const toastEl = document.getElementById('toast');
  let toastTimeout = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3200);
  }
});
