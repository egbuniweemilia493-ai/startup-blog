import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Image from 'next/image'
import { format } from 'date-fns'

export const revalidate = 60

interface Props {
    searchParams: { tag?: string; page?: string }
}

async function getPosts(tag?: string) {
    const supabase = await createClient()
    let query = supabase
        .from('posts')
        .select('*')
        .eq('status', 'published')
        .order('published_at', { ascending: false })

    if (tag) {
        query = query.contains('tags', [tag])
    }

    const { data: posts } = await query
    return posts || []
}

async function getTags() {
    const supabase = await createClient()
    const { data: tags } = await supabase.from('tags').select('*').order('name')
    return tags || []
}

export default async function BlogPage({ searchParams }: Props) {
    const tag = searchParams?.tag
    const [posts, tags] = await Promise.all([getPosts(tag), getTags()])

    return (
        <div className="min-h-screen" style={{ background: '#0f0f1a' }}>
            {/* Navigation */}
            <nav className="sticky top-0 z-50 glass border-b border-white/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <Link href="/" className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                <span className="text-white text-sm font-bold">B</span>
                            </div>
                            <span className="font-bold text-lg text-white">The Startup Blog</span>
                        </Link>
                        <div className="flex items-center gap-6">
                            <Link href="/" className="text-slate-400 hover:text-white transition-colors text-sm">Home</Link>
                            <Link href="/blog" className="text-white font-medium transition-colors text-sm">Articles</Link>
                            <Link href="/admin" className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors">Admin</Link>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="mb-10">
                    <h1 className="text-4xl font-bold text-white mb-3">All Articles</h1>
                    <p className="text-slate-400">Discover insights and stories from the startup world.</p>
                </div>

                {/* Tags Filter */}
                {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-10">
                        <Link href="/blog" className={`px-4 py-2 rounded-full text-sm transition-all ${!tag ? 'bg-indigo-600 text-white' : 'glass text-slate-300 hover:text-white'}`}>
                            All
                        </Link>
                        {tags.map((t: any) => (
                            <Link
                                key={t.id}
                                href={`/blog?tag=${t.slug}`}
                                className={`px-4 py-2 rounded-full text-sm transition-all ${tag === t.slug ? 'bg-indigo-600 text-white' : 'glass text-slate-300 hover:text-white'}`}
                            >
                                # {t.name}
                            </Link>
                        ))}
                    </div>
                )}

                {/* Posts Grid */}
                {posts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {posts.map((post: any) => (
                            <Link key={post.id} href={`/blog/${post.slug}`} className="block card-hover">
                                <div className="rounded-xl glass border border-white/10 overflow-hidden h-full">
                                    <div className="relative h-48 bg-gradient-to-br from-indigo-900/50 to-purple-900/50">
                                        {post.cover_image_url ? (
                                            <Image src={post.cover_image_url} alt={post.title} fill className="object-cover" />
                                        ) : (
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <svg className="w-12 h-12 text-indigo-600/40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" /></svg>
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-6">
                                        <div className="flex flex-wrap gap-1 mb-3">
                                            {(post.tags || []).slice(0, 2).map((t: string) => (
                                                <span key={t} className="px-2 py-0.5 rounded-full text-xs bg-indigo-500/20 text-indigo-400">{t}</span>
                                            ))}
                                        </div>
                                        <h2 className="text-lg font-semibold text-white mb-2 line-clamp-2">{post.title}</h2>
                                        {post.excerpt && (
                                            <p className="text-slate-400 text-sm line-clamp-2 mb-4">{post.excerpt}</p>
                                        )}
                                        <div className="flex items-center gap-3 text-xs text-slate-500">
                                            {post.published_at && <span>{format(new Date(post.published_at), 'MMM d, yyyy')}</span>}
                                            <span>•</span>
                                            <span>{post.views || 0} views</span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="glass rounded-2xl p-16 text-center">
                        <p className="text-slate-400 text-lg">No articles found{tag ? ` for tag "${tag}"` : ''}.</p>
                        {tag && (
                            <Link href="/blog" className="mt-4 inline-block text-indigo-400 hover:text-indigo-300">
                                View all articles →
                            </Link>
                        )}
                    </div>
                )}
            </div>

            {/* Footer */}
            <footer className="border-t border-white/10 py-12 px-4 mt-12">
                <div className="max-w-7xl mx-auto text-center">
                    <p className="text-slate-500 text-sm">© {new Date().getFullYear()} The Startup Blog. All rights reserved.</p>
                </div>
            </footer>
        </div>
    )
}
