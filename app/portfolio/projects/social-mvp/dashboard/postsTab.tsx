'use client'
import React, { useState, useEffect, useRef } from 'react'
import { Heart, MessageCircle, Share2, Image as ImageIcon, Plus, X, Send, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import imageCompression from 'browser-image-compression'

type PostsTabProps = {
  isMobile: boolean
  user: any
  onStartDirectChat?: (author: {
    id: string
    display_name?: string
    username?: string
    avatar_url?: string
  }) => void
}

type Post = {
  id: string
  author_id: string
  content: string
  image_url: string | null
  created_at: string
  profiles: {
    display_name: string
    avatar_url: string
    username: string
  }
  likes_count: number
  liked_by_me: boolean
  comments: Comment[]
  comments_count: number
}

type Comment = {
  id: string
  user_id: string
  content: string
  created_at: string
  profiles: {
    display_name: string
    avatar_url: string
  }
}

export default function PostsTab({ isMobile, user, onStartDirectChat }: PostsTabProps) {
  const [selectedTab, setSelectedTab] = useState<'Latest' | 'Trending' | 'Creators'>('Latest')
  const [posts, setPosts] = useState<Post[]>([])
  const [creators, setCreators] = useState<any[]>([])
  const [selectedCreator, setSelectedCreator] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newPostContent, setNewPostContent] = useState('')
  const [newPostImage, setNewPostImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [createStatus, setCreateStatus] = useState('')
  const [expandedComments, setExpandedComments] = useState<string | null>(null)
  const [commentText, setCommentText] = useState('')
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // ─── Time Ago Helper ──────────────────────────────────────────
  const timeAgo = (dateStr: string) => {
    const now = new Date()
    const date = new Date(dateStr)
    const diffMs = now.getTime() - date.getTime()
    const diffMinutes = diffMs / (1000 * 60)
    const diffHours = diffMinutes / 60

    if (diffMinutes <= 5) return 'Just now'
    if (diffMinutes <= 90) return `${Math.floor(diffMinutes)} min ago`
    if (diffHours <= 5) {
      const hours = Math.floor(diffHours)
      return `${hours} hour${hours !== 1 ? 's' : ''} ago`
    }

    const isToday = now.toDateString() === date.toDateString()
    const yesterday = new Date()
    yesterday.setDate(now.getDate() - 1)
    const isYesterday = yesterday.toDateString() === date.toDateString()

    const timeFormatter = new Intl.DateTimeFormat('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })

    if (isToday) return `Today ${timeFormatter.format(date)}`
    if (isYesterday) return `Yesterday ${timeFormatter.format(date)}`

    const dateFormatter = new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
    })
    return `${dateFormatter.format(date)}, ${timeFormatter.format(date)}`
  }

  // ─── Data Fetching ────────────────────────────────────────────
  useEffect(() => {
    setSelectedCreator(null)
  }, [selectedTab])

  useEffect(() => {
    if (!user) return
    if (selectedTab === 'Creators' && !selectedCreator) {
      fetchCreators()
    } else {
      fetchPosts()
    }
  }, [selectedTab, selectedCreator, user])

  const enrichPosts = async (postsData: any[]) => {
    return await Promise.all(
      postsData.map(async (post) => {
        const { count: likesCount } = await supabase
          .from('post_likes')
          .select('*', { count: 'exact', head: true })
          .eq('post_id', post.id)

        const { count: commentsCount } = await supabase
          .from('post_comments')
          .select('*', { count: 'exact', head: true })
          .eq('post_id', post.id)

        const { data: myLike } = await supabase
          .from('post_likes')
          .select('id')
          .eq('post_id', post.id)
          .eq('user_id', user.id)
          .maybeSingle()

        const { data: commentsData } = await supabase
          .from('post_comments')
          .select(`
            id, user_id, content, created_at,
            profiles!post_comments_user_id_fkey ( display_name, avatar_url )
          `)
          .eq('post_id', post.id)
          .order('created_at', { ascending: true })

        return {
          ...post,
          likes_count: likesCount || 0,
          comments_count: commentsCount || 0,
          liked_by_me: !!myLike,
          comments: commentsData || [],
        }
      })
    )
  }

	const getTrendingScore = (post: Post) => {
  const likes = post.likes_count || 0
  const comments = post.comments_count || 0

  const createdAt = new Date(post.created_at)
  const now = new Date()

  const hoursSincePosted =
    (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60)

  // prevent division by 0
  const safeHours = Math.max(hoursSincePosted, 1)

  return (likes * 2 + comments) / Math.pow(safeHours + 2, 0.8)
	}
  const sortTrending = (posts: Post[]) => {
	return [...posts].sort(
		(a, b) => getTrendingScore(b) - getTrendingScore(a)
		)
	}

  const fetchPosts = async () => {
    setLoading(true)
    let query = supabase
      .from('posts')
      .select(`
        id, author_id, content, image_url, created_at,
        profiles!posts_author_id_fkey ( display_name, avatar_url, username )
      `)
      .order('created_at', { ascending: false })

    if (selectedCreator) {
      query = query.eq('author_id', selectedCreator)
    }

    const { data } = await query
    if (!data) {
      setPosts([])
      setLoading(false)
      return
    }

    let enriched = await enrichPosts(data)
    if (selectedTab === 'Trending') {
      enriched = sortTrending(enriched)
    }

    setPosts(enriched)
    setLoading(false)
  }

  const fetchCreators = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('posts')
      .select(`
        id, author_id, content, image_url, created_at,
        profiles!inner ( id, display_name, avatar_url, username )
      `)
      .order('created_at', { ascending: false })

    if (!data) {
      setCreators([])
      setLoading(false)
      return
    }

    const map: any = {}
    data.forEach((p) => {
      if (!map[p.author_id]) {
        map[p.author_id] = { author_id: p.author_id, profile: p.profiles, count: 0 }
      }
      map[p.author_id].count++
    })

    setCreators(Object.values(map).sort((a: any, b: any) => b.count - a.count))
    setLoading(false)
  }

  // ─── Image Compression ────────────────────────────────────────
  const MAX_FILE_SIZE = 60 * 1024 // 60KB
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!ALLOWED_TYPES.includes(file.type)) {
      alert('Only JPG, PNG or WEBP images are allowed.')
      e.target.value = ''
      return
    }

    let finalFile = file

    if (file.size > MAX_FILE_SIZE) {
      try {
        const options = {
          maxSizeMB: MAX_FILE_SIZE / 1024 / 1024,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
          fileType: 'image/webp' as const,
        }
        finalFile = await imageCompression(file, options)

        if (finalFile.size > MAX_FILE_SIZE) {
          alert('Image is too large even after compression. Please select a smaller image.')
          e.target.value = ''
          return
        }
      } catch (error) {
        alert('Failed to compress/convert image.')
        e.target.value = ''
        return
      }
    } else {
      try {
        finalFile = await imageCompression(file, {
          maxSizeMB: MAX_FILE_SIZE / 1024 / 1024,
          useWebWorker: true,
          fileType: 'image/webp' as const,
        })
      } catch (error) {
        console.error('Error converting to WebP:', error)
      }
    }

    setNewPostImage(finalFile)
    const reader = new FileReader()
    reader.onloadend = () => setImagePreview(reader.result as string)
    reader.readAsDataURL(finalFile)
  }

  // ─── Create Post ──────────────────────────────────────────────
  const handleCreatePost = async () => {
    if (!newPostContent.trim() && !newPostImage) return
    setCreating(true)
    setCreateStatus('')

    let imageUrl: string | null = null

    if (newPostImage) {
      const fileName = `${user.id}/${Date.now()}.webp`

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('post-images')
        .upload(fileName, newPostImage, {
          cacheControl: '3600',
          upsert: false,
          contentType: 'image/webp',
        })

      if (uploadError) {
        console.error('[PostCreate] Image upload FAILED:', uploadError)
        setCreateStatus(`Upload failed: ${uploadError.message}`)
        setCreating(false)
        return
      }

      const { data: urlData } = supabase.storage
        .from('post-images')
        .getPublicUrl(fileName)
      imageUrl = urlData.publicUrl
    }

    const { error } = await supabase
      .from('posts')
      .insert({
        author_id: user.id,
        content: newPostContent || 'default',
        image_url: imageUrl || 'default',
      })
      .select()

    if (error) {
      console.error('[PostCreate] DB insert FAILED:', error)
      setCreateStatus(`Post failed: ${error.message}`)
      setCreating(false)
      return
    }

    setNewPostContent('')
    setNewPostImage(null)
    setImagePreview(null)
    setShowCreateModal(false)
    setCreating(false)
    fetchPosts()
  }

  // ─── Like / Unlike ────────────────────────────────────────────
  const handleLike = async (postId: string, liked: boolean) => {
    // Optimistic update first
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, liked_by_me: !liked, likes_count: liked ? p.likes_count - 1 : p.likes_count + 1 }
          : p
      )
    )

    if (liked) {
      await supabase.from('post_likes').delete().eq('post_id', postId).eq('user_id', user.id)
    } else {
      await supabase.from('post_likes').insert({ post_id: postId, user_id: user.id })
    }
  }

  // ─── Add Comment ──────────────────────────────────────────────
  const handleAddComment = async (postId: string) => {
    if (!commentText.trim()) return

    const { data, error } = await supabase
      .from('post_comments')
      .insert({ post_id: postId, user_id: user.id, content: commentText })
      .select(`
        id, user_id, content, created_at,
        profiles!post_comments_user_id_fkey ( display_name, avatar_url )
      `)
      .single()

    if (error) {
      console.error('Error adding comment:', error)
      return
    }

    if (data) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, comments: [...p.comments, data as any], comments_count: p.comments_count + 1 }
            : p
        )
      )
      setCommentText('')
    }
  }

  // ─── Share ────────────────────────────────────────────────────
  const handleShare = async (post: Post) => {
    const authorName = post.profiles?.display_name || 'Unknown'
    const caption = post.content && post.content !== 'default' ? post.content : ''
    const postUrl = `${window.location.origin}/portfolio/projects/social-mvp/post/${post.id}`
    const shareTitle = `Post by ${authorName}`
    const shareText = caption
      ? `${authorName}: "${caption}"`
      : `Check out this post by ${authorName}`

    if (navigator.share) {
      try {
        if (post.image_url && post.image_url !== 'default' && navigator.canShare) {
          try {
            const response = await fetch(post.image_url)
            if (response.ok) {
              const blob = await response.blob()
              const ext = blob.type.split('/')[1]?.split(';')[0] || 'jpg'
              const imageFile = new File([blob], `post-${post.id}.${ext}`, {
                type: blob.type || 'image/jpeg',
              })
              if (navigator.canShare({ files: [imageFile] })) {
                await navigator.share({
                  title: shareTitle,
                  text: `${shareText}\n${postUrl}`,
                  files: [imageFile],
                })
                return
              }
            }
          } catch {
            // Fall back to URL + text share if image fetch or file share fails
          }
        }

        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: postUrl,
        })
        return
      } catch (err: any) {
        if (err?.name === 'AbortError') return
      }
    }

    const clipboardText = `${shareText}\n${postUrl}`
    await navigator.clipboard.writeText(clipboardText)
    setCopiedPostId(post.id)
    setTimeout(() => {
      setCopiedPostId((prev) => (prev === post.id ? null : prev))
    }, 2000)
  }

  // ─── Delete Post ──────────────────────────────────────────────
  const handleDeletePost = async (postId: string) => {
    if (!confirm('Delete this post?')) return
    try {
      const targetPost = posts.find((p) => p.id === postId)

      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId)
        .eq('author_id', user.id)

      if (error) {
        throw new Error(error.message)
      }

      if (targetPost?.image_url && targetPost.image_url !== 'default') {
        const marker = '/post-images/'
        const idx = targetPost.image_url.indexOf(marker)
        if (idx !== -1) {
          const storagePath = decodeURIComponent(targetPost.image_url.slice(idx + marker.length).split('?')[0])
          await supabase.storage.from('post-images').remove([storagePath])
        }
      }

      alert('Post deleted successfully')
      setPosts((prev) => prev.filter((post) => post.id !== postId))
    } catch (error: any) {
      alert(`Error deleting post: ${error.message}`)
    }
  }

  // ─── Render Post Card ─────────────────────────────────────────
  const renderPostCard = (post: Post) => (
    <div className="post-card" key={post.id}>

      {/* ── HEADER ── */}
      <div className="card-header">
        <div
          onClick={() => {
            if (post.author_id !== user?.id && onStartDirectChat) {
              onStartDirectChat({
                id: post.author_id,
                display_name: post.profiles?.display_name,
                username: post.profiles?.username,
                avatar_url: post.profiles?.avatar_url,
              })
            }
          }}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && post.author_id !== user?.id && onStartDirectChat) {
              e.preventDefault()
              onStartDirectChat({
                id: post.author_id,
                display_name: post.profiles?.display_name,
                username: post.profiles?.username,
                avatar_url: post.profiles?.avatar_url,
              })
            }
          }}
          role={post.author_id !== user?.id && onStartDirectChat ? 'button' : undefined}
          tabIndex={post.author_id !== user?.id && onStartDirectChat ? 0 : undefined}
          title={post.author_id !== user?.id ? `Chat with ${post.profiles?.display_name || 'author'}` : undefined}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flex: 1,
            minWidth: 0,
            cursor: post.author_id !== user?.id && onStartDirectChat ? 'pointer' : 'default',
            borderRadius: '12px',
            padding: '2px 4px',
            margin: '-2px -4px',
            transition: 'opacity 0.15s ease'
          }}
        >
          <div className="avatar-wrapper author">
            <img
              src={post.profiles?.avatar_url || '/default-avatar.png'}
              alt={post.profiles?.display_name || 'User'}
              onError={(e) => {
                e.currentTarget.onerror = null
                e.currentTarget.src = 'https://cdn.vectorstock.com/i/thumbs/27/89/client-flat-icon-vector-15222789.jpg'
              }}
            />
          </div>
          <div className="header-info">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <h4 className="author-name">{post.profiles?.display_name || 'Unknown User'}</h4>
              {post.author_id !== user?.id && onStartDirectChat && (
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                  fontSize: '10px',
                  fontWeight: '700',
                  color: '#3B82F6',
                  backgroundColor: 'rgba(59, 130, 246, 0.12)',
                  padding: '2px 7px',
                  borderRadius: '999px'
                }}>
                  <MessageCircle size={10} />
                  Chat
                </span>
              )}
            </div>
            <span className="post-date">{timeAgo(post.created_at)}</span>
          </div>
        </div>
        {post.author_id === user.id && (
          <button
            className="action-icon-btn delete"
            onClick={() => handleDeletePost(post.id)}
            title="Delete post"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {/* ── BODY ── */}
      <div className="card-body">
        {post.image_url && post.image_url !== 'default' && (
          <div className="post-media">
            <img
              src={post.image_url}
              alt="Post media"
              onError={(e) => { e.currentTarget.parentElement!.style.display = 'none' }}
            />
          </div>
        )}
        <div className="post-content">
          {post.content && post.content !== 'default' && (
            <p className="caption">{post.content}</p>
          )}
          {!post.content && !post.image_url && (
            <p className="caption empty">Empty post</p>
          )}
        </div>
      </div>

      {/* ── FOOTER ── */}
      <div className="card-footer">
        <button
          className={`post-action-btn ${post.liked_by_me ? 'liked' : ''}`}
          onClick={() => handleLike(post.id, post.liked_by_me)}
        >
          <Heart
            size={20}
            fill={post.liked_by_me ? 'var(--accent)' : 'none'}
            strokeWidth={post.liked_by_me ? 0 : 2}
          />
          <span className="count">{post.likes_count}</span>
        </button>

        <button
          className={`post-action-btn ${expandedComments === post.id ? 'active' : ''}`}
          onClick={() => {
            setExpandedComments(expandedComments === post.id ? null : post.id)
            setCommentText('')
          }}
        >
          <MessageCircle size={20} />
          <span className="count">{post.comments_count}</span>
        </button>

        <button className="post-action-btn share" onClick={() => handleShare(post)} title="Share post">
          <Share2 size={20} />
          {copiedPostId === post.id && (
            <span className="count" style={{ color: '#3B82F6', fontSize: '11px' }}>Copied!</span>
          )}
        </button>
      </div>

      {/* ── COMMENTS ── */}
      {expandedComments === post.id && (
        <div className="comments-section">
          {post.comments && post.comments.length > 0 ? (
            <div className="comments-feed custom-scrollbar">
              {post.comments.map((comment: any) => (
                <div className="comment-item" key={comment.id}>
                  <div className="avatar-wrapper comment">
                    <img
                      src={comment.profiles?.avatar_url || '/default-avatar.png'}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = 'https://cdn.vectorstock.com/i/thumbs/27/89/client-flat-icon-vector-15222789.jpg'
                      }}
                    />
                  </div>
                  <div className="comment-bubble">
                    <div className="comment-meta">
                      <span className="commenter-name">{comment.profiles?.display_name || 'User'}</span>
                      <span className="comment-time">{timeAgo(comment.created_at)}</span>
                    </div>
                    <p className="comment-text">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-comments">Be the first to comment!</div>
          )}

          <div className="comment-composer">
            <input
              type="text"
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAddComment(post.id) }}
            />
            <button
              onClick={() => handleAddComment(post.id)}
              disabled={!commentText.trim()}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  )

  // ─── Render Posts List ─────────────────────────────────────────
  const renderPosts = () => {
    if (loading) {
      return (
        <div className="status-message">
          <div className="spinner"></div>
          <span>Loading feed...</span>
        </div>
      )
    }
    if (!posts || posts.length === 0) {
      return <div className="status-message">No posts found. Start sharing!</div>
    }
    return (
      <div className="posts-stack">
        {posts.map((post) => renderPostCard(post))}
      </div>
    )
  }

  // ─── Render Creators ──────────────────────────────────────────
  const renderCreators = () => {
    if (loading) return <div className="status-message">Finding creators...</div>

    if (selectedCreator) {
      return (
        <div className="creator-view">
          <button className="back-link" onClick={() => setSelectedCreator(null)}>
            <X size={16} /> Close Profile
          </button>
          {renderPosts()}
        </div>
      )
    }

    return (
      <div className="creators-grid">
        {creators.map((c) => (
          <div
            key={c.author_id}
            className="creator-summary-card"
            onClick={() => setSelectedCreator(c.author_id)}
          >
            <div className="avatar-wrapper creator">
              <img
                src={c.profile?.avatar_url || '/default-avatar.png'}
                alt={c.profile?.display_name}
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = 'https://cdn.vectorstock.com/i/thumbs/27/89/client-flat-icon-vector-15222789.jpg'
                }}
              />
            </div>
            <div className="creator-detail">
              <span className="name">{c.profile?.display_name || 'Unknown'}</span>
              <span className="meta">{c.count} post{c.count !== 1 ? 's' : ''}</span>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // ─── Main Render ──────────────────────────────────────────────
  return (
    <div className="posts-tab-root custom-scrollbar">
      {/* Navigation */}
      <nav className="filter-nav">
        <div className="tab-pill-group">
          {['Latest', 'Trending', 'Creators'].map((tab) => (
            <button
              key={tab}
              className={`pill-btn ${selectedTab === tab ? 'active' : ''}`}
              onClick={() => setSelectedTab(tab as any)}
            >
              {tab}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Container */}
      <main className="posts-container">
        {selectedTab === 'Creators' ? renderCreators() : renderPosts()}
      </main>

      {/* Floating Action */}
      <button className="fab-trigger" onClick={() => setShowCreateModal(true)}>
        <Plus size={24} />
      </button>

      {/* Compose Modal */}
      {showCreateModal && (
        <div className="modal-root">
          <div className="modal-backdrop" onClick={() => setShowCreateModal(false)} />
          <div className="modal-container">
            <div className="modal-top">
              <h3>New Post</h3>
              <button className="icon-btn" onClick={() => setShowCreateModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-content">
              {/* Image Upload / Preview Area */}
              <div className="image-upload-section">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleImageSelect}
                />
                
                {imagePreview ? (
                  <div className="compose-preview">
                    <img src={imagePreview} alt="Preview" />
                    <button
                      className="remove-preview"
                      onClick={() => { setNewPostImage(null); setImagePreview(null) }}
                      title="Remove image"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <button 
                    className="empty-image-placeholder"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="placeholder-content">
                      <ImageIcon size={32} />
                      <span>Add Image</span>
                    </div>
                  </button>
                )}
              </div>

              {/* Caption Area */}
              <div className="caption-section">
                <textarea
                  autoFocus
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Write a caption..."
                />
              </div>

              {/* Action Area */}
              <div className="modal-actions">
                <button
                  className="post-submit-btn full-width"
                  onClick={handleCreatePost}
                  disabled={creating || (!newPostContent.trim() && !newPostImage)}
                >
                  {creating ? 'Posting...' : 'Share Post'}
                </button>
              </div>
            </div>

            {createStatus && (
              <p className="error-message">{createStatus}</p>
            )}
          </div>
        </div>
      )}

      {/* ─── STYLES ─────────────────────────────────────────────── */}
      <style jsx global>{`
        .posts-tab-root {
          height: 100%;
          width: 100%;
          overflow-y: auto;
          background: var(--bg);
          position: relative;
          padding-bottom: 120px;
        }

        /* Nav & Filters */
        .posts-tab-root .filter-nav {
          position: sticky;
          top: 0;
          z-index: 10;
          background: rgba(var(--bg-rgb, 2, 6, 23), 0.85);
          backdrop-filter: blur(12px);
          padding: 12px 16px;
          border-bottom: 1px solid var(--border);
          display: flex;
          justify-content: center;
        }

        .posts-tab-root .tab-pill-group {
          display: flex;
          background: rgba(255,255,255,0.05);
          padding: 4px;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.05);
        }

        .posts-tab-root .pill-btn {
          padding: 8px 24px;
          border-radius: 10px;
          border: none;
          background: transparent;
          color: var(--text);
          opacity: 0.6;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .posts-tab-root .pill-btn.active {
          background: var(--accent);
          color: #fff;
          opacity: 1;
          box-shadow: 0 4px 12px rgba(var(--accent-rgb, 59, 130, 246), 0.4);
        }

        .posts-tab-root .pill-btn:hover:not(.active) {
          background: rgba(255,255,255,0.08);
          opacity: 1;
        }

        /* Container & Grid */
        .posts-tab-root .posts-container {
          max-width: 600px;
          margin: 0 auto;
          padding: 24px 16px;
        }

        .posts-tab-root .posts-stack {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        /* Post Card */
        .posts-tab-root .post-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 20px;
          overflow: hidden;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          display: flex;
          flex-direction: column;
          margin-bottom: 24px;
          box-shadow: 0 12px 30px -10px rgba(0, 0, 0, 0.5);
        }

        /* Avatar System - ROBUST sizing */
        .posts-tab-root .avatar-wrapper {
          position: relative;
          overflow: hidden;
          background: rgba(255,255,255,0.05);
          border-radius: 50%;
          flex-shrink: 0;
          aspect-ratio: 1 / 1;
          border: 1px solid rgba(255,255,255,0.1);
          min-width: 32px;
        }

        .posts-tab-root .avatar-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .posts-tab-root .avatar-wrapper.author { width: 50px; height: 50px; }
        .posts-tab-root .avatar-wrapper.comment { width: 36px; height: 36px; }
        .posts-tab-root .avatar-wrapper.creator { width: 64px; height: 64px; }

        /* Header */
        .posts-tab-root .card-header {
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid rgba(255,255,255,0.03);
        }

        .posts-tab-root .header-info {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .posts-tab-root .author-name {
          margin: 0;
          font-size: 15px;
          font-weight: 700;
          color: var(--text);
          letter-spacing: -0.01em;
        }

        .posts-tab-root .post-date {
          font-size: 12px;
          color: var(--text);
		  opacity:0.7;
        }

        .posts-tab-root .action-icon-btn {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          background: transparent;
          color: var(--text);
		  opacity:0.3;
          cursor: pointer;
          transition: all 0.2s;
        }

        .posts-tab-root .action-icon-btn.delete:hover {
          background: rgba(244, 63, 94, 0.15);
          color: #f43f5e;
        }

        /* Body */
        .posts-tab-root .post-media {
          width: 100%;
          background: #000;
          position: relative;
          overflow: hidden;
          max-height: 500px;
        }

        .posts-tab-root .post-media img {
          width: 100%;
          height: auto;
          display: block;
          max-height: 500px;
          object-fit: contain !important;
          margin: 0 auto;
        }

        .posts-tab-root .post-content {
          padding: 16px;
        }

        .posts-tab-root .caption {
          margin: 0;
          font-size: 15px;
          line-height: 1.5;
          color: var(--text);
          white-space: pre-wrap;
          word-break: break-word;
        }

        .posts-tab-root .caption.empty {
          font-style: italic;
          opacity: 0.3;
        }

        /* Footer */
        .posts-tab-root .card-footer {
          display: flex;
          padding: 4px 8px;
          gap: 8px;
          border-top: 1px solid rgba(255,255,255,0.03);
          background: rgba(255,255,255,0.01);
        }

        .posts-tab-root .post-action-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px;
          border: none;
          background: transparent;
          color: var(--text);
		  opacity:0.7;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          border-radius: 12px;
          transition: all 0.2s;
        }

        .posts-tab-root .post-action-btn:hover {
          background: rgba(255,255,255,0.05);
          color: var(--text);
		  opacity:1;
        }

        .posts-tab-root .post-action-btn:active {
          transform: scale(0.95);
        }

        .posts-tab-root .post-action-btn.liked {
          color: var(--accent);
        }

        /* Comments */
        .posts-tab-root .comments-section {
          background: rgba(0,0,0,0.2);
          border-top: 1px solid rgba(255,255,255,0.05);
          padding: 12px 16px 16px;
        }

        .posts-tab-root .comments-feed {
          max-height: 300px;
          overflow-y: auto;
          margin-bottom: 16px;
          padding-right: 4px;
        }

        .posts-tab-root .comment-item {
          display: flex;
          gap: 12px;
          margin-bottom: 16px;
        }

        .posts-tab-root .comment-bubble {
          flex: 1;
          background: rgba(255,255,255,0.04);
          border-radius: 14px;
          padding: 8px 12px;
        }

        .posts-tab-root .comment-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }

        .posts-tab-root .commenter-name {
          font-size: 13px;
          font-weight: 700;
          color: var(--text);
        }

        .posts-tab-root .comment-time {
          font-size: 11px;
          color: var(--text);
		  opacity:0.7;
        }

        .posts-tab-root .comment-text {
          margin: 0;
          font-size: 13.5px;
          line-height: 1.4;
          color: var(--text);
        }

        .posts-tab-root .no-comments {
          text-align: center;
          padding: 24px;
          color: rgba(255,255,255,0.25);
          font-size: 13px;
        }

        .posts-tab-root .comment-composer {
          display: flex;
          gap: 8px;
          background: var(--card);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 24px;
          padding: 4px 4px 4px 16px;
        }

        .posts-tab-root .comment-composer input {
          flex: 1;
          background: transparent;
          border: none;
          color: var(--text);
          font-size: 13px;
          outline: none;
        }

        .posts-tab-root .comment-composer button {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--accent);
          color: #fff;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .posts-tab-root .comment-composer button:hover:not(:disabled) {
          transform: scale(1.1);
          box-shadow: 0 0 12px rgba(var(--accent-rgb, 59, 130, 246), 0.5);
        }

        /* Modal Redesign */
        .posts-tab-root .modal-root {
          position: fixed;
          inset: 0;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .posts-tab-root .modal-backdrop {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.8);
          backdrop-filter: blur(8px);
          animation: overlayIn 0.3s ease;
        }

        .posts-tab-root .modal-container {
          position: relative;
          background: var(--card);
          width: 100%;
          max-width: 520px;
          border-radius: 24px;
          border: 1px solid rgba(255,255,255,0.1);
          box-shadow: 0 40px 100px -20px rgba(0,0,0,0.7);
          overflow: hidden;
          animation: modalIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        @keyframes overlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.9) translateY(20px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }

        .posts-tab-root .modal-top {
          padding: 20px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }

        .posts-tab-root .modal-top h3 { margin: 0; font-size: 18px; font-weight: 700; color: var(--text); }

		.icon-btn{
		  background:transparent;
		  color:var(--text);
		  border: none;
		  outline: none;
		  cursor: pointer;
		  display: flex;
		  align-items: center;
		  justify-content: center;
		  transition: all 0.3s ease;
		  -webkit-tap-highlight-color: transparent;
		}
        .posts-tab-root .modal-content {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .posts-tab-root .image-upload-section {
          width: 100%;
        }

        .posts-tab-root .empty-image-placeholder {
          width: 100%;
          height: 200px;
          border: 2px dashed rgba(255, 255, 255, 0.15);
          border-radius: 16px;
          background: rgba(0, 0, 0, 0.1);
          color: rgba(255, 255, 255, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .posts-tab-root .empty-image-placeholder:hover {
          background: rgba(255, 255, 255, 0.05);
          color: rgba(255, 255, 255, 0.8);
          border-color: rgba(255, 255, 255, 0.3);
        }

        .posts-tab-root .placeholder-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .posts-tab-root .placeholder-content span {
          font-size: 15px;
          font-weight: 600;
        }

        .posts-tab-root .caption-section {
          width: 100%;
        }

        .posts-tab-root .caption-section textarea {
          width: 100%;
          min-height: 100px;
          background: transparent;
          border: none;
          color: var(--text);
          font-size: 16px;
          resize: none;
          outline: none;
          font-family: inherit;
        }

        .posts-tab-root .compose-preview {
          position: relative;
          border-radius: 16px;
          overflow: hidden;
          background: rgba(0,0,0,0.2);
          border: 1px solid rgba(255,255,255,0.05);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .posts-tab-root .compose-preview img {
          max-width: 100%;
          max-height: 300px;
          object-fit: contain;
          display: block;
        }

        .posts-tab-root .remove-preview {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 32px;
          height: 32px;
          background: rgba(0,0,0,0.6);
          backdrop-filter: blur(4px);
          border-radius: 50%;
          border: none;
          color: #fff;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }
        
        .posts-tab-root .remove-preview:hover {
          background: rgba(0,0,0,0.8);
          transform: scale(1.05);
        }

        .posts-tab-root .modal-actions {
          display: flex;
          width: 100%;
          padding-top: 8px;
          border-top: 1px solid rgba(255,255,255,0.05);
        }

        .posts-tab-root .post-submit-btn.full-width {
          width: 100%;
          padding: 14px;
          background: var(--accent);
          color: var(--text);
          border: none;
          border-radius: 16px;
          font-weight: 700;
          font-size: 16px;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .posts-tab-root .post-submit-btn.full-width:hover:not(:disabled) {
          opacity: 0.9;
          box-shadow: 0 6px 16px rgba(0,0,0,0.3);
          transform: translateY(-1px);
        }

        .posts-tab-root .post-submit-btn.full-width:active:not(:disabled) {
          transform: scale(0.98);
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .posts-tab-root .post-submit-btn.full-width:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* FAB Trigger */
        .posts-tab-root .fab-trigger {
          position: fixed;
          bottom: 110px;
          right: 24px;
          width: 60px;
          height: 60px;
          background: var(--accent);
          color: #fff;
          border-radius: 50%;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 32px rgba(var(--accent-rgb, 59, 130, 246), 0.4);
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          z-index: 1;
        }

        .posts-tab-root .fab-trigger:hover {
		opacity:0.8;
          transform: rotate(90deg);
        }

        .posts-tab-root .fab-trigger:active { transform: scale(0.9); }

        @media (min-width: 768px) {
          .posts-tab-root .fab-trigger { bottom: 40px; right: 180px; }
        }

        /* Generic Utilities */
        .posts-tab-root .status-message {
          text-align: center;
          padding: 60px 0;
          color: rgba(255,255,255,0.3);
          font-size: 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }

        .posts-tab-root .spinner {
          width: 24px;
          height: 24px;
          border: 2px solid rgba(var(--accent-rgb, 59, 130, 246), 0.2);
          border-top-color: var(--accent);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .posts-tab-root .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .posts-tab-root .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .posts-tab-root .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .posts-tab-root .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }

        /* Creators Grid */
        .posts-tab-root .creators-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
          gap: 16px;
        }

        .posts-tab-root .creator-summary-card {
          background: var(--card);
          border: 1px solid var(--border);
          padding: 24px 16px;
          border-radius: 20px;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .posts-tab-root .creator-summary-card:hover {
          background: rgba(var(--accent-rgb, 59, 130, 246), 0.05);
          border-color: var(--accent);
          transform: translateY(-4px);
        }

        .posts-tab-root .creator-detail {
          margin-top: 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .posts-tab-root .creator-detail .name { font-weight: 700; color: var(--text); font-size: 14px; }
        .posts-tab-root .creator-detail .meta { font-size: 12px; color: rgba(255,255,255,0.4); }

        .posts-tab-root .creator-view {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .posts-tab-root .back-link {
          align-self: flex-start;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: rgba(255,255,255,0.05);
          border: none;
          outline: none;
          border-radius: 10px;
          color: var(--text);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          -webkit-tap-highlight-color: transparent;
        }

        .posts-tab-root .back-link:hover { background: rgba(255,255,255,0.1); }
      `}</style>
    </div>
  )
}