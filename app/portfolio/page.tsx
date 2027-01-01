'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  // Load FontAwesome and Poppins Google Fonts natively to guarantee exact styling
  useEffect(() => {
    if (!document.getElementById('font-awesome-css')) {
      const faLink = document.createElement('link');
      faLink.id = 'font-awesome-css';
      faLink.rel = 'stylesheet';
      faLink.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css';
      document.head.appendChild(faLink);
    }
    if (!document.getElementById('poppins-font-css')) {
      const poppinsLink = document.createElement('link');
      poppinsLink.id = 'poppins-font-css';
      poppinsLink.rel = 'stylesheet';
      poppinsLink.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap';
      document.head.appendChild(poppinsLink);
    }
  }, []);

  return (
    <div className="portfolio-root">
      {/* Fixed gradient background layer: completely stable, never scrolls */}
      <div className="fixed-bg" aria-hidden="true" />

      {/* CSS Layout mapping with the high-performance Next.js font variables */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');

        :root{
          --text:#1e1b4b;
          --muted:#6b7280;

          --primary:#6d28d9;
          --secondary:#8b5cf6;
          --accent:#ec4899;

          --bg1:#ffffff;
          --bg2:#faf5ff;
          --bg3:#f3e8ff;
        }

        :where(.portfolio-root, .portfolio-root *) {
          margin:0;
          padding:0;
          box-sizing:border-box;
          font-family: 'Poppins', var(--font-poppins), sans-serif;
        }

        html {
          scroll-behavior:smooth;
        }

        .portfolio-root {
          font-family: 'Poppins', var(--font-poppins), sans-serif !important;
          background: linear-gradient(135deg, #ffffff 0%, #faf5ff 40%, #f3e8ff 100%) !important;
          background-attachment: fixed !important;
          background-size: cover !important;
          background-repeat: no-repeat !important;
          color: var(--text) !important;
          overflow-x:hidden;
          min-height:100vh;
        }

        /* Fixed background element guarantees 100% stable background across all browsers */
        .fixed-bg {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: linear-gradient(135deg, #ffffff 0%, #faf5ff 40%, #f3e8ff 100%);
          background-attachment: fixed;
          background-size: cover;
          background-repeat: no-repeat;
          z-index: -2;
          pointer-events: none;
        }

        /* ===== DECORATIVE BACKGROUNDS ===== */
        .portfolio-root::before {
          content:"";
          position:fixed;
          width:600px;
          height:600px;
          top:-250px;
          right:-150px;
          background: radial-gradient(circle, rgba(139,92,246,.45), transparent 70%);
          opacity:.14;
          z-index:-1;
          pointer-events: none;
        }

        .portfolio-root::after {
          content:"";
          position:fixed;
          width:500px;
          height:500px;
          bottom:-220px;
          left:-120px;
          background: radial-gradient(circle, rgba(236,72,153,.25), transparent 70%);
          opacity:.12;
          z-index:-1;
          pointer-events: none;
        }

        /* ===== LAYOUT ===== */
        .container {
          width:min(1200px,90%);
          margin:auto;
        }

        :where(.portfolio-root) section {
          padding:100px 0;
        }

        /* ===== GLASS ===== */
        .glass {
          background:rgba(255,255,255,.40);
          backdrop-filter:blur(12px);
          -webkit-backdrop-filter:blur(12px);
          border:1px solid rgba(255,255,255,.85);
          border-radius:24px;
          box-shadow: 0 8px 32px rgba(124,58,237,.06), 0 2px 8px rgba(15,23,42,.04);
        }

        /* ===== NAVBAR ===== */
        :where(.portfolio-root) nav {
          position:fixed;
          top:20px;
          left:50%;
          transform:translateX(-50%);
          width:min(1150px,92%);
          z-index:999;
          padding:16px 30px;
        }

        .nav-content {
          display:flex;
          justify-content:space-between;
          align-items:center;
        }

        .logo {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size:1.4rem;
          font-weight:700;
          color: #1e1b4b !important; 
        }

        .logo span {
          color:var(--primary) !important;
        }

        .nav-links {
          display:flex;
          gap:28px;
        }

        .nav-links a {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          text-decoration:none;
          color:#334155 !important;
          font-weight:500;
          transition:.3s;
        }

        .nav-links a:hover {
          color:#c84f91 !important;
        }

        .mobile-menu-btn {
          display:none;
          background:transparent;
          border:1px solid rgba(109,40,217,0.2);
          border-radius:10px;
          width:40px;
          height:40px;
          align-items:center;
          justify-content:center;
          color:#1e1b4b;
          font-size:1.15rem;
          cursor:pointer;
          transition:background .2s ease;
        }

        .mobile-menu-btn:hover {
          background:rgba(139,92,246,0.1);
        }

        .mobile-nav-drawer {
          display:none;
        }

        /* ===== HERO ===== */
        .hero {
          min-height:100vh;
          display:flex;
          align-items:center;
        }

        .hero-content {
          display:grid;
          grid-template-columns:1.2fr .8fr;
          gap:60px;
          align-items:center;
        }

        .hero-text h4 {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          color:var(--secondary) !important;
          font-weight:600;
          margin-bottom:12px;
        }

        .hero-text h1 {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size:4.5rem;
          line-height:1.05;
          margin-bottom:20px;
          color: #1e1b4b !important;
        }

        /* EXACT GRADIENT AND WEIGHT PRESERVATION FOR YOUR NAME */
        .gradient {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-weight: 800 !important;
          background: linear-gradient(90deg, #6d28d9 0%, #8b5cf6 45%, #ec4899 100%);
          -webkit-background-clip:text;
          -webkit-text-fill-color:transparent;
        }

        .hero-text p {
          color:var(--muted) !important;
          line-height:1.9;
          font-size:1.05rem;
          max-width:650px;
        }

        .hero-text p b {
          color: #1e1b4b !important;
        }

        /* ===== BUTTONS ===== */
        .buttons {
          display:flex;
          gap:15px;
          margin-top:35px;
        }

        .btn {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          text-decoration:none;
          padding:14px 28px;
          border-radius:14px;
          font-weight:600;
          transition:.3s;
          display:inline-block;
        }

        .btn-primary {
          color: white !important;
          background: linear-gradient(135deg, #5b21b6, #7c3aed, #8b5cf6, #ec4899);
          border: none;
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 4px 12px rgba(124, 58, 237, 0.25);
          position: relative;
          overflow: hidden;
        }

        .btn-primary::after {
          content: "";
          position: absolute;
          width: 20px;
          height: 20px;
          left: 50%;
          top: 50%;
          border-radius: 50%;
          transform: translate(-50%, -50%) scale(0);
          background: rgba(255,255,255,0.15);
          transition: transform 0.6s ease;
        }

        .btn-primary:hover::after {
          transform: translate(-50%, -50%) scale(12);
        }

        .btn-primary:active {
          transform: scale(0.97);
          filter: brightness(0.95);
          box-shadow: 0 2px 8px rgba(124, 58, 237, 0.2);
        }

        .btn-secondary {
          position: relative;
          overflow: hidden;
          cursor: pointer;
          background: transparent;
          color: #5b21b6 !important;
          border: none;
          border-radius: 12px;
          transition: transform 0.15s ease, box-shadow 0.25s ease, color 0.25s ease;
        }

        .btn-secondary::before {
          content: "";
          position: absolute;
          inset: 0;
          padding: 2px;
          border-radius: inherit;
          background: linear-gradient(135deg, #5b21b6, #8b5cf6, #ec4899);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
        }

        .btn-secondary::after {
          content: "";
          position: absolute;
          width: 20px;
          height: 20px;
          left: 50%;
          top: 50%;
          border-radius: 50%;
          background: rgba(139, 92, 246, 0.15);
          transform: translate(-50%, -50%) scale(0);
          transition: transform 0.6s ease;
          pointer-events: none;
        }

        .btn-secondary:hover {
          color: #7c3aed !important;
          box-shadow: 0 8px 24px rgba(124, 58, 237, 0.15), 0 0 16px rgba(236, 72, 153, 0.08);
        }

        .btn-secondary:hover::after {
          transform: translate(-50%, -50%) scale(12);
        }

        .btn-secondary:active {
          transform: scale(0.97);
        }

        .btn-links {
          position: relative;
          overflow: hidden;
          cursor: pointer;
          padding: 6px 14px;
          border-radius: 14px;
          background: transparent;
          border: none;
          color: #5b21b6 !important; 
          text-decoration: none;
          display: inline-block;
          transition: transform 0.15s ease, box-shadow 0.25s ease, color 0.25s ease;
        }

        .btn-links::before {
          content: "";
          position: absolute;
          inset: 0;
          padding: 2px;
          border-radius: inherit;
          background: linear-gradient(135deg, #5b21b6, #8b5cf6, #ec4899);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
        }

        .btn-links:hover {
          color: #7c3aed !important;
          box-shadow: 0 6px 18px rgba(124, 58, 237, 0.15);
        }

        .btn-links:active {
          transform: scale(0.96);
        }

        /* ===== PROFILE ===== */
        .profile-card {
          padding:35px;
          text-align:center;
        }

        .avatar {
          width:240px;
          height:240px;
          margin:auto;
          border-radius:50%;
          background: linear-gradient(135deg, #5b21b6, #7c3aed, #8b5cf6, #ec4899);
          padding:6px;
        }

        .avatar img {
          width:100%;
          height:100%;
          border-radius:50%;
          object-fit:cover;
          display: block;
        }

        .profile-card h2 {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          margin-top:22px;
          font-weight: 600;
          color: #1e1b4b !important; 
        }

        .profile-card p {
          color:var(--muted) !important;
        }

        /* ===== SECTIONS ===== */
        .section-title {
          text-align:center;
          margin-bottom:60px;
        }

        .section-title h2 {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size:2.7rem;
          margin-bottom:10px;
          font-weight: 700;
          color: #1e1b4b !important; 
        }

        .section-title p {
          color:var(--muted) !important;
        }

        /* ===== SKILLS ===== */
        .skills-grid {
          display:grid;
          grid-template-columns:repeat(auto-fit,minmax(240px,1fr));
          gap:25px;
        }

        .skill-card {
          padding:28px;
          transition:.35s;
        }

        .skill-card h3 {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          margin-bottom:0;
          font-weight: 600;
          color: #1e1b4b !important; 
        }

        .skill-card-head {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 14px;
        }

        .skill-icon-badge {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: linear-gradient(135deg, rgba(109, 40, 217, 0.14), rgba(236, 72, 153, 0.14));
          color: #6d28d9;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 1.05rem;
          flex-shrink: 0;
        }

        /* ===== CERTIFICATIONS ===== */
        .cert-banner {
          padding: 28px;
          margin-bottom: 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
        }

        .cert-banner-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .cert-count-badge {
          width: 68px;
          height: 68px;
          border-radius: 20px;
          background: linear-gradient(135deg, #5b21b6, #8b5cf6, #ec4899);
          color: #fff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 1.35rem;
          line-height: 1;
          box-shadow: 0 10px 24px rgba(124, 58, 237, 0.25);
          flex-shrink: 0;
        }

        .cert-count-badge span {
          font-size: 0.62rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-top: 3px;
        }

        .cert-banner h3 {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-weight: 700;
          color: #1e1b4b !important;
          margin-bottom: 4px;
        }

        .cert-banner p {
          color: var(--muted) !important;
          font-size: 0.92rem;
        }

        .cert-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr));
          gap: 18px;
        }

        .cert-card {
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 14px;
          transition: .3s ease;
        }

        .cert-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 16px 32px rgba(124,58,237,.14), 0 8px 18px rgba(236,72,153,.08);
        }

        .cert-logo {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 0.9rem;
          color: #fff;
          flex-shrink: 0;
          letter-spacing: 0.4px;
          box-shadow: 0 6px 14px rgba(15, 23, 42, 0.14);
        }

        .cert-info h4 {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size: 0.92rem;
          font-weight: 600;
          color: #1e1b4b !important;
          line-height: 1.25;
          margin-bottom: 3px;
        }

        .cert-info span {
          font-size: 0.74rem;
          font-weight: 500;
          color: #6d28d9;
          background: rgba(109, 40, 217, 0.08);
          padding: 2px 8px;
          border-radius: 999px;
          display: inline-block;
        }

        .skill-card p {
          color:var(--muted) !important;
        }

        /* ===== TIMELINE ===== */
        .timeline {
          max-width:900px;
          margin:auto;
          position:relative;
        }

        .timeline::before {
          content:"";
          position:absolute;
          left:20px;
          top:0;
          width:3px;
          height:100%;
          background: linear-gradient(to bottom, #5b21b6, #8b5cf6, #ec4899);
        }

        .timeline-item {
          position:relative;
          margin-left:60px;
          margin-bottom:25px;
          padding:25px;
          transition:.35s;
        }

        /* emoji dot replaces the old ::before circle */
        .timeline-dot {
          position:absolute;
          left:-54px;
          top:22px;
          width:44px;
          height:44px;
          border-radius:50%;
          background: linear-gradient(135deg, #5b21b6, #ec4899);
          display:flex;
          align-items:center;
          justify-content:center;
          font-size:1.3rem;
          box-shadow: 0 4px 12px rgba(124,58,237,.25);
        }

        .timeline-item h3 {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          color: #1e1b4b !important; 
          font-weight: 600;
        }

        .timeline-item p {
          color:var(--muted) !important;
          margin-top:8px;
        }

        .timeline-item p b {
          color: #1e1b4b !important;
        }

        /* ===== PROJECTS ===== */
        .projects-grid {
          display:grid;
          grid-template-columns:repeat(auto-fit,minmax(min(100%, 300px),1fr));
          gap:25px;
        }

        .project-card {
          overflow:hidden;
          transition:.35s;
          display:flex;
          flex-direction:column;
        }

        .project-card.upcoming-card {
          border:1px solid rgba(139,92,246,.32);
          box-shadow: 0 10px 34px rgba(109,40,217,.10), 0 2px 10px rgba(15,23,42,.04);
        }

        .upcoming-badge {
          position:absolute;
          top:14px;
          right:14px;
          z-index:2;
          display:inline-flex;
          align-items:center;
          gap:6px;
          padding:5px 12px;
          border-radius:999px;
          background:rgba(15,23,42,0.72);
          backdrop-filter:blur(8px);
          -webkit-backdrop-filter:blur(8px);
          border:1px solid rgba(255,255,255,0.28);
          color:#ffffff !important;
          font-size:0.72rem;
          font-weight:700;
          letter-spacing:0.6px;
          text-transform:uppercase;
          box-shadow:0 4px 12px rgba(0,0,0,0.2);
        }

        .upcoming-pulse {
          width:7px;
          height:7px;
          border-radius:50%;
          background:#fbbf24;
          box-shadow:0 0 0 0 rgba(251,191,36,0.7);
          animation:upcomingPulse 1.8s infinite;
        }

        @keyframes upcomingPulse {
          0% { box-shadow:0 0 0 0 rgba(251,191,36,0.75); }
          70% { box-shadow:0 0 0 8px rgba(251,191,36,0); }
          100% { box-shadow:0 0 0 0 rgba(251,191,36,0); }
        }

        .project-image.btg-theme {
          background: linear-gradient(135deg, #451a03 0%, #92400e 48%, #166534 100%);
        }

        .project-image.vytl-theme {
          background: linear-gradient(135deg, #064e3b 0%, #059669 48%, #0284c7 100%);
        }

        .project-image.yaksha-theme {
          background: linear-gradient(135deg, #312e81 0%, #6d28d9 52%, #d97706 100%);
        }

        .project-image.knowway-theme {
          background: linear-gradient(135deg, #4c1d95 0%, #be185d 52%, #f472b6 100%);
        }

        .ai-badge {
          position:absolute;
          top:14px;
          right:14px;
          z-index:2;
          display:inline-flex;
          align-items:center;
          gap:5px;
          padding:5px 12px;
          border-radius:999px;
          background:rgba(15,23,42,0.72);
          backdrop-filter:blur(8px);
          -webkit-backdrop-filter:blur(8px);
          border:1px solid rgba(251,191,36,0.55);
          color:#fef3c7 !important;
          font-size:0.74rem;
          font-weight:700;
          letter-spacing:0.6px;
          text-transform:uppercase;
          box-shadow:0 4px 14px rgba(109,40,217,0.35);
        }

        .upcoming-pill-inline {
          display:inline-flex;
          align-items:center;
          gap:6px;
          font-size:0.72rem;
          font-weight:700;
          text-transform:uppercase;
          letter-spacing:0.5px;
          padding:3px 10px;
          border-radius:999px;
          background:rgba(245,158,11,0.14);
          color:#b45309 !important;
          border:1px solid rgba(245,158,11,0.35);
          margin-bottom:8px;
        }

        .upcoming-pill-inline.vytl {
          background:rgba(16,185,129,0.12);
          color:#047857 !important;
          border:1px solid rgba(16,185,129,0.3);
        }

        .project-image {
          height:220px;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          gap:14px;
          position:relative;
          background: linear-gradient(135deg, rgba(139,92,246,.75), rgba(124,58,237,.65), rgba(236,72,153,.55));
        }

        /* emoji icon in project card */
        .project-image .proj-emoji {
          font-size: 4rem;
          display: flex;
          align-items: center;
          justify-content: center;
          filter: drop-shadow(0 12px 25px rgba(0,0,0,.25));
          z-index: 1;
        }

        .project-image .label {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size:1.3rem !important;
          font-weight:600 !important;
          color:white !important;
          letter-spacing:.5px !important;
          text-shadow:0 6px 18px rgba(0,0,0,.25) !important;
          z-index: 1;
        }

        .project-image::after {
          content:"";
          position:absolute;
          width:140px;
          height:140px;
          background:rgba(255,255,255,.18);
          border-radius:50%;
          filter:blur(25px);
          z-index:0;
        }

        .project-content {
          padding:25px;
        }

        .project-content h3 {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-weight: 600;
          color: #1e1b4b !important; 
        }

        .project-content p {
          color:var(--muted) !important;
          margin-top:10px;
        }

        .project-content p b {
          color: #1e1b4b !important;
        }

        /* ===== EDUCATION / EXPERIENCE ===== */
        .edu-card {
          padding:28px;
          margin-bottom:20px;
          transition:.35s;
        }

        .edu-card h3 {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-weight: 600;
          color: #1e1b4b !important; 
        }

        .edu-card p {
          color:var(--muted) !important;
          margin-top:8px;
        }

        .edu-card p b {
          color: #1e1b4b !important;
        }

        .skill-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 14px;
        }

        .skill-chip {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size: 0.82rem;
          font-weight: 500;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(109,40,217,0.08);
          color: #5b21b6 !important;
          border: 1px solid rgba(109,40,217,0.18);
          white-space: nowrap;
          transition: .25s;
        }

        .skill-chip:hover {
          background: linear-gradient(135deg, #5b21b6, #ec4899);
          color: white !important;
          border-color: transparent;
        }

        /* ===== CONTACT ===== */
        .contact-card {
          text-align:center;
          padding:60px 30px;
          width: 100%;
        }

        .contact-card h2 {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-weight: 600;
          color: #1e1b4b !important; 
        }

        .contact-card p {
          color:var(--muted) !important;
          margin-top:15px;
        }

        .socials {
          display:flex;
          justify-content:center;
          gap:18px;
          margin-top:30px;
        }

        .socials a {
          width:100px;
          height:100px;
          border-radius:50%;
          display:flex;
          align-items:center;
          justify-content:center;
          text-decoration:none;
          color:#334155 !important;
          font-weight:600;
          background:white;
          border:1px solid rgba(139,92,246,.15);
          box-shadow: 0 4px 12px rgba(124,58,237,.06);
          transition:.3s;
        }

        .socials a i {
          color: #334155 !important;
          font-size:28px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .socials a:hover {
          background: linear-gradient(135deg, #5b21b6, #7c3aed, #8b5cf6, #ec4899);
          transform:translateY(-5px);
        }

        .socials a:hover i {
          color: white !important;
        }

        /* ===== HOVER EFFECTS ===== */
        .skill-card:hover,
        .project-card:hover,
        .edu-card:hover,
        .timeline-item:hover {
          transform:translateY(-10px);
          box-shadow: 0 20px 40px rgba(124,58,237,.18), 0 12px 24px rgba(236,72,153,.10);
        }

        /* ===== FOOTER ===== */
        :where(.portfolio-root) footer {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          padding:30px;
          text-align:center;
          color:var(--muted) !important;
        }

        @media(max-width:900px){
          :where(.portfolio-root) section {
            padding:64px 0;
          }
          .hero {
            min-height:auto;
            padding-top:110px;
            padding-bottom:60px;
          }
          .hero-content {
            grid-template-columns:1fr;
            gap:36px;
            text-align:center;
          }
          .hero-text h1 {
            font-size:3rem;
          }
          .hero-text p {
            margin-left:auto;
            margin-right:auto;
          }
          .buttons {
            justify-content:center;
            flex-wrap:wrap;
          }
          .nav-links {
            display:none;
          }
          .mobile-menu-btn {
            display:inline-flex;
          }
          .mobile-nav-drawer {
            display:flex;
            flex-direction:column;
            gap:8px;
            margin-top:14px;
            padding-top:14px;
            border-top:1px solid rgba(109,40,217,0.12);
          }
          .mobile-nav-drawer a {
            font-family: var(--font-poppins), 'Poppins', sans-serif;
            text-decoration:none;
            color:#1e1b4b !important;
            font-weight:500;
            padding:10px 12px;
            border-radius:12px;
            transition:background .2s ease, color .2s ease;
          }
          .mobile-nav-drawer a:hover,
          .mobile-nav-drawer a:active {
            background:rgba(139,92,246,0.1);
            color:#6d28d9 !important;
          }
          .avatar {
            width:190px;
            height:190px;
          }
        }

        @media(max-width:640px){
          :where(.portfolio-root) nav {
            top:12px;
            width:min(1150px,94%);
            padding:12px 18px;
          }
          .logo {
            font-size:1.15rem;
          }
          .hero {
            padding-top:96px;
            padding-bottom:48px;
          }
          .hero-text h1 {
            font-size:2.35rem;
          }
          .hero-text p {
            font-size:0.96rem;
            line-height:1.7;
          }
          .buttons {
            flex-direction:column;
            align-items:stretch;
            margin-top:26px;
          }
          .buttons .btn {
            text-align:center;
            width:100%;
          }
          .profile-card {
            padding:24px 18px;
          }
          .avatar {
            width:160px;
            height:160px;
          }
          .section-title {
            margin-bottom:36px;
          }
          .section-title h2 {
            font-size:2rem;
          }
          .skills-grid {
            gap:16px;
          }
          .skill-card {
            padding:22px;
          }
          .timeline::before {
            left:16px;
          }
          .timeline-item {
            margin-left:44px;
            padding:18px;
            margin-bottom:18px;
          }
          .timeline-dot {
            left:-42px;
            width:34px;
            height:34px;
            font-size:1rem;
            top:18px;
          }
          .projects-grid {
            gap:18px;
          }
          .project-image {
            height:170px;
          }
          .project-content {
            padding:20px;
          }
          .edu-card {
            padding:20px;
          }
          .skill-chip {
            white-space:normal;
            text-align:center;
          }
          .contact-card {
            padding:36px 20px;
          }
          .socials {
            flex-wrap:wrap;
            gap:14px;
          }
          .socials a {
            width:68px;
            height:68px;
          }
          .socials a i {
            font-size:22px;
          }
        }
      `}</style>

      {/* NAVBAR */}
      <nav className="glass">
        <div className="nav-content">
          <Link
            href="/"
            className="logo"
            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '10px' }}
          >
            <img
              src="/pj-avatar.jpg"
              alt="PJ Logo"
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid rgba(124, 58, 237, 0.25)',
              }}
            />
            <span>
              Prasad&apos;s <span>Portfolio</span>
            </span>
          </Link>
          <div className="nav-links">
            <a href="#skills">Skills</a>
            <a href="#experience">Education</a>
            <a href="#projects">Projects</a>
            <a href="#education">Experience</a>
            <a href="#certifications">Certifications</a>
            <a href="#contact">Contact</a>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <i className={menuOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'} />
          </button>
        </div>
        {menuOpen && (
          <div className="mobile-nav-drawer">
            <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
            <a href="#skills" onClick={() => setMenuOpen(false)}>Skills</a>
            <a href="#experience" onClick={() => setMenuOpen(false)}>Education</a>
            <a href="#projects" onClick={() => setMenuOpen(false)}>Projects</a>
            <a href="#education" onClick={() => setMenuOpen(false)}>Experience</a>
            <a href="#certifications" onClick={() => setMenuOpen(false)}>Certifications</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-text">
            <h4>Hello, I'm</h4>
            <h1>
              <span className="gradient">Prasad Jatkar</span>
            </h1>
            <p>
              A Computer Science graduate, Passionate about Full Stack Development, focused on crafting
              exceptional digital experiences, scalable web applications, and user-centered products that
              solve real-world problems.
            </p>
            <br />
            <p>
              <strong>Full Stack Developer | PHP | Next.js | Java | Kotlin | MySQL | PostGres<br /> | Java Spring Boot | React JS<br /> | WebSites | Android Apps</strong>
            </p>
            <div className="buttons">
              <a href="#projects" className="btn btn-primary">
                View Projects
              </a>
              <a href="#contact" className="btn btn-secondary">
                Contact Me
              </a>
              <a href="/Prasad-Jatkar-Resume.pdf" download className="btn btn-secondary">
                Download Resume
              </a>
            </div>
          </div>

          <div className="profile-card glass">
            <div className="avatar">
              <img src="https://photocdn.jeevansathi.com/62333/13/1246673821-1768843372077.jpeg" alt="Profile" />
            </div>
            <h2>Prasad Jatkar</h2>
            <p>
              • Computer Science Graduate<br />
              • Deloitte Internationals Intern<br />
              • Built Social Media, Games<br />
              &amp; Other Websites and Apps.
            </p>
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills">
        <div className="container">
          <div className="section-title">
            <h2>Skills</h2>
            <p>Technologies I use to build modern, secure products.</p>
          </div>
          <div className="skills-grid">
            {[
              {
                title: 'Frontend',
                icon: 'fa-solid fa-laptop-code',
                items: ['React JS', 'HTML', 'CSS', 'JavaScript', 'Next.js', 'Kotlin', 'Tailwind'],
              },
              {
                title: 'Backend',
                icon: 'fa-solid fa-server',
                items: ['C++', 'Node.js', 'PHP', 'Java', 'Erlang', 'Python', 'Java Spring Boot'],
              },
              {
                title: 'Databases',
                icon: 'fa-solid fa-database',
                items: ['PostgreSQL', 'MySQL', 'NoSQL', 'Room', 'SQLite', 'IDB', 'LocalStorage'],
              },
              {
                title: 'Cloud & DevOps',
                icon: 'fa-solid fa-cloud',
                items: ['AWS', 'Supabase', 'Vercel', 'Git', 'AI', 'AGI', 'AgenticAI', 'GitHub', 'Android Apps'],
              },
              {
                title: 'Cyber Security',
                icon: 'fa-solid fa-shield-halved',
                items: ['Honeypots', 'Anti-DDoS Attacks', 'Network Security', 'Encryption & Auth', 'Threat Mitigation'],
              },
            ].map((group) => (
              <div key={group.title} className="skill-card glass">
                <div className="skill-card-head">
                  <span className="skill-icon-badge" aria-hidden="true">
                    <i className={group.icon} />
                  </span>
                  <h3>{group.title}</h3>
                </div>
                <div className="skill-chips">
                  {group.items.map((skill) => (
                    <span key={skill} className="skill-chip">{skill}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EDUCATION */}
      <section id="experience">
        <div className="container">
          <div className="section-title">
            <h2>Education</h2>
            <p>Academic qualifications and certifications.</p>
          </div>
          <div className="timeline">
            <div className="timeline-item glass">
              <div className="timeline-dot">🎓</div>
              <h3>Bachelor of Science - Computer Science</h3>
              <p><strong>MIT University • Full Time • 94%</strong></p>
              <p>
                Top Ranker and Distinction Holder • Awarded First Price for Best Project in the Entire University.<br />
                Scholar who achieved Merit Marks &amp; Outstanding Grades with Maintaining Strong Academic Records.<br />
                Professors used to ask me code for solving practical problems (like timetable management).
              </p>
            </div>
            <div className="timeline-item glass">
              <div className="timeline-dot">🏫</div>
              <h3>Higher Secondary School</h3>
              <p>MIT Vishwashanti Gurukul School • Full Time</p>
              <p>First Class Grades • Scholar and Sensior Student Awardee.</p>
            </div>
            <div className="timeline-item glass">
              <div className="timeline-dot">📚</div>
              <h3>Senior Secondary School</h3>
              <p>S. P. Mandali Pune's late V. M. Mehta High School • Full Time</p>
              <p>First Class Grades • Ideal and Sensior Student Awardee.</p>
            </div>
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects">
        <div className="container">
          <div className="section-title">
            <h2>Projects</h2>
            <p>Selected work and featured case studies.</p>
          </div>
          <div className="projects-grid">

            {/* Project - KnowWay */}
            <div className="project-card glass">
              <div className="project-image yaksha-theme">
                <span className="ai-badge">✨ AI+</span>
                <img
                  src="/knowway-logo.png"
                  alt="KnowWay logo"
                  style={{
                    width: '145px',
                    height: '145px',
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 8px 18px rgba(0, 0, 0, 0.28))',
                  }}
                />
                <span className="label">KnowWay</span>
              </div>
              <div className="project-content">
                <h3>KnowWay — Chunked Reader &amp; Quiz</h3>
                <p><strong>Next.js, React, TypeScript, Tailwind CSS, Active Recall</strong></p>
                <p>Upload books or paste text and read in comfortable, auto-divided daily chunks or set a finish-in-N-days target. Includes auto-scroll, adjustable chunk sizes, extractive summaries, and instant memory-check quizzes.</p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <Link href="/portfolio/projects/knowway" className="btn-links">Launch KnowWay</Link>
                </div>
              </div>
            </div>

            {/* Project - Yaksha AI */}
            <div className="project-card glass">
              <div className="project-image yaksha-theme">
                <span className="ai-badge">✨ AI+</span>
                <img
                  src="/yaksha-ai-logo.png"
                  alt="Yaksha AI logo"
                  style={{
                    width: '155px',
                    height: '155px',
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 8px 18px rgba(0, 0, 0, 0.28))',
                  }}
                />
                <span className="label">Yaksha AI</span>
              </div>
              <div className="project-content">
                <h3>Yaksha AI — Book &amp; Text Q&amp;A</h3>
                <p><strong>Python, FastAPI, React, OpenAI-Compatible Free LLMs, BM25</strong></p>
                <p>Upload textbooks (.pdf, .docx, .txt) or paste any text and ask questions. Searches your text, grounds answers via free OpenAI-compatible LLMs, and honestly replies &ldquo;Not Found&rdquo; when absent or invalid.</p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <Link href="/portfolio/projects/yaksha-ai" className="btn-links">Launch Yaksha AI</Link>
                </div>
              </div>
            </div>

            {/* Project 1 */}
            <div className="project-card glass">
              <div className="project-image">
                <span className="proj-emoji">✉️</span>
                <span className="label">SocialMVP</span>
              </div>
              <div className="project-content">
                <h3>Social Media</h3>
                <p><strong>Next.js, Node.js, PostgreSQL</strong></p>
                <p>Full-stack application with authentication with Secure Chats<br />and Free Voice &amp; Video Calls.</p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <a href="/portfolio/projects/social-mvp" className="btn-links">Check Live Website</a>
                </div>
              </div>
            </div>

            {/* Project 2 */}
            <div className="project-card glass">
              <div className="project-image">
                <span className="proj-emoji">❤️</span>
                <span className="label">SoulMatch</span>
              </div>
              <div className="project-content">
                <h3>Matrimony Website</h3>
                <p><strong>CSS, HTML, JavaScript</strong></p>
                <p>Complete online Full-stack Matchmaking site featuring user centric UI/UX and efficient backend.</p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <a href="/portfolio/projects/matrimony" className="btn-links">Go To Live Website</a>
                </div>
              </div>
            </div>

            {/* Project 3 */}
            <div className="project-card glass">
              <div className="project-image">
                <span className="proj-emoji">💎</span>
                <span className="label">Luxora</span>
              </div>
              <div className="project-content">
                <h3>Jewellery Shop</h3>
                <p><strong>HTML, JavaScript, CSS</strong></p>
                <p>Smart &amp; Rich In UI/UX and Elite Designed Website For A Jewellery Shop animations powered by GEM Effects.</p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <a href="https://prasad-software.vercel.app/portfolio/projects/jewelary" className="btn-links">Go To Live Website</a>
                </div>
              </div>
            </div>

            {/* Project 4 */}
            <div className="project-card glass">
              <div className="project-image">
                <span className="proj-emoji">🎓</span>
                <span className="label">Jatkar School</span>
              </div>
              <div className="project-content">
                <h3>Jatkar School - Educational Website</h3>
                <p><strong>HTML, CSS, JavaScript</strong></p>
                <p>Kid-centric learning portal featuring Class 1–8 video lessons, cartoons, brainy games, inspirational thoughts slideshow, community forum &amp; subject tests.</p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <a href="/portfolio/projects/jatkarschool/homepage.html" className="btn-links">Go To Live Website</a>
                </div>
              </div>
            </div>

            {/* Project 5 */}
            <div className="project-card glass">
              <div className="project-image">
                <span className="proj-emoji">🥭</span>
                <span className="label">Mango Aura</span>
              </div>
              <div className="project-content">
                <h3>Mango Farm</h3>
                <p><strong>HTML, JavaScript, CSS</strong></p>
                <p>Summer Special Mango Sellers' Website For Aamrai Farmer.<br />Simple and Easy UI UX Design</p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <a href="https://prasad-software.vercel.app/portfolio/projects/mangoAura" className="btn-links">Go To Live Website</a>
                </div>
              </div>
            </div>

            {/* Project 6 */}
            <div className="project-card glass">
              <div className="project-image">
                <span className="proj-emoji">🏫</span>
                <span className="label">SchoolSystem</span>
              </div>
              <div className="project-content">
                <h3>School Management System</h3>
                <p><strong>HTML, PHP, CSS, Javascript, MySQL</strong></p>
                <p>CRUD-based system for managing student data. Won Best Project for this at MIT.</p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <Link href="/portfolio/projects/school-management" className="btn-links">
                    View Blueprint
                  </Link>
                </div>
              </div>
            </div>

            {/* Project 7 */}
            <div className="project-card glass">
              <div className="project-image">
                <span className="proj-emoji">📅</span>
                <span className="label">TimeTable</span>
              </div>
              <div className="project-content">
                <h3>Timetable Management System</h3>
                <p><strong>HTML, PHP, CSS, Javascript, MySQL</strong></p>
                <p>MIT Professors requested me for managing timetable and schedule. Developed this site with strong logic and practically implemented this site for MIT Staff.</p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <Link href="/portfolio/projects/timetable-management" className="btn-links">
                    View Blueprint
                  </Link>
                </div>
              </div>
            </div>
			
			
            {/* Project 8 - PrasadToday Newspaper */}
            <div className="project-card glass">
              <div className="project-image">
                <span className="proj-emoji">📰</span>
                <span className="label">PrasadToday</span>
              </div>
              <div className="project-content">
                <h3>PrasadToday - Daily Newspaper</h3>
                <p><strong>Python, Next.js, Broadsheet Layout, REST API</strong></p>
                <p>Personalized newspaper engine. Users select preferred genres (Sports, Business, India, Internationals, Movies &amp; TV) to dynamically render an authentic broadsheet newspaper.</p>
                <br />
                <div style={{ textAlign: 'center', display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  <a href="/portfolio/projects/prasad-today" className="btn-links">Go To Live Website</a>
                </div>
              </div>
            </div>

            {/* Project 9 */}
            <div className="project-card glass">
              <div className="project-image">
                <span className="proj-emoji">✅</span>
                <span className="label">TaskFlow Pro</span>
              </div>
              <div className="project-content">
                <h3>Task Manager</h3>
                <p><strong>Java, HTML, CSS, JavaScript, Storage</strong></p>
                <p>Task tracking app with progress completion status.<br />Designed Tasks creation with completion and deletion options.</p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <a href="https://prasad-software.vercel.app/portfolio/projects/tasks" className="btn-links">Go To Live Website</a>
                </div>
              </div>
            </div>

            {/* Project 10 */}
            <div className="project-card glass">
              <div className="project-image">
                <span className="proj-emoji">⚛️</span>
                <span className="label">QuantumSync</span>
              </div>
              <div className="project-content">
                <h3>Arcade Game</h3>
                <p><strong>Html, CSS, JavaScript, Boot, Sessions</strong></p>
                <p>Arcade Game<br />Designed to Improve Maths Calculations<br />Simulteneously It Improves Academic Efficiency.</p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <a href="https://prasad-software.vercel.app/portfolio/projects/game/quantumSync" className="btn-links">Play the Game</a>
                </div>
              </div>
            </div>

            {/* Project 11 (Second Last) */}
            <div className="project-card glass">
              <div className="project-image">
                <img
                  src="/daily-rat-race-logo.png"
                  alt="Daily Rat Race logo"
                  style={{
                    width: '155px',
                    height: '155px',
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 8px 18px rgba(0, 0, 0, 0.25))',
                  }}
                />
                <span className="label">Daily Rat Race</span>
              </div>
              <div className="project-content">
                <h3>Comman Man Endless Runner</h3>
                <p><strong>Java, Spring Boot, HTML5 Canvas, TypeScript</strong></p>
                <p>Dedicated to every common person&apos;s daily journey.<br />Play as a student, corporate, doctor, chef or hustler dodging bosses, bad neighbours, cancelled trains &amp; overtime while collecting chai, family mithai &amp; small wins.</p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <a href="/portfolio/projects/game/daily-rat-race" className="btn-links">Play the Game</a>
                </div>
              </div>
            </div>

            {/* Project 12 */}
            <div className="project-card glass">
              <div className="project-image">
                <span className="proj-emoji">🎮</span>
                <span className="label">Sqube</span>
              </div>
              <div className="project-content">
                <h3>Arcade Game</h3>
                <p><strong>Html, CSS, JavaScript, Boot, Sessions</strong></p>
                <p>Arcade Game<br />Designed to Improve Maths Calculations<br />Simulteneously It Improves Academic Efficiency.</p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <a href="https://prasad-software.vercel.app/portfolio/projects/game/sqube" className="btn-links">Play the Game</a>
                </div>
              </div>
            </div>

            {/* Project 13 - Live: Vytl */}
            <div className="project-card glass">
              <div className="project-image">
                <img
                  src="/portfolio/projects/vytl/vytl-logo.png"
                  alt="Vytl Logo"
                  style={{
                    width: '155px',
                    height: '155px',
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 8px 18px rgba(0, 0, 0, 0.25))',
                  }}
                />
                <span className="label">Vytl</span>
              </div>
              <div className="project-content">
                <h3>Vytl — Indian Diet, Health, Hydration &amp; Exercise Tracker</h3>
                <p><strong>HTML, CSS, JavaScript, IndexedDB, Offline PWA</strong></p>
                <p>
                  Offline-capable wellness companion with 46 Indian foods, live meal summation, BP/Blood Sugar/Weight graphs, humorous advice popups, streaks, hydration reminders, and Motivation Hub.
                </p>
                <br />
                <div style={{ textAlign: 'center', display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <a href="/portfolio/projects/vytl/index.html" className="btn-links">
                    <i className="fa-solid fa-bolt" aria-hidden="true" style={{ marginRight: '6px' }} />
                    Launch Live App
                  </a>
                  <Link href="/portfolio/projects/vytl" className="btn-links">
                    Overview
                  </Link>
                </div>
              </div>
            </div>

            {/* Project 14 - Upcoming: BTG */}
            <div className="project-card upcoming-card glass">
              <div className="project-image btg-theme">
                <span className="upcoming-badge">
                  <span className="upcoming-pulse" aria-hidden="true" />
                  Upcoming Project
                </span>
                <span className="proj-emoji">🌳</span>
                <span className="label">BTG</span>
              </div>
              <div className="project-content">
                <span className="upcoming-pill-inline">
                  <i className="fa-solid fa-hourglass-half" aria-hidden="true" /> In Design &amp; Discovery
                </span>
                <h3>BTG — Ancestors &amp; Family History</h3>
                <p><strong>Next.js, TypeScript, Interactive Lineage Graph, Archive Vault</strong></p>
                <p>
                  Informative heritage platform to document ancestors, map multi-generational family trees, preserve oral stories, migrations, and cultural heirlooms.
                </p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <Link href="/portfolio/projects/btg" className="btn-links">
                    <i className="fa-solid fa-compass" aria-hidden="true" style={{ marginRight: '6px' }} />
                    Preview Upcoming Project
                  </Link>
                </div>
              </div>
            </div>

            {/* Project 15 - Upcoming: Cyber Police */}
            <div className="project-card upcoming-card glass">
              <div
                className="project-image"
                style={{
                  background: 'linear-gradient(135deg, #020617 0%, #0f172a 48%, #0284c7 100%)',
                }}
              >
                <span className="upcoming-badge">
                  <span className="upcoming-pulse" aria-hidden="true" />
                  Upcoming Project
                </span>
                <img
                  src="/cyber-police-logo.png"
                  alt="Cyber Police logo"
                  style={{
                    width: '155px',
                    height: '155px',
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 8px 22px rgba(56, 189, 248, 0.45))',
                  }}
                />
                <span className="label">Cyber Police</span>
              </div>
              <div className="project-content">
                <span
                  className="upcoming-pill-inline"
                  style={{
                    background: 'rgba(14, 165, 233, 0.14)',
                    color: '#0369a1',
                    borderColor: 'rgba(14, 165, 233, 0.35)',
                  }}
                >
                  <i className="fa-solid fa-shield-halved" aria-hidden="true" /> In R&amp;D &amp; Architecture
                </span>
                <h3>Cyber Police — Threat Defense &amp; Safety</h3>
                <p><strong>Next.js, Python, Threat Intel, Anti-Phishing, Network Guard</strong></p>
                <p>
                  Futuristic cybersecurity platform designed to shield users from attackers, phishing links, malware, data leaks, and real-time cyber threats.
                </p>
                <br />
                <div style={{ textAlign: 'center' }}>
                  <Link href="/portfolio/projects/cyber-police" className="btn-links">
                    <i className="fa-solid fa-shield-halved" aria-hidden="true" style={{ marginRight: '6px' }} />
                    Preview Upcoming Project
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section id="education">
        <div className="container">
          <div className="section-title">
            <h2>Experience</h2>
            <p>My professional journey so far</p>
          </div>
          <div className="edu-card glass">
            <h3>Technology Consulting Intern (Software Developer) • Deloitte Internationals</h3>
            <img 
              src="https://clipground.com/images/deloitte-logo-png-13.png" 
              alt="Deloitte Logo"
              style={{ display: 'block', margin: '20px auto 20px auto', height: '20px', width: '120px' }} 
            />
            <p><strong>Skills Developed</strong></p>
            <div className="skill-chips">
              {[
                'Client Discovery',
                'Design a Business Case',
                'Further Analysis & Solution Presentation',
                'Presentation',
                'Considerations For Mobilisation',
                'Understanding Cloud Computing',
                'Define the Project Approach',
                'Conduct a Market Scan',
                'Cloud Feasibility Assessment',
                'Cloud Readiness Assessment',
              ].map((skill) => (
                <span key={skill} className="skill-chip">{skill}</span>
              ))}</div>
          </div>
        </div>
      </section>

      {/* CERTIFICATIONS */}
      <section id="certifications">
        <div className="container">
          <div className="section-title">
            <h2>Certifications &amp; Credentials</h2>
            <p>50+ verified certifications from top global universities, national bodies &amp; tech leaders.</p>
          </div>

          <div className="cert-banner glass">
            <div className="cert-banner-left">
              <div className="cert-count-badge">
                50+
                <span>Certs</span>
              </div>
              <div>
                <h3>Global Academic, Government &amp; Industry Recognition</h3>
                <p>
                  Completed 50+ specialized certifications across Software Engineering, AI, Cloud Computing,
                  Cyber Security, and Research from premier institutions worldwide.
                </p>
              </div>
            </div>
          </div>

          <div className="cert-grid">
            {[
              { name: 'State University of New York', abbr: 'SUNY', tag: 'Global University', bg: 'linear-gradient(135deg, #004c97, #0072ce)', icon: 'fa-solid fa-building-columns' },
              { name: 'University of London', abbr: 'UoL', tag: 'Global University', bg: 'linear-gradient(135deg, #6b1d45, #a3265f)', icon: 'fa-solid fa-graduation-cap' },
              { name: 'University of Sydney', abbr: 'USYD', tag: 'Global University', bg: 'linear-gradient(135deg, #b53224, #e64626)', icon: 'fa-solid fa-landmark' },
              { name: 'University of Tokyo', abbr: 'UTokyo', tag: 'Global University', bg: 'linear-gradient(135deg, #1d4ed8, #3b82f6)', icon: 'fa-solid fa-torii-gate' },
              { name: 'Case Western Reserve University', abbr: 'CWRU', tag: 'Global University', bg: 'linear-gradient(135deg, #0a304e, #1e5f8a)', icon: 'fa-solid fa-university' },
              { name: 'ISRO', abbr: 'ISRO', tag: 'Space & Research', bg: 'linear-gradient(135deg, #ea580c, #0284c7)', icon: 'fa-solid fa-rocket' },
              { name: 'MeitY', abbr: 'MeitY', tag: 'Govt. of India', bg: 'linear-gradient(135deg, #0f766e, #14b8a6)', icon: 'fa-solid fa-microchip' },
              { name: 'ICMR', abbr: 'ICMR', tag: 'Medical Research', bg: 'linear-gradient(135deg, #0369a1, #38bdf8)', icon: 'fa-solid fa-flask' },
              { name: 'Government of India', abbr: 'GoI', tag: 'National Credential', bg: 'linear-gradient(135deg, #f97316, #16a34a)', icon: 'fa-solid fa-award' },
              { name: 'NSDL', abbr: 'NSDL', tag: 'FinTech & Infra', bg: 'linear-gradient(135deg, #1e3a8a, #4f46e5)', icon: 'fa-solid fa-building-shield' },
              { name: 'IFERP', abbr: 'IFERP', tag: 'Engineering Research', bg: 'linear-gradient(135deg, #6d28d9, #9333ea)', icon: 'fa-solid fa-atom' },
              { name: 'Infosys', abbr: 'INFY', tag: 'Enterprise Tech', bg: 'linear-gradient(135deg, #007cc3, #005a9e)', icon: 'fa-solid fa-code' },
              { name: 'Reliance Foundation', abbr: 'RF', tag: 'Industry & Skills', bg: 'linear-gradient(135deg, #b91c1c, #dc2626)', icon: 'fa-solid fa-gem' },
              { name: 'Tech Mahindra', abbr: 'TechM', tag: 'Enterprise Tech', bg: 'linear-gradient(135deg, #991b1b, #e11d48)', icon: 'fa-solid fa-network-wired' },
            ].map((inst) => (
              <div key={inst.name} className="cert-card glass">
                <div className="cert-logo" style={{ background: inst.bg }} title={inst.name}>
                  <i className={inst.icon} style={{ fontSize: '1.15rem' }} />
                </div>
                <div className="cert-info">
                  <h4>{inst.name}</h4>
                  <span>{inst.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact">
        <div className="container">
          <div className="contact-card glass">
            <h2>Get In Touch</h2>
            <p>Open to freelance projects, collaborations, and exciting opportunities.</p>
            <div className="socials">
              <a href="tel:9588672939"><i className="fa-solid fa-phone"></i></a>
              <a href="https://www.github.com/prasadjat" target="_blank" rel="noopener noreferrer"><i className="fa-brands fa-github"></i></a>
              <a href="mailto:jpra321@gmail.com"><i className="fa-solid fa-envelope"></i></a>
            </div>
          </div>
        </div>
      </section>

      <footer>
        © 2026 Prasad Jatkar.
      </footer>
    </div>
  );
}
