import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { supabase } from '@/lib/supabase'

type PageProps = {
  params: Promise<{ id: string }>
}

async function getPostById(id: string) {
  const { data, error } = await supabase
    .from('posts')
    .select(`
      id,
      author_id,
      content,
      image_url,
      created_at,
      profiles!posts_author_id_fkey (
        display_name,
        avatar_url,
        username
      )
    `)
    .eq('id', id)
    .maybeSingle()

  if (error || !data) return null
  const profile = Array.isArray(data.profiles) ? data.profiles[0] : data.profiles
  return { ...data, profile }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const post = await getPostById(id)

  if (!post) {
    return {
      title: 'Post Not Found | Social MVP',
      description: 'This post may have been deleted or is unavailable.',
    }
  }

  const authorName = post.profile?.display_name || 'Unknown User'
  const caption =
    post.content && post.content !== 'default'
      ? post.content
      : `View post by ${authorName} on Social MVP`
  const hasImage = Boolean(post.image_url && post.image_url !== 'default')

  return {
    title: `${authorName} on Social MVP`,
    description: caption,
    openGraph: {
      title: `Post by ${authorName}`,
      description: caption,
      type: 'article',
      ...(hasImage && post.image_url ? { images: [{ url: post.image_url }] } : {}),
    },
    twitter: {
      card: hasImage ? 'summary_large_image' : 'summary',
      title: `Post by ${authorName}`,
      description: caption,
      ...(hasImage && post.image_url ? { images: [post.image_url] } : {}),
    },
  }
}

function PostLoading() {
  return (
    <main style={{
      minHeight: '100vh',
      backgroundColor: 'var(--bg, #020617)',
      color: 'var(--text, #ffffff)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '540px',
        backgroundColor: 'var(--card, #0f172a)',
        border: '1px solid var(--border, #1e293b)',
        borderRadius: '22px',
        padding: '2rem',
        textAlign: 'center',
        color: '#94A3B8',
        fontSize: '0.875rem',
      }}>
        Loading post...
      </div>
    </main>
  )
}

export default function SharedPostPage({ params }: PageProps) {
  return (
    <Suspense fallback={<PostLoading />}>
      <PostContent params={params} />
    </Suspense>
  )
}

async function PostContent({ params }: PageProps) {
  const { id } = await params
  const post = await getPostById(id)

  if (!post) {
    return (
      <main style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg, #020617)',
        color: 'var(--text, #ffffff)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}>
        <div style={{
          maxWidth: '420px',
          width: '100%',
          backgroundColor: 'var(--card, #0f172a)',
          border: '1px solid var(--border, #1e293b)',
          borderRadius: '20px',
          padding: '2rem',
          textAlign: 'center',
        }}>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.5rem' }}>
            Post Not Found
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#94A3B8', margin: '0 0 1.5rem' }}>
            This post may have been deleted or the link is invalid.
          </p>
          <Link
            href="/portfolio/projects/social-mvp/dashboard"
            style={{
              display: 'inline-block',
              backgroundColor: 'var(--accent, #3b82f6)',
              color: '#ffffff',
              padding: '0.75rem 1.25rem',
              borderRadius: '12px',
              fontSize: '0.875rem',
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            Open Social MVP
          </Link>
        </div>
      </main>
    )
  }

  const authorName = post.profile?.display_name || 'Unknown User'
  const username = post.profile?.username
  const hasImage = Boolean(post.image_url && post.image_url !== 'default')
  const hasCaption = Boolean(post.content && post.content !== 'default')

  return (
    <main style={{
      minHeight: '100vh',
      backgroundColor: 'var(--bg, #020617)',
      color: 'var(--text, #ffffff)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      <article style={{
        width: '100%',
        maxWidth: '540px',
        backgroundColor: 'var(--card, #0f172a)',
        border: '1px solid var(--border, #1e293b)',
        borderRadius: '22px',
        overflow: 'hidden',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
      }}>
        {/* Author Header */}
        <header style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid var(--border, #1e293b)',
        }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '14px',
            overflow: 'hidden',
            backgroundColor: 'rgba(59, 130, 246, 0.12)',
            border: '1px solid var(--border, #1e293b)',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            color: 'var(--accent, #3b82f6)',
          }}>
            {post.profile?.avatar_url ? (
              <img
                src={post.profile.avatar_url}
                alt={authorName}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              authorName[0]?.toUpperCase() || 'U'
            )}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h1 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>
              {authorName}
            </h1>
            <p style={{ fontSize: '12px', color: '#94A3B8', margin: '2px 0 0' }}>
              {username ? `@${username} • ` : ''}
              {new Date(post.created_at).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </p>
          </div>
        </header>

        {/* Post Media */}
        {hasImage && post.image_url && (
          <div style={{ backgroundColor: '#000000' }}>
            <img
              src={post.image_url}
              alt={`Post by ${authorName}`}
              style={{
                width: '100%',
                maxHeight: '520px',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </div>
        )}

        {/* Caption */}
        {hasCaption && (
          <div style={{ padding: '1.25rem 1.5rem' }}>
            <p style={{
              fontSize: '15px',
              lineHeight: 1.6,
              margin: 0,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}>
              {post.content}
            </p>
          </div>
        )}

        {/* Footer */}
        <footer style={{
          padding: '1rem 1.5rem',
          borderTop: '1px solid var(--border, #1e293b)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}>
          <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
            Shared from Social MVP
          </span>
          <Link
            href="/portfolio/projects/social-mvp/dashboard"
            style={{
              backgroundColor: 'var(--accent, #3b82f6)',
              color: '#ffffff',
              padding: '0.6rem 1rem',
              borderRadius: '10px',
              fontSize: '12px',
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            Open App
          </Link>
        </footer>
      </article>
    </main>
  )
}
