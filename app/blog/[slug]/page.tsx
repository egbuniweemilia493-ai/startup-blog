import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { format } from 'date-fns'
import type { Metadata } from 'next'
import PostContent from './PostContent'

interface Props {
    params: { slug: string }
}

async function getPost(slug: string) {
    const supabase = await createClient()
    const { data: post } = await supabase
        .from('posts')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .single()
    return post
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const post = await getPost(params.slug)
    if (!post) return { title: 'Post Not Found' }
    return {
        title: `${post.title} | The Startup Blog`,
        description: post.excerpt || '',
        openGraph: {
            title: post.title,
            description: post.excerpt || '',
            images: post.cover_image_url ? [post.cover_image_url] : [],
        },
    }
}

export default async function PostPage({ params }: Props) {
    const post = await getPost(params.slug)
    if (!post) notFound()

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
                        <Link href="/blog" className="text-slate-400 hover:text-white transition-colors text-sm">← All Articles</Link>
                    </div>
                </div>
            </nav>

            {/* Post Header */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="flex flex-wrap gap-2 mb-4">
                    {(post.tags || []).map((tag: string) => (
                        <Link key={tag} href={`/blog?tag=${tag}`} className="px-3 py-1 rounded-full text-sm bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 transition-colors">
                            # {tag}
                        </Link>
                    ))}
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                    {post.title}
                </h1>

                <div className="flex items-center gap-4 text-sm text-slate-400 mb-8 pb-8 border-b border-white/10">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-600/30 flex items-center justify-center">
                            <span className="text-indigo-400 text-xs font-bold">{(post.author || 'A').charAt(0).toUpperCase()}</span>
                        </div>
                        <span>{post.author || 'Admin'}</span>
                    </div>
                    <span>•</span>
                    {post.published_at && <span>{format(new Date(post.published_at), 'MMMM d, yyyy')}</span>}
                    <span>•</span>
                    <span>{post.views || 0} views</span>
                </div>

                {/* Cover Image */}
                {post.cover_image_url && (
                    <div className="relative h-64 sm:h-96 rounded-2xl overflow-hidden mb-10">
                        <Image src={post.cover_image_url} alt={post.title} fill className="object-cover" />
                    </div>
                )}

                {/* Content with view tracking */}
                <PostContent slug={post.slug} content={post.content || ''} />

                {/* Share / Back */}
                <div className="mt-16 pt-8 border-t border-white/10 flex items-center justify-between">
                    <Link href="/blog" className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17l-5-5m0 0l5-5m-5 5h12" /></svg>
                        Back to Articles
                    </Link>
                    <div className="flex items-center gap-3 text-slate-500 text-sm">
                        <span>Share:</span>
                        <a
                            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(`${process.env.NEXT_PUBLIC_SITE_URL || ''}/blog/${post.slug}`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            Twitter
                        </a>
                    </div>
                </div>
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
