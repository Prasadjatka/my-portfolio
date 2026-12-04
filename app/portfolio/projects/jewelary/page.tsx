'use client';

import React, { useEffect, useRef } from 'react';

export default function LuxoraJewelry() {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 1. Mouse Move Glow Effect
    const handleMouseMove = (e: MouseEvent) => {
      if (glowRef.current) {
        glowRef.current.style.left = `${e.clientX}px`;
        glowRef.current.style.top = `${e.clientY}px`;
      }
    };

    document.addEventListener('mousemove', handleMouseMove);

    // 2. Floating Gems Generator
    const createGem = () => {
      const container = document.querySelector('.gem-container');
      if (!container) return;

      const gem = document.createElement('div');
      gem.classList.add('floating-gem');

      const colors = [
        'linear-gradient(145deg,#38bdf8,#0ea5e9,#dff9ff)',
        'linear-gradient(145deg,#22c55e,#15803d,#dcffe7)',
        'linear-gradient(145deg,#a855f7,#6d28d9,#f3e8ff)',
        'linear-gradient(145deg,#ff4da6,#be185d,#ffd9ec)',
        'linear-gradient(145deg,#f59e0b,#d97706,#fff0c2)'
      ];

      const gemCore = document.createElement('div');
      gemCore.className = 'gem-core';
      gemCore.style.background = colors[Math.floor(Math.random() * colors.length)];

      const frame = document.createElement('div');
      frame.className = 'gem-frame';

      gem.appendChild(frame);
      gem.appendChild(gemCore);

      for (let i = 1; i <= 5; i++) {
        const facet = document.createElement('div');
        facet.className = `facet facet${i}`;
        gemCore.appendChild(facet);
      }

      const spark = document.createElement('div');
      spark.className = 'spark';
      gemCore.appendChild(spark);

      gem.style.left = `${Math.random() * window.innerWidth}px`;
      gem.style.bottom = '-100px';

      const size = Math.random() * 26 + 34;
      gem.style.width = `${size}px`;
      gem.style.height = `${size * 1.45}px`;
      gem.style.animationDuration = `${Math.random() * 6 + 8}s`;
      gem.style.transform = `rotate(${Math.random() * 40 - 20}deg)`;

      container.appendChild(gem);

      setTimeout(() => {
        gem.remove();
      }, 14000);
    };

    const gemInterval = setInterval(createGem, 500);

    // 3. Optional Scroll Trigger Reveal Logic (Now safe for standard presentation layers)
    const handleScroll = () => {
      const cards = document.querySelectorAll('.card');
      cards.forEach((card) => {
        const element = card as HTMLElement;
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight - 50) {
          element.classList.add('reveal-active');
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    setTimeout(handleScroll, 100);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      clearInterval(gemInterval);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <>
      {/* Interactive Background Glow */}
      <div ref={glowRef} className="scroll-glow" />

      {/* Navigation */}
      <nav>
        <div className="logo">LUXORA</div>
        <ul>
          <li><a href="#collections">Collections</a></li>
          <li><a href="#story">Our Story</a></li>
          <li><a href="#reviews">Reviews</a></li>
        </ul>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="gem-container" />
        <div className="hero-content">
          <h1>Crafted Diamonds.<br />Timeless Luxury.</h1>
          <p>
            Discover handcrafted jewelry designed with brilliance, elegance,
            and unforgettable sparkle. Experience premium luxury with a modern digital experience.
          </p>
          <a href="#collections" className="btn">Explore Collection</a>
        </div>
      </section>

      {/* Signature Collections Section */}
      <section className="section" id="collections">
        <div className="section-title">
          <h2>Signature Collections</h2>
          <p>Luxury pieces designed to shine beyond generations.</p>
        </div>

        <div className="collection-grid">
          {/* Card 1 */}
          <div className="card reveal-active">
            <div className="shine" />
            <img src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=1200&auto=format&fit=crop" alt="Diamond Royale" />
            <div className="card-content">
              <h3>Diamond Royale</h3>
              <p>Elegant diamond necklaces crafted with precision and luxurious brilliance.</p>
              <div className="price">$4,800</div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="card reveal-active">
            <div className="shine" />
            <img src="https://www.valltasy.com/wp-content/uploads/2019/11/rainbow-multi-gemstone-necklace-in-gold-filled-precious-drop-necklace-ef004a9dcaed-2085519536-1250x938.jpg" alt="Emerald Essence" />
            <div className="card-content">
              <h3>Emerald Essence</h3>
              <p>Premium emerald gemstone rings inspired by timeless royalty.</p>
              <div className="price">$3,250</div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="card reveal-active">
            <div className="shine" />
            <img src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=1200&auto=format&fit=crop" alt="Golden Aura" />
            <div className="card-content">
              <h3>Golden Aura</h3>
              <p>Exclusive handcrafted gold jewelry with a modern luxury finish.</p>
              <div className="price">$5,600</div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="section" id="story">
        <div className="story">
          <img src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1400&auto=format&fit=crop" alt="Our Craft" />
          <div className="story-text">
            <h3>Luxury Meets Modern Experience</h3>
            <p>
              At LUXORA, every gemstone tells a story. Our artisans combine
              traditional craftsmanship with contemporary elegance to create jewelry
              that feels rare, emotional, and unforgettable.
              <br /><br />
              Designed with immersive digital aesthetics, smooth animations,
              and glowing diamond effects, this experience reflects the brilliance
              of the pieces themselves.
            </p>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="section" id="reviews">
        <div className="section-title">
          <h2>Client Experiences</h2>
          <p>Luxury trusted by collectors around the world.</p>
        </div>

        <div className="testimonials">
          <div className="testimonial">
            <p>“Absolutely breathtaking experience. The website feels as premium as the jewelry itself.”</p>
            <h4>— Sophia Williams</h4>
          </div>

          <div className="testimonial">
            <p>“The shine effects and luxury interface make browsing incredibly immersive.”</p>
            <h4>— Daniel Carter</h4>
          </div>

          <div className="testimonial">
            <p>“Elegant design, smooth interactions, and world-class presentation.”</p>
            <h4>— Isabella Moore</h4>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer>
        © 2026 LUXORA Jewelry — Crafted By Prasad Jatkar with Elegance & Luxury
      </footer>

      <style jsx global>{`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    scroll-behavior: smooth;
  }

  /* Hide scrollbar for Chrome, Safari and Opera */
  html::-webkit-scrollbar,
  body::-webkit-scrollbar {
    display: none;
  }

  /* Hide scrollbar for IE, Edge and Firefox */
  html, body {
    -ms-overflow-style: none;  /* IE and Edge */
    scrollbar-width: none;  /* Firefox */
  }

  body {
    background: #090909;
    color: #fff;
    font-family: 'Poppins', sans-serif;
    overflow-x: hidden;
  }

  body::before {
    content: "";
    position: fixed;
    width: 100%;
    height: 100%;
    background:
      radial-gradient(circle at 20% 20%, rgba(255,215,0,0.08), transparent 30%),
      radial-gradient(circle at 80% 10%, rgba(255,255,255,0.06), transparent 25%),
      radial-gradient(circle at 50% 80%, rgba(255,215,0,0.05), transparent 30%);
    z-index: -1;
  }

  nav {
    position: fixed;
    top: 0;
    width: 100%;
    padding: 22px 8%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    backdrop-filter: blur(12px);
    background: rgba(0,0,0,0.35);
    z-index: 1000;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }

  .logo {
    font-family: 'Cinzel', serif;
    font-size: 2rem;
    color: #f7d774;
    letter-spacing: 3px;
    font-weight: 700;
  }

  nav ul {
    display: flex;
    list-style: none;
    gap: 35px;
  }

  nav a {
    text-decoration: none;
    color: #fff;
    font-size: 0.95rem;
    transition: 0.3s;
    position: relative;
  }

  nav a::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: -6px;
    width: 0%;
    height: 2px;
    background: #f7d774;
    transition: 0.3s;
  }

  nav a:hover::after {
    width: 100%;
  }

  .hero {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 0 8%;
    position: relative;
    overflow: hidden;
  }

  .gem-container {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 1;
  }

  .hero-content {
    max-width: 850px;
    animation: fadeIn 1.5s ease;
    position: relative;
    z-index: 2;
  }

  .hero h1 {
    font-family: 'Cinzel', serif;
    font-size: 5rem;
    line-height: 1.1;
    margin-bottom: 20px;
    background: linear-gradient(to right,#fff,#f7d774,#fff);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .hero p {
    color: #d0d0d0;
    font-size: 1.1rem;
    line-height: 1.8;
    margin-bottom: 40px;
  }

  .btn {
    display: inline-block;
    padding: 16px 38px;
    border-radius: 50px;
    background: linear-gradient(135deg,#f7d774,#b98a2f);
    color: #111;
    font-weight: 600;
    text-decoration: none;
    transition: 0.4s;
    box-shadow: 0 10px 30px rgba(247,215,116,0.3);
  }

  .btn:hover {
    transform: translateY(-5px) scale(1.03);
    box-shadow: 0 15px 40px rgba(247,215,116,0.5);
  }

  .floating-gem {
    position: absolute;
    width: 40px;
    height: 58px;
    transform-style: preserve-3d;
    animation: floatGem 10s linear infinite;
    opacity: 0.98;
    overflow: visible;
    filter:
      drop-shadow(0 0 8px rgba(255,255,255,0.9))
      drop-shadow(0 0 18px rgba(255,215,0,0.45));
  }

  .floating-gem .gem-frame {
    position: absolute;
    inset: 0;
    background: linear-gradient(145deg,#ffefb0,#c18b1c,#fff3c4,#8b5a00);
    clip-path: polygon(50% 0%, 86% 18%, 100% 56%, 72% 92%, 50% 100%, 28% 92%, 0% 56%, 14% 18%);
  }

  .floating-gem .gem-core {
    position: absolute;
    inset: 4px;
    clip-path: polygon(50% 0%, 84% 20%, 100% 56%, 72% 90%, 50% 100%, 28% 90%, 0% 56%, 16% 20%);
    overflow: hidden;
  }

  .floating-gem .facet {
    position: absolute;
    inset: 0;
    opacity: 0.95;
  }

  .floating-gem .facet1 {
    clip-path: polygon(50% 0%,84% 20%,58% 56%);
    background: rgba(255,255,255,0.45);
  }

  .floating-gem .facet2 {
    clip-path: polygon(16% 20%,50% 0%,42% 56%);
    background: rgba(255,255,255,0.22);
  }

  .floating-gem .facet3 {
    clip-path: polygon(0% 56%,42% 56%,28% 90%);
    background: rgba(255,255,255,0.18);
  }

  .floating-gem .facet4 {
    clip-path: polygon(58% 56%,100% 56%,72% 90%);
    background: rgba(255,255,255,0.3);
  }

  .floating-gem .facet5 {
    clip-path: polygon(42% 56%,58% 56%,50% 100%);
    background: rgba(255,255,255,0.55);
  }

  .floating-gem .spark {
    position: absolute;
    width: 38%;
    height: 38%;
    border-radius: 50%;
    background: rgba(255,255,255,0.95);
    top: 12%;
    left: 18%;
    filter: blur(3px);
    mix-blend-mode: screen;
  }

  .section {
    padding: 120px 8%;
  }

  .section-title {
    text-align: center;
    margin-bottom: 70px;
  }

  .section-title h2 {
    font-family: 'Cinzel', serif;
    font-size: 3rem;
    color: #f7d774;
    margin-bottom: 15px;
  }

  .section-title p {
    color: #bbb;
  }

  .collection-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit,minmax(280px,1fr));
    gap: 30px;
  }

  .card {
    position: relative;
    overflow: hidden;
    border-radius: 24px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.08);
    backdrop-filter: blur(15px);
    transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.5s ease, opacity 0.6s ease;
    opacity: 1;
    transform: translateY(0px);
  }

  .card:hover {
    transform: translateY(-10px) !important;
    box-shadow: 0 25px 60px rgba(255,215,0,0.12);
  }

  .card img {
    width: 100%;
    height: 340px;
    object-fit: cover;
    display: block;
  }

  .card-content {
    padding: 25px;
  }

  .card h3 {
    font-size: 1.4rem;
    margin-bottom: 10px;
    color: #f7d774;
  }

  .card p {
    color: #ccc;
    line-height: 1.7;
    font-size: 0.95rem;
  }

  .price {
    margin-top: 18px;
    font-size: 1.1rem;
    font-weight: 600;
  }

  .shine {
    position: absolute;
    top: -100%;
    left: -100%;
    width: 60%;
    height: 250%;
    background: linear-gradient(
      to right,
      rgba(255,255,255,0) 0%,
      rgba(255,255,255,0.1) 45%,
      rgba(255,255,255,0.9) 50%,
      rgba(255,255,255,0.1) 55%,
      rgba(255,255,255,0) 100__
    );
    transform: rotate(25deg);
    transition: 1s;
  }

  .card:hover .shine {
    left: 160%;
    top: 120%;
  }

  .story {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 60px;
    align-items: center;
  }

  .story img {
    width: 100%;
    border-radius: 24px;
    box-shadow: 0 25px 50px rgba(0,0,0,0.5);
  }

  .story-text h3 {
    font-family: 'Cinzel', serif;
    font-size: 2.5rem;
    color: #f7d774;
    margin-bottom: 25px;
  }

  .story-text p {
    color: #d0d0d0;
    line-height: 2;
  }

  .testimonials {
    display: grid;
    grid-template-columns: repeat(auto-fit,minmax(280px,1fr));
    gap: 30px;
  }

  .testimonial {
    padding: 35px;
    border-radius: 24px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.08);
  }

  .testimonial p {
    color: #ddd;
    line-height: 1.8;
  }

  .testimonial h4 {
    margin-top: 20px;
    color: #f7d774;
  }

  footer {
    padding: 50px 8%;
    text-align: center;
    border-top: 1px solid rgba(255,255,255,0.08);
    color: #aaa;
  }

  .scroll-glow {
    position: fixed;
    width: 300px;
    height: 300px;
    background: radial-gradient(circle, rgba(247,215,116,0.25), transparent 70%);
    border-radius: 50%;
    pointer-events: none;
    mix-blend-mode: screen;
    transform: translate(-50%,-50%);
    z-index: 9999;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes floatGem {
    0% {
      transform: translateY(0) rotate(0deg) scale(0.5);
      opacity: 0;
    }
    10% {
      opacity: 1;
    }
    50% {
      transform: translateY(-50vh) rotate(180deg) scale(1);
    }
    100% {
      transform: translateY(-110vh) rotate(360deg) scale(0.6);
      opacity: 0;
    }
  }

  @media(max-width:900px) {
    .hero h1 {
      font-size: 3.2rem;
    }
    .story {
      grid-template-columns: 1fr;
    }
    nav ul {
      gap: 15px;
    }
  }
`}</style>
    </>
  );
}