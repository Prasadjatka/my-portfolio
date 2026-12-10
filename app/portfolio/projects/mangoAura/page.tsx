'use client';

import { useEffect, useState, MouseEvent } from 'react';
import Link from 'next/link';

// Define the type for the coordinates
interface GlowPosition {
  x: number;
  y: number;
}

interface MangoProduct {
  id: string;
  name: string;
  origin: string;
  weight: string;
  flavorNote: string;
  price: number;
  image: string;
  description: string;
}

const MANGO_PRODUCTS: MangoProduct[] = [
  {
    id: 'alphonso',
    name: 'Alphonso Mango',
    origin: 'Ratnagiri GI-Tagged',
    weight: '3 kg Box (~12 pcs)',
    flavorNote: 'Saffron-sweet, fiberless',
    price: 799,
    image:
      'https://th.bing.com/th/id/R.6d1d315a35b6767ce31068452bef9508?rik=flwnTKSqTLb5KA&riu=http%3a%2f%2fwww.pngall.com%2fwp-content%2fuploads%2f2016%2f04%2fMango-PNG-File.png&ehk=yYnSKpdWr4VoCI7W7HPMpR0ZyxTQjMpphaHwrWpvAFo%3d&risl=&pid=ImgRaw&r=0',
    description:
      'Rich aroma, creamy texture, and naturally sweet flavor loved across India.',
  },
  {
    id: 'kesar',
    name: 'Kesar Mango',
    origin: 'Gir Foothills, Gujarat',
    weight: '3 kg Box (~14 pcs)',
    flavorNote: 'Honeyed, vibrant pulp',
    price: 699,
    image:
      'https://png.pngtree.com/png-vector/20240528/ourmid/pngtree-mango-splash-png-image_12517966.png',
    description:
      'Bright saffron-colored mangoes with juicy pulp and premium sweetness.',
  },
  {
    id: 'dasheri',
    name: 'Dasheri Mango',
    origin: 'Malihabad Orchards',
    weight: '3 kg Box (~15 pcs)',
    flavorNote: 'Floral, silky & aromatic',
    price: 599,
    image: 'https://www.pngplay.com/wp-content/uploads/6/Organic-Mango-PNG.png',
    description:
      'Soft textured mangoes with refreshing flavor and smooth sweetness.',
  },
];

export default function MangoAura() {
  const [glowPos, setGlowPos] = useState<GlowPosition>({ x: -1000, y: -1000 });
  const [cart, setCart] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderAck, setOrderAck] = useState<{
    orderId: string;
    total: number;
    itemsCount: number;
    customerName: string;
  } | null>(null);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactAck, setContactAck] = useState(false);

  const addToCart = (id: string) => {
    setOrderAck(null);
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[id] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const cartItems = MANGO_PRODUCTS.filter((p) => (cart[p.id] || 0) > 0);
  const cartTotal = cartItems.reduce((sum, p) => sum + p.price * (cart[p.id] || 0), 0);
  const totalBoxes = cartItems.reduce((sum, p) => sum + (cart[p.id] || 0), 0);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalBoxes === 0) return;
    const orderId = `MA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderAck({
      orderId,
      total: cartTotal,
      itemsCount: totalBoxes,
      customerName: customerName.trim() || 'Valued Customer',
    });
    setCart({});
    setCustomerName('');
    setCustomerPhone('');
    setDeliveryAddress('');
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim()) return;
    setContactAck(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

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
          {MANGO_PRODUCTS.map((product) => (
            <div className="order-card" key={product.id}>
              <div className="card-image">
                <img src={product.image} alt={product.name} />
              </div>
              <div className="card-content">
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#d97706', marginBottom: '4px' }}>
                  {product.origin} • {product.weight}
                </div>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <p style={{ fontSize: '0.82rem', color: '#92400e', marginTop: '6px' }}>
                  <strong>Flavor:</strong> {product.flavorNote} • 100% Carbide-Free
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '14px' }}>
                  <div className="price" style={{ marginTop: 0 }}>₹{product.price} / Box</div>
                  <button
                    type="button"
                    onClick={() => addToCart(product.id)}
                    className="btn primary"
                    style={{ padding: '9px 18px', fontSize: '0.88rem', border: 'none', cursor: 'pointer' }}
                  >
                    {cart[product.id] ? `Add More (${cart[product.id]})` : 'Add to Box'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Order Summary & Dynamic Acknowledgement */}
        {(totalBoxes > 0 || orderAck) && (
          <div
            style={{
              marginTop: '36px',
              background: 'rgba(255, 255, 255, 0.9)',
              borderRadius: '22px',
              padding: '28px',
              boxShadow: '0 14px 36px rgba(245, 158, 11, 0.16)',
              border: '1px solid rgba(245, 158, 11, 0.28)',
            }}
          >
            {orderAck ? (
              <div style={{ textAlign: 'center', padding: '12px 0' }}>
                <div style={{ fontSize: '2.2rem', marginBottom: '8px' }}>🥭✅</div>
                <h3 style={{ fontSize: '1.5rem', color: '#92400e', marginBottom: '6px' }}>
                  Order Confirmed, {orderAck.customerName}!
                </h3>
                <p style={{ color: '#475569', marginBottom: '12px' }}>
                  Order ID: <strong>{orderAck.orderId}</strong> • {orderAck.itemsCount} Box(es) • Total:{' '}
                  <strong>₹{orderAck.total}</strong>
                </p>
                <p style={{ fontSize: '0.9rem', color: '#059669', fontWeight: 500, marginBottom: '16px' }}>
                  Your farm-fresh mangoes will be harvested &amp; dispatched within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setOrderAck(null)}
                  className="btn secondary"
                  style={{ cursor: 'pointer' }}
                >
                  Place Another Order
                </button>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder}>
                <h3 style={{ fontSize: '1.3rem', color: '#78350f', marginBottom: '14px' }}>
                  Your Mango Box ({totalBoxes} {totalBoxes === 1 ? 'Box' : 'Boxes'}) — ₹{cartTotal}
                </h3>
                <div style={{ display: 'grid', gap: '10px', marginBottom: '18px' }}>
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: '#fffbeb',
                        padding: '10px 14px',
                        borderRadius: '12px',
                      }}
                    >
                      <div>
                        <strong>{item.name}</strong>{' '}
                        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>({item.weight})</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          style={{ width: '28px', height: '28px', borderRadius: '8px', border: '1px solid #d97706', background: '#fff', cursor: 'pointer' }}
                        >
                          -
                        </button>
                        <strong>{cart[item.id]}</strong>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          style={{ width: '28px', height: '28px', borderRadius: '8px', border: '1px solid #d97706', background: '#fff', cursor: 'pointer' }}
                        >
                          +
                        </button>
                        <span style={{ minWidth: '70px', textAlign: 'right', fontWeight: 600 }}>
                          ₹{item.price * cart[item.id]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                  <input
                    className="input"
                    type="text"
                    required
                    placeholder="Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                  <input
                    className="input"
                    type="tel"
                    required
                    placeholder="Phone Number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                  <input
                    className="input"
                    type="text"
                    required
                    placeholder="Delivery City & Address"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                  />
                </div>
                <button type="submit" className="submit-btn">
                  Confirm &amp; Place Order (₹{cartTotal})
                </button>
              </form>
            )}
          </div>
        )}
      </section>

      {/* CONTACT SECTION */}
      <section className="section" id="contact">
        <div className="contact-box">
          <div className="contact-left">
            <h2>Get In Touch</h2>
            <p>
              Want bulk orders, corporate gifting, or daily deliveries?
              Reach out to us and enjoy farm-fresh mangoes delivered with care.
            </p>
            <div style={{ marginTop: '20px', fontSize: '0.92rem', lineHeight: 1.8, color: '#475569' }}>
              <div><strong>Orchard HQ:</strong> Ratnagiri &amp; Pune Distribution Hub, MH</div>
              <div><strong>Phone:</strong> +91 98765 43210</div>
              <div><strong>Email:</strong> orders@mangoaura.in</div>
              <div><strong>Delivery Hours:</strong> Daily, 7:00 AM – 9:00 PM</div>
            </div>
          </div>

          <div className="contact-right">
            {contactAck ? (
              <div style={{ background: '#ecfdf5', border: '1px solid #6ee7b7', borderRadius: '14px', padding: '20px', textAlign: 'center' }}>
                <h3 style={{ color: '#065f46', marginBottom: '6px' }}>Message Received! 🥭</h3>
                <p style={{ color: '#047857', fontSize: '0.92rem', marginBottom: '12px' }}>
                  Thank you for reaching out to MangoAura. Our farm team will reply within 2 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setContactAck(false)}
                  className="btn secondary"
                  style={{ cursor: 'pointer' }}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <input
                  className="input"
                  type="text"
                  required
                  placeholder="Your Name"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                />
                <input
                  className="input"
                  type="email"
                  required
                  placeholder="Email Address"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
                <textarea
                  className="input"
                  rows={4}
                  required
                  placeholder="Message (e.g. bulk box inquiry, corporate gifting)"
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                ></textarea>
                <button type="submit" className="submit-btn">Send Message</button>
              </form>
            )}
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

        button, .btn, a {
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
        }

        button:active, .btn:active {
          transform: scale(0.96);
        }

        @media(max-width:640px) {
          nav {
            padding: 14px 18px;
            flex-direction: column;
            gap: 10px;
          }
          nav ul {
            gap: 12px;
            flex-wrap: wrap;
            justify-content: center;
            font-size: 0.85rem;
          }
          .hero {
            padding: 120px 18px 50px;
            gap: 36px;
          }
          .left h1 {
            font-size: 2.5rem;
          }
          .mango-wrapper {
            width: min(290px, 82vw);
            height: min(290px, 82vw);
          }
          .main-mango {
            width: 210px;
          }
          .hero-buttons {
            flex-direction: column;
            align-items: stretch;
          }
          .products-grid, .checkout-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  );
}