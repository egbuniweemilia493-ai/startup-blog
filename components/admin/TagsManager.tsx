'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import slugify from 'slugify'
import toast, { Toaster } from 'react-hot-toast'

interface Tag {
    id: string
    name: string
    slug: string
    color: string
    created_at: string
}

export default function TagsManager({ initialTags }: { initialTags: Tag[] }) {
    const [tags, setTags] = useState(initialTags)
    const [newTagName, setNewTagName] = useState('')
    const [newTagColor, setNewTagColor] = useState('#6366f1')
    const [loading, setLoading] = useState(false)

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newTagName.trim()) return

        setLoading(true)
        const supabase = createClient()
        const tagData = {
            name: newTagName.trim(),
            slug: slugify(newTagName, { lower: true, strict: true }),
            color: newTagColor,
        }

        const { data, error } = await supabase.from('tags').insert([tagData]).select().single()
        if (error) {
            toast.error('Error creating tag: ' + error.message)
        } else {
            setTags(prev => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)))
            setNewTagName('')
            toast.success('Tag created!')
        }
        setLoading(false)
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this tag? It will be removed from all posts.')) return
        const supabase = createClient()
        const { error } = await supabase.from('tags').delete().eq('id', id)
        if (error) {
            toast.error('Error deleting tag')
        } else {
            setTags(prev => prev.filter(t => t.id !== id))
            toast.success('Tag deleted')
        }
    }

    const colors = [
        '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#14b8a6'
    ]

    return (
        <div className="max-w-2xl">
            <Toaster position="top-right" toastOptions={{
                style: { background: '#1a1a2e', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.1)' },
            }} />

            {/* Create Tag */}
            <div className="glass rounded-2xl p-6 border border-white/10 mb-6">
                <h2 className="text-lg font-semibold text-white mb-4">Create New Tag</h2>
                <form onSubmit={handleCreate} className="space-y-4">
                    <div>
                        <label className="block text-sm text-slate-400 mb-2">Tag Name</label>
                        <input
                            type="text"
                            value={newTagName}
                            onChange={e => setNewTagName(e.target.value)}
                            placeholder="e.g. Technology, Startups, Fund Raising..."
                            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                            required
                        />
                        {newTagName && (
                            <p className="text-xs text-slate-500 mt-1">Slug: {slugify(newTagName, { lower: true, strict: true })}</p>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm text-slate-400 mb-2">Color</label>
                        <div className="flex items-center gap-3">
                            <div className="flex gap-2 flex-wrap">
                                {colors.map(color => (
                                    <button
                                        key={color}
                                        type="button"
                                        onClick={() => setNewTagColor(color)}
                                        className={`w-8 h-8 rounded-full transition-all hover:scale-110 ${newTagColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-transparent scale-110' : ''}`}
                                        style={{ background: color }}
                                    />
                                ))}
                            </div>
                            <input
                                type="color"
                                value={newTagColor}
                                onChange={e => setNewTagColor(e.target.value)}
                                className="w-8 h-8 rounded-full cursor-pointer border-0 bg-transparent"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-all disabled:opacity-50"
                    >
                        {loading ? 'Creating...' : '+ Create Tag'}
                    </button>
                </form>
            </div>

            {/* Tags List */}
            <div className="glass rounded-2xl border border-white/10 overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10">
                    <h2 className="font-semibold text-white">All Tags ({tags.length})</h2>
                </div>
                {tags.length === 0 ? (
                    <div className="p-10 text-center text-slate-400">No tags yet. Create your first one!</div>
                ) : (
                    <div className="divide-y divide-white/5">
                        {tags.map(tag => (
                            <div key={tag.id} className="flex items-center justify-between px-6 py-4 hover:bg-white/2 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="w-4 h-4 rounded-full" style={{ background: tag.color }}></div>
                                    <div>
                                        <p className="text-sm font-medium text-white">{tag.name}</p>
                                        <p className="text-xs text-slate-500">/{tag.slug}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span
                                        className="px-3 py-1 rounded-full text-xs font-medium"
                                        style={{ background: `${tag.color}20`, color: tag.color }}
                                    >
                                        #{tag.name}
                                    </span>
                                    <button
                                        onClick={() => handleDelete(tag.id)}
                                        className="text-xs text-red-400 hover:text-red-300 transition-colors px-2 py-1 rounded-lg hover:bg-red-500/10"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
