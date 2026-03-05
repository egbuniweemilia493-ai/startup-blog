import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Image from 'next/image'
import { format } from 'date-fns'

export const revalidate = 60

async function getPosts() {
    const supabase = await createClient()
    const { data: posts } = await supabase
        .from('posts')
        .select('*')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(12)
    return posts || []
}

async function getTags() {
    const supabase = await createClient()
    const { data: tags } = await supabase
        .from('tags')
        .select('*')
        .order('name')
    return tags || []
}

export default async function HomePage() {
    const [posts, tags] = await Promise.all([getPosts(), getTags()])
    const featuredPost = posts[0]
    const recentPosts = posts.slice(1)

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
                            <Link href="/blog" className="text-slate-400 hover:text-white transition-colors text-sm">Articles</Link>
                            <Link href="/admin" className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors">
                                Admin
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative overflow-hidden py-24 px-4">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }}></div>
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }}></div>
                </div>
                <div className="relative max-w-4xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6 text-sm text-indigo-400">
                        <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
                        Latest from The Startup Blog
                    </div>
                    <h1 className="text-5xl sm:text-6xl font-bold text-white mb-6 leading-tight">
                        Ideas that shape the{' '}
                        <span className="gradient-text">future of startups</span>
                    </h1>
                    <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
                        Insights, strategies, and stories from founders and builders navigating the startup landscape.
                    </p>
                    <Link href="/blog" className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-all hover:scale-105">
                        Explore Articles
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                    </Link>
                </div>
            </section>

            {/* Tags Filter */}
            {tags.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
                    <div className="flex flex-wrap gap-2">
                        {tags.map((tag: any) => (
                            <Link
                                key={tag.id}
                                href={`/blog?tag=${tag.slug}`}
                                className="px-4 py-2 rounded-full glass text-sm text-slate-300 hover:text-white hover:border-indigo-500/50 transition-all"
                            >
                                # {tag.name}
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Featured Post */}
            {featuredPost && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
                    <h2 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-6">Featured Article</h2>
                    <Link href={`/blog/${featuredPost.slug}`} className="block card-hover">
                        <div className="rounded-2xl overflow-hidden glass border border-white/10">
                            <div className="grid grid-cols-1 lg:grid-cols-2">
                                <div className="relative h-64 lg:h-auto min-h-64 bg-gradient-to-br from-indigo-900 to-purple-900">
                                    {featuredPost.cover_image_url ? (
                                        <Image src={featuredPost.cover_image_url} alt={featuredPost.title} fill className="object-cover" />
                                    ) : (
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-20 h-20 rounded-2xl bg-indigo-600/30 flex items-center justify-center">
                                                <svg className="w-10 h-10 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" /></svg>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="p-8 lg:p-12 flex flex-col justify-center">
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {(featuredPost.tags || []).map((tag: string) => (
                                            <span key={tag} className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/20 text-indigo-400">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                    <h2 className="text-2xl lg:text-3xl font-bold text-white mb-4 line-clamp-3">{featuredPost.title}</h2>
                                    {featuredPost.excerpt && (
                                        <p className="text-slate-400 mb-6 line-clamp-3">{featuredPost.excerpt}</p>
                                    )}
                                    <div className="flex items-center gap-4 text-sm text-slate-500">
                                        <span>{featuredPost.author}</span>
                                        <span>•</span>
                                        {featuredPost.published_at && (
                                            <span>{format(new Date(featuredPost.published_at), 'MMM d, yyyy')}</span>
                                        )}
                                        <span>•</span>
                                        <span>{featuredPost.views || 0} views</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Link>
                </section>
            )}

            {/* Recent Posts Grid */}
            {recentPosts.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
                    <h2 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-6">Recent Articles</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {recentPosts.map((post: any) => (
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
                                            {(post.tags || []).slice(0, 2).map((tag: string) => (
                                                <span key={tag} className="px-2 py-0.5 rounded-full text-xs bg-indigo-500/20 text-indigo-400">{tag}</span>
                                            ))}
                                        </div>
                                        <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2">{post.title}</h3>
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
                </section>
            )}

            {posts.length === 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
                    <div className="glass rounded-2xl p-16">
                        <div className="w-20 h-20 rounded-2xl bg-indigo-600/20 flex items-center justify-center mx-auto mb-6">
                            <svg className="w-10 h-10 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" /></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-3">No posts yet</h2>
                        <p className="text-slate-400 mb-6">Create your first post from the admin dashboard.</p>
                        <Link href="/admin" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors">
                            Go to Admin Dashboard
                        </Link>
                    </div>
                </section>
            )}

            {/* Footer */}
            <footer className="border-t border-white/10 py-12 px-4">
                <div className="max-w-7xl mx-auto text-center">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                            <span className="text-white text-sm font-bold">B</span>
                        </div>
                        <span className="font-bold text-white">The Startup Blog</span>
                    </div>
                    <p className="text-slate-500 text-sm">© {new Date().getFullYear()} The Startup Blog. All rights reserved.</p>
                </div>
            </footer>
        </div>
    )
}
