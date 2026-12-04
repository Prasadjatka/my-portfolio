'use client';

import { useEffect, useState, MouseEvent } from 'react';
import Link from 'next/link';

// Define the type for the coordinates
interface GlowPosition {
  x: number;
  y: number;
}

export default function MangoAura() {
  const [glowPos, setGlowPos] = useState<GlowPosition>({ x: -1000, y: -1000 });

  useEffect(() => {
    const handleMouseMove = (e: globalThis.MouseEvent) => {
      setGlowPos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <>
      {/* Dynamic Cursor Glow Effect */}
      <div 
        className="glow" 
        style={{ left: `${glowPos.x}px`, top: `${glowPos.y}px` }}
      />

      {/* NAVBAR */}
      <nav>
        <div className="logo">MangoAura</div>
        <ul>
          <li><Link href="#order">Order Online</Link></li>
          <li><Link href="#contact">Contact</Link></li>
        </ul>
      </nav>

      {/* HERO SECTION */}
      <section className="hero">
        <div className="left">
          <div className="small-tag">Freshly Harvested Premium Mangoes</div>
          <h1>Pure <span>Summer</span><br />In Every Bite.</h1>
          <p>
            Handpicked mangoes delivered directly from premium farms.
            Sweet, juicy, naturally ripened, and packed with freshness.
            Experience a modern fruit shopping experience with rich visuals
            and vibrant flavors.
          </p>
          <div className="hero-buttons">
            <Link href="#order" className="btn primary">Order Now</Link>
            <Link href="#contact" className="btn secondary">Contact Us</Link>
          </div>
        </div>

        <div className="right">
          <div className="mango-wrapper">
            <img 
              className="main-mango"
              src="https://png.pngtree.com/png-vector/20240906/ourmid/pngtree-mangos-on-white-background-png-image_13773461.png" 
              alt="Premium Mangoes" 
            />
          </div>
        </div>
      </section>

      {/* ORDER SECTION */}
      <section className="section" id="order">
        <div className="section-title">
          <h2>Order Online</h2>
          <p>Fresh mango varieties delivered to your doorstep.</p>
        </div>

        <div className="order-grid">
          {/* Card 1 */}
          <div className="order-card">
            <div className="card-image">
              <img src="https://th.bing.com/th/id/R.6d1d315a35b6767ce31068452bef9508?rik=flwnTKSqTLb5KA&riu=http%3a%2f%2fwww.pngall.com%2fwp-content%2fuploads%2f2016%2f04%2fMango-PNG-File.png&ehk=yYnSKpdWr4VoCI7W7HPMpR0ZyxTQjMpphaHwrWpvAFo%3d&risl=&pid=ImgRaw&r=0" alt="Alphonso Mango" />
            </div>
            <div className="card-content">
              <h3>Alphonso Mango</h3>
              <p>Rich aroma, creamy texture, and naturally sweet flavor loved across India.</p>
              <div className="price">₹799 / Box</div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="order-card">
            <div className="card-image">
              <img src="https://png.pngtree.com/png-vector/20240528/ourmid/pngtree-mango-splash-png-image_12517966.png" alt="Kesar Mango" />
            </div>
            <div className="card-content">
              <h3>Kesar Mango</h3>
              <p>Bright saffron-colored mangoes with juicy pulp and premium sweetness.</p>
              <div className="price">₹699 / Box</div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="order-card">
            <div className="card-image">
              <img src="https://www.pngplay.com/wp-content/uploads/6/Organic-Mango-PNG.png" alt="Dasheri Mango" />
            </div>
            <div className="card-content">
              <h3>Dasheri Mango</h3>
              <p>Soft textured mangoes with refreshing flavor and smooth sweetness.</p>
              <div className="price">₹599 / Box</div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="section" id="contact">
        <div className="contact-box">
          <div className="contact-left">
            <h2>Get In Touch</h2>
            <p>
              Want bulk orders or daily deliveries?
              Reach out to us and enjoy farm-fresh mangoes delivered with care.
            </p>
          </div>

          <div className="contact-right">
            <input className="input" type="text" placeholder="Your Name" />
            <input className="input" type="email" placeholder="Email Address" />
            <textarea className="input" rows={5} placeholder="Message"></textarea>
            <button className="submit-btn">Send Message</button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        © 2026 MangoAura - Taste The Freshness
      </footer>

      {/* Embedded Global Styles */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          scroll-behavior: smooth;
        }

        body {
          font-family: 'Poppins', sans-serif;
          background: #fff8ef;
          overflow-x: hidden;
          color: #2e1800;
        }

        body::before {
          content: "";
          position: fixed;
          inset: 0;
          background:
            radial-gradient(circle at top left, rgba(255,183,0,0.25), transparent 28%),
            radial-gradient(circle at bottom right, rgba(255,120,0,0.15), transparent 28%);
          z-index: -2;
        }

        .glow {
          position: fixed;
          width: 350px;
          height: 350px;
          background: radial-gradient(circle, rgba(255,174,0,0.22), transparent 70%);
          border-radius: 50%;
          pointer-events: none;
          z-index: -1;
          transform: translate(-50%, -50%);
        }

        nav {
          position: fixed;
          top: 0;
          width: 100%;
          padding: 24px 8%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          backdrop-filter: blur(14px);
          background: rgba(255,255,255,0.55);
          border-bottom: 1px solid rgba(255,180,0,0.18);
          z-index: 1000;
        }

        .logo {
          font-size: 2rem;
          font-weight: 700;
          color: #ff9800;
        }

        nav ul {
          display: flex;
          gap: 35px;
          list-style: none;
        }

        nav a {
          text-decoration: none;
          color: #5d3400;
          font-weight: 500;
          transition: 0.3s;
        }

        nav a:hover {
          color: #ff9800;
        }

        .hero {
          min-height: 100vh;
          padding: 120px 8% 50px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
        }

        .left {
          width: 48%;
        }

        .small-tag {
          display: inline-block;
          padding: 10px 18px;
          background: rgba(255,183,0,0.15);
          border: 1px solid rgba(255,183,0,0.25);
          border-radius: 40px;
          color: #ff9800;
          font-weight: 600;
          margin-bottom: 25px;
        }

        .left h1 {
          font-size: 5.4rem;
          line-height: 1;
          margin-bottom: 24px;
          font-weight: 700;
        }

        .left h1 span {
          color: #ff9800;
          font-weight: 700;
        }

        .left p {
          font-size: 1.08rem;
          line-height: 2;
          color: #724a12;
          margin-bottom: 40px;
          max-width: 600px;
        }

        .hero-buttons {
          display: flex;
          gap: 18px;
        }

        .btn {
          padding: 16px 34px;
          border-radius: 60px;
          text-decoration: none;
          font-weight: 600;
          transition: 0.35s;
        }

        .primary {
          background: linear-gradient(135deg,#ffb300,#ff7b00);
          color: white;
          box-shadow: 0 12px 30px rgba(255,145,0,0.28);
        }

        .primary:hover {
          transform: translateY(-5px);
        }

        .secondary {
          border: 2px solid #ffb300;
          color: #ff9800;
        }

        .secondary:hover {
          background: #ffb300;
          color: white;
        }

        .right {
          width: 44%;
          display: flex;
          justify-content: center;
          align-items: center;
          position: relative;
        }

        .mango-wrapper {
          width: 540px;
          height: 540px;
          border-radius: 40px;
          background: linear-gradient(145deg,#ffbe0b,#ff8500);
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 35px 80px rgba(255,145,0,0.3);
        }

        .mango-wrapper::before {
          content: "";
          position: absolute;
          width: 600px;
          height: 600px;
          border-radius: 50%;
          background: rgba(255,255,255,0.12);
          top: -220px;
          right: -180px;
        }

        .mango-wrapper::after {
          content: "";
          position: absolute;
          width: 320px;
          height: 320px;
          border-radius: 50%;
          background: rgba(255,255,255,0.08);
          bottom: -100px;
          left: -100px;
        }

        .main-mango {
          width: 430px;
          position: relative;
          z-index: 2;
          animation: float 4s ease-in-out infinite;
          filter: drop-shadow(0 30px 30px rgba(0,0,0,0.18));
        }

        .section {
          padding: 120px 8%;
        }

        .section-title {
          text-align: center;
          margin-bottom: 70px;
        }

        .section-title h2 {
          font-size: 3.4rem;
          color: #ff9800;
          margin-bottom: 15px;
        }

        .section-title p {
          color: #724a12;
        }

        .order-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 30px;
        }

        .order-card {
          background: white;
          border-radius: 32px;
          overflow: hidden;
          box-shadow: 0 18px 40px rgba(255,145,0,0.12);
          transition: 0.35s;
        }

        .order-card:hover {
          transform: translateY(-10px);
        }

        .card-image {
          height: 260px;
          background: linear-gradient(135deg,#ffd54f,#ff9800);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .card-image img {
          width: 220px;
          transition: 0.35s;
        }

        .order-card:hover img {
          transform: scale(1.08) rotate(-6deg);
        }

        .card-content {
          padding: 30px;
          color: #2e1800;
        }

        .card-content h3 {
          font-size: 1.6rem;
          margin-bottom: 12px;
        }

        .card-content p {
          line-height: 1.8;
          color: #724a12;
          font-weight: 400;
        }

        .price {
          margin-top: 18px;
          font-size: 1.2rem;
          color: #ff7b00;
          font-weight: 700;
        }

        .contact-box {
          background: linear-gradient(145deg,#ffb300,#ff7b00);
          padding: 70px;
          border-radius: 40px;
          color: white;
          display: flex;
          justify-content: space-between;
          gap: 50px;
          align-items: center;
          box-shadow: 0 30px 70px rgba(255,145,0,0.25);
        }

        .contact-left {
          width: 50%;
        }

        .contact-left h2 {
          font-size: 3.2rem;
          margin-bottom: 20px;
        }

        .contact-left p {
          line-height: 2;
          opacity: 0.95;
        }

        .contact-right {
          width: 40%;
        }

        .input {
          width: 100%;
          padding: 18px 22px;
          border: none;
          border-radius: 18px;
          margin-bottom: 18px;
          font-size: 1rem;
          outline: none;
          color: #2e1800;
        }

        .submit-btn {
          width: 100%;
          padding: 18px;
          border: none;
          border-radius: 18px;
          background: #2e1800;
          color: white;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: 0.3s;
        }

        .submit-btn:hover {
          transform: translateY(-4px);
        }

        footer {
          padding: 40px;
          text-align: center;
          color: #724a12;
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-18px);
          }
        }

        @media(max-width:980px) {
          .hero {
            flex-direction: column;
            text-align: center;
            gap: 60px;
          }

          .left, .right {
            width: 100%;
          }

          .left h1 {
            font-size: 3.8rem;
          }

          .hero-buttons {
            justify-content: center;
          }

          .mango-wrapper {
            width: 380px;
            height: 380px;
          }

          .main-mango {
            width: 290px;
          }

          .contact-box {
            flex-direction: column;
          }

          .contact-left, .contact-right {
            width: 100%;
          }

          nav ul {
            gap: 18px;
          }
        }
      `}</style>
    </>
  );
}