'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import slugify from 'slugify'
import toast from 'react-hot-toast'
import { Toaster } from 'react-hot-toast'
import Image from 'next/image'

interface Post {
    id?: string
    title?: string
    slug?: string
    content?: string
    excerpt?: string
    cover_image_url?: string
    author?: string
    status?: string
    tags?: string[]
}

interface Tag {
    id: string
    name: string
    slug: string
}

interface Props {
    post?: Post
    tags: Tag[]
}

export default function PostEditor({ post, tags }: Props) {
    const router = useRouter()
    const isEditing = !!post?.id

    const [title, setTitle] = useState(post?.title || '')
    const [slug, setSlug] = useState(post?.slug || '')
    const [content, setContent] = useState(post?.content || '')
    const [excerpt, setExcerpt] = useState(post?.excerpt || '')
    const [author, setAuthor] = useState(post?.author || 'Admin')
    const [status, setStatus] = useState(post?.status || 'draft')
    const [selectedTags, setSelectedTags] = useState<string[]>(post?.tags || [])
    const [coverImageUrl, setCoverImageUrl] = useState(post?.cover_image_url || '')
    const [uploading, setUploading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write')

    const handleTitleChange = (val: string) => {
        setTitle(val)
        if (!isEditing) {
            setSlug(slugify(val, { lower: true, strict: true }))
        }
    }

    const toggleTag = (tagName: string) => {
        setSelectedTags(prev =>
            prev.includes(tagName) ? prev.filter(t => t !== tagName) : [...prev, tagName]
        )
    }

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setUploading(true)
        const supabase = createClient()

        const fileExt = file.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`

        const { data, error } = await supabase.storage
            .from('blog-images')
            .upload(fileName, file, { cacheControl: '3600', upsert: false })

        if (error) {
            toast.error('Failed to upload image: ' + error.message)
        } else {
            const { data: { publicUrl } } = supabase.storage.from('blog-images').getPublicUrl(fileName)
            setCoverImageUrl(publicUrl)
            toast.success('Image uploaded!')
        }
        setUploading(false)
    }

    const handleSave = async () => {
        if (!title.trim()) { toast.error('Title is required'); return }
        if (!slug.trim()) { toast.error('Slug is required'); return }

        setSaving(true)
        const supabase = createClient()

        const postData = {
            title: title.trim(),
            slug: slug.trim(),
            content,
            excerpt: excerpt.trim(),
            author: author.trim() || 'Admin',
            status,
            tags: selectedTags,
            cover_image_url: coverImageUrl || null,
            ...(status === 'published' && !post?.status || (status === 'published' && post?.status !== 'published')
                ? { published_at: new Date().toISOString() }
                : {}),
        }

        if (isEditing) {
            const { error } = await supabase.from('posts').update(postData).eq('id', post!.id!)
            if (error) {
                toast.error('Error updating post: ' + error.message)
            } else {
                toast.success('Post updated!')
                router.refresh()
            }
        } else {
            const { error } = await supabase.from('posts').insert([postData])
            if (error) {
                toast.error('Error creating post: ' + error.message)
            } else {
                toast.success('Post created!')
                router.push('/admin/dashboard/posts')
            }
        }

        setSaving(false)
    }

    return (
        <div className="max-w-5xl">
            <Toaster position="top-right" toastOptions={{
                style: { background: '#1a1a2e', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.1)' },
            }} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Editor */}
                <div className="lg:col-span-2 space-y-5">
                    {/* Title */}
                    <div className="glass rounded-2xl p-6 border border-white/10">
                        <input
                            type="text"
                            value={title}
                            onChange={e => handleTitleChange(e.target.value)}
                            placeholder="Post title..."
                            className="w-full bg-transparent text-2xl font-bold text-white placeholder-slate-600 focus:outline-none"
                        />
                        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/10">
                            <span className="text-xs text-slate-500">Slug:</span>
                            <input
                                type="text"
                                value={slug}
                                onChange={e => setSlug(e.target.value)}
                                placeholder="post-slug"
                                className="flex-1 bg-transparent text-xs text-indigo-400 focus:outline-none font-mono"
                            />
                        </div>
                    </div>

                    {/* Content Editor */}
                    <div className="glass rounded-2xl border border-white/10 overflow-hidden">
                        <div className="flex items-center gap-1 p-2 border-b border-white/10">
                            <button
                                onClick={() => setActiveTab('write')}
                                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'write' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                            >
                                Write
                            </button>
                            <button
                                onClick={() => setActiveTab('preview')}
                                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'preview' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                            >
                                Preview
                            </button>
                            <div className="flex-1"></div>
                            <div className="text-xs text-slate-500 pr-2">Markdown supported</div>
                        </div>

                        {activeTab === 'write' ? (
                            <textarea
                                value={content}
                                onChange={e => setContent(e.target.value)}
                                placeholder={`# Your Post Title\n\nWrite your content here using Markdown...\n\n## Introduction\n\nStart writing your amazing blog post...`}
                                className="w-full min-h-[500px] p-6 bg-transparent text-slate-300 placeholder-slate-600 focus:outline-none font-mono text-sm resize-none leading-relaxed"
                            />
                        ) : (
                            <div className="p-6 min-h-[500px] prose prose-invert max-w-none">
                                {content ? (
                                    <pre className="whitespace-pre-wrap text-slate-300 font-sans text-sm leading-relaxed">{content}</pre>
                                ) : (
                                    <p className="text-slate-500">Nothing to preview yet.</p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Excerpt */}
                    <div className="glass rounded-2xl p-6 border border-white/10">
                        <label className="block text-sm font-medium text-slate-300 mb-3">Excerpt</label>
                        <textarea
                            value={excerpt}
                            onChange={e => setExcerpt(e.target.value)}
                            placeholder="Brief description of your post (shown in listings)..."
                            rows={3}
                            className="w-full bg-white/5 rounded-xl px-4 py-3 text-slate-300 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none border border-white/10"
                        />
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-5">
                    {/* Publish */}
                    <div className="glass rounded-2xl p-6 border border-white/10">
                        <h3 className="text-sm font-semibold text-slate-300 mb-4">Publish</h3>
                        <div className="space-y-3 mb-5">
                            <div>
                                <label className="block text-xs text-slate-400 mb-1.5">Status</label>
                                <select
                                    value={status}
                                    onChange={e => setStatus(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1.5">Author</label>
                                <input
                                    type="text"
                                    value={author}
                                    onChange={e => setAuthor(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => { setStatus('draft'); setTimeout(handleSave, 50) }}
                                disabled={saving}
                                className="flex-1 py-2 rounded-xl border border-white/10 text-slate-300 text-sm hover:bg-white/5 transition-all disabled:opacity-50"
                            >
                                Save Draft
                            </button>
                            <button
                                onClick={() => { setStatus('published'); setTimeout(handleSave, 50) }}
                                disabled={saving}
                                className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-all disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Publish'}
                            </button>
                        </div>
                    </div>

                    {/* Cover Image */}
                    <div className="glass rounded-2xl p-6 border border-white/10">
                        <h3 className="text-sm font-semibold text-slate-300 mb-4">Cover Image</h3>
                        {coverImageUrl ? (
                            <div className="space-y-3">
                                <div className="relative h-36 rounded-xl overflow-hidden">
                                    <Image src={coverImageUrl} alt="Cover" fill className="object-cover" />
                                </div>
                                <button
                                    onClick={() => setCoverImageUrl('')}
                                    className="w-full py-2 rounded-xl border border-red-500/30 text-red-400 text-sm hover:bg-red-500/10 transition-all"
                                >
                                    Remove Image
                                </button>
                            </div>
                        ) : (
                            <label className="block cursor-pointer">
                                <div className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center hover:border-indigo-500/50 transition-colors">
                                    {uploading ? (
                                        <div className="flex flex-col items-center gap-2">
                                            <svg className="w-6 h-6 animate-spin text-indigo-400" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                                            <span className="text-sm text-slate-400">Uploading...</span>
                                        </div>
                                    ) : (
                                        <>
                                            <svg className="w-8 h-8 text-slate-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                            <p className="text-sm text-slate-400">Click to upload image</p>
                                            <p className="text-xs text-slate-500 mt-1">PNG, JPG, WebP up to 5MB</p>
                                        </>
                                    )}
                                </div>
                                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                            </label>
                        )}
                        <div className="mt-3">
                            <label className="block text-xs text-slate-400 mb-1.5">Or enter URL</label>
                            <input
                                type="url"
                                value={coverImageUrl}
                                onChange={e => setCoverImageUrl(e.target.value)}
                                placeholder="https://..."
                                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    {/* Tags */}
                    <div className="glass rounded-2xl p-6 border border-white/10">
                        <h3 className="text-sm font-semibold text-slate-300 mb-4">Tags</h3>
                        {tags.length === 0 ? (
                            <p className="text-slate-500 text-xs">No tags yet. <a href="/admin/dashboard/tags" className="text-indigo-400 hover:underline">Create tags</a></p>
                        ) : (
                            <div className="flex flex-wrap gap-2">
                                {tags.map(tag => (
                                    <button
                                        key={tag.id}
                                        onClick={() => toggleTag(tag.name)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${selectedTags.includes(tag.name)
                                                ? 'bg-indigo-600 text-white'
                                                : 'border border-white/10 text-slate-400 hover:text-white hover:border-indigo-500/50'
                                            }`}
                                    >
                                        {tag.name}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
