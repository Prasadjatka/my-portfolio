import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const genreParam = searchParams.get('genre');

  const newsData = [
    {
      id: 'sports-1',
      genre: 'sports',
      genreLabel: 'Sports',
      headline: 'India Clinches Thrilling Final in Last-Over Classic as Pace Attack Delivers',
      subheadline: 'Defending 14 runs in the final over, the bowling unit produces three consecutive yorkers to seal the championship trophy.',
      author: 'Vikram Sengupta',
      date: 'Friday, Nov 27, 2026',
      readTime: '3 min read',
    },
    {
      id: 'biz-1',
      genre: 'business',
      genreLabel: 'Business & Economy',
      headline: 'Markets Hit All-Time Highs as Semiconductor & Tech Inflows Cross $10B',
      subheadline: 'Sensex and Nifty climb for the seventh consecutive session fueled by foreign institutional investments in clean tech and silicon foundries.',
      author: 'Anita Deshmukh',
      date: 'Friday, Nov 27, 2026',
      readTime: '4 min read',
    },
    {
      id: 'india-1',
      genre: 'india',
      genreLabel: 'India',
      headline: 'High-Speed Corridors & AI Infrastructure: India Launches Massive Tech-Transit Overhaul',
      subheadline: 'Cabinet approves ₹1.2 trillion multi-modal connectivity plan integrating indigenous AI networks with high-speed bullet train grids.',
      author: 'Prasad Jatkar',
      date: 'Friday, Nov 27, 2026',
      readTime: '4 min read',
    },
    {
      id: 'intl-1',
      genre: 'international',
      genreLabel: 'Internationals',
      headline: 'Historic Global Ocean Accord Signed by 140 Nations to Protect High Seas',
      subheadline: 'Treaty establishes enforceable legal frameworks to safeguard marine biodiversity and curb deep-sea exploitation.',
      author: 'Marcus Vance',
      date: 'Friday, Nov 27, 2026',
      readTime: '4 min read',
    },
    {
      id: 'media-1',
      genre: 'movies_tv',
      genreLabel: 'Movies & TV',
      headline: 'Sci-Fi Epic Shatters Worldwide Box Office Records in Opening Weekend',
      subheadline: 'Director’s visual triumph draws $340M global haul as audiences flood IMAX auditoriums for groundbreaking practical effects.',
      author: 'Kavita Nair',
      date: 'Friday, Nov 27, 2026',
      readTime: '3 min read',
    }
  ];

  if (genreParam) {
    const filtered = newsData.filter(item => item.genre.toLowerCase() === genreParam.toLowerCase());
    return NextResponse.json({ success: true, count: filtered.length, genre: genreParam, articles: filtered });
  }

  const todayFormatted = new Date().toISOString().split('T')[0];

  return NextResponse.json({
    success: true,
    edition: 'PrasadToday Broadsheet Gazette',
    date: todayFormatted,
    genres: ['sports', 'business', 'india', 'international', 'movies_tv'],
    articles: newsData,
  });
}
