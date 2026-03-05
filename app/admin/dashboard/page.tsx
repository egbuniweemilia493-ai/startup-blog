import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { format, subDays } from 'date-fns'
import AdminAnalyticsChart from '@/components/admin/AdminAnalyticsChart'

async function getDashboardStats() {
    const supabase = await createClient()

    const [postsResult, tagsResult, viewsResult, adsenseResult] = await Promise.all([
        supabase.from('posts').select('id, status, views, title, slug, published_at').order('published_at', { ascending: false }),
        supabase.from('tags').select('id, name'),
        supabase.from('page_views').select('viewed_at').gte('viewed_at', subDays(new Date(), 30).toISOString()),
        supabase.from('adsense_reports').select('*').order('date', { ascending: false }).limit(30),
    ])

    const posts = postsResult.data || []
    const tags = tagsResult.data || []
    const views = viewsResult.data || []
    const adsense = adsenseResult.data || []

    const totalPosts = posts.length
    const publishedPosts = posts.filter(p => p.status === 'published').length
    const totalViews = posts.reduce((sum, p) => sum + (p.views || 0), 0)
    const totalEarnings = adsense.reduce((sum, r) => sum + (r.earnings || 0), 0)
    const monthlyViews = views.length

    return {
        totalPosts,
        publishedPosts,
        totalViews,
        totalEarnings,
        monthlyViews,
        recentPosts: posts.slice(0, 5),
        adsense: adsense.reverse(),
        tags,
    }
}

export default async function AdminDashboard() {
    const stats = await getDashboardStats()

    const statsCards = [
        { label: 'Total Posts', value: stats.totalPosts, sub: `${stats.publishedPosts} published`, icon: '📝', color: 'from-indigo-500 to-indigo-600' },
        { label: 'Total Views', value: stats.totalViews.toLocaleString(), sub: `${stats.monthlyViews} this month`, icon: '👁️', color: 'from-purple-500 to-purple-600' },
        { label: 'AdSense Earnings', value: `$${stats.totalEarnings.toFixed(2)}`, sub: 'All time', icon: '💰', color: 'from-pink-500 to-pink-600' },
        { label: 'Tags', value: stats.tags.length, sub: 'Categories', icon: '🏷️', color: 'from-teal-500 to-teal-600' },
    ]

    return (
        <div className="p-6 lg:p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-white">Dashboard</h1>
                    <p className="text-slate-400 mt-1">Welcome back! Here's what's happening.</p>
                </div>
                <Link href="/admin/dashboard/posts/new" className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-all hover:scale-105">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    New Post
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statsCards.map((card, i) => (
                    <div key={i} className="glass rounded-2xl p-6 border border-white/10">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-xl mb-4`}>
                            {card.icon}
                        </div>
                        <div className="text-2xl font-bold text-white mb-1">{card.value}</div>
                        <div className="text-sm font-medium text-slate-300">{card.label}</div>
                        <div className="text-xs text-slate-500 mt-1">{card.sub}</div>
                    </div>
                ))}
            </div>

            {/* Charts and Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* AdSense Chart */}
                <div className="glass rounded-2xl p-6 border border-white/10">
                    <h2 className="text-lg font-semibold text-white mb-4">AdSense Earnings (30 days)</h2>
                    <AdminAnalyticsChart data={stats.adsense} />
                </div>

                {/* Top Posts */}
                <div className="glass rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-white">Recent Posts</h2>
                        <Link href="/admin/dashboard/posts" className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">View all →</Link>
                    </div>
                    <div className="space-y-3">
                        {stats.recentPosts.length === 0 ? (
                            <p className="text-slate-400 text-sm">No posts yet.</p>
                        ) : (
                            stats.recentPosts.map((post: any) => (
                                <div key={post.id} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-white truncate">{post.title}</p>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className={`px-2 py-0.5 rounded-full text-xs ${post.status === 'published' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                                {post.status}
                                            </span>
                                            {post.published_at && (
                                                <span className="text-xs text-slate-500">{format(new Date(post.published_at), 'MMM d')}</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 ml-3">
                                        <span className="text-sm text-slate-400">{(post.views || 0).toLocaleString()} views</span>
                                        <Link href={`/admin/dashboard/posts/${post.id}/edit`} className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors">Edit</Link>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="glass rounded-2xl p-6 border border-white/10">
                <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                        { href: '/admin/dashboard/posts/new', label: 'New Post', icon: '✏️' },
                        { href: '/admin/dashboard/posts', label: 'Manage Posts', icon: '📋' },
                        { href: '/admin/dashboard/tags', label: 'Manage Tags', icon: '🏷️' },
                        { href: '/admin/dashboard/analytics', label: 'Analytics', icon: '📊' },
                    ].map(action => (
                        <Link
                            key={action.href}
                            href={action.href}
                            className="flex flex-col items-center gap-2 p-4 rounded-xl border border-white/10 hover:bg-white/5 hover:border-indigo-500/30 transition-all"
                        >
                            <span className="text-2xl">{action.icon}</span>
                            <span className="text-sm text-slate-300 text-center">{action.label}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}
