'use client'

import { useSearchParams } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase'; // adjust path

const UserProfile = () => {
  const searchParams = useSearchParams();
  const username = searchParams.get('username');

  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      if (!username) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('avatar_url, display_name, username')
        .eq('username', username)
        .single();

      if (error) {
        console.error(error);
        return;
      }

      setUser(data);
    };

    fetchUser();
  }, [username]);

  if (!user) return <div>Loading...</div>;
  return (
    <div style={{ 
      position: 'relative', 
      minHeight: '100vh', 
      backgroundColor: 'var(--bg)', 
      backgroundImage: `url(${user.avatar_url || '/default-avatar.png'})`, 
      backgroundSize: 'contain', // Ensure the full image is visible
      backgroundPosition: 'center',
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'flex-start', // Align the cards to the bottom half
      flexDirection: 'column' 
    }}>
      {/* Overlaying Glassmorphic Card Container */}
      <div style={{
        zIndex: 2,
        width: '100%',
        padding: '4rem 2rem 2rem', // Increased top padding to leave more space at the top
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        {/* Glassmorphic Card Row (2 cards per row) */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between', 
          gap: '2rem',
          width: '100%',
          maxWidth: '800px', // Reduced width for smaller cards
          marginBottom: '2rem', // Space between rows
        }}>
          {/* Card 1 - Display Name */}
          <div style={{
            flex: 1,
            padding: '1.5rem',
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(8px)',
            color: 'white',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.2)',
            minHeight: '150px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <span style={{ 
              fontSize: '12px', 
              fontWeight: '600', 
              position: 'absolute', 
              top: '10px', 
              left: '10px', 
              color: '#94A3B8'
            }}>Name</span>
            <p style={{ fontSize: '18px', fontWeight: '700', textAlign: 'center' }}>{user.display_name || 'No Display Name'}</p>
          </div>

          {/* Card 3 - Username */}
          <div style={{
            flex: 1,
            padding: '1.5rem',
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(8px)',
            color: 'white',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.2)',
            minHeight: '150px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <span style={{ 
              fontSize: '12px', 
              fontWeight: '600', 
              position: 'absolute', 
              top: '10px', 
              left: '10px', 
              color: '#94A3B8'
            }}>Username</span>
            <p style={{ fontSize: '18px', fontWeight: '700', textAlign: 'center' }}>{user.username || 'No username available'}</p>
          </div>
        </div>
		</div>
    </div>
  );
};

export default UserProfile;