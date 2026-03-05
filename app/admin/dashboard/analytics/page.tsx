import { createClient } from '@/lib/supabase/server'
import AnalyticsPanel from '@/components/admin/AnalyticsPanel'

async function getAnalyticsData() {
    const supabase = await createClient()

    const [adsenseResult, viewsResult, postsResult] = await Promise.all([
        supabase.from('adsense_reports').select('*').order('date', { ascending: false }).limit(90),
        supabase.from('page_views').select('post_slug, viewed_at').order('viewed_at', { ascending: false }).limit(1000),
        supabase.from('posts').select('id, title, slug, views, status').order('views', { ascending: false }).limit(10),
    ])

    return {
        adsense: (adsenseResult.data || []).reverse(),
        pageViews: viewsResult.data || [],
        topPosts: postsResult.data || [],
    }
}

export default async function AnalyticsPage() {
    const data = await getAnalyticsData()

    return (
        <div className="p-6 lg:p-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white">Analytics</h1>
                <p className="text-slate-400 mt-1">Track your blog performance and AdSense earnings.</p>
            </div>
            <AnalyticsPanel data={data} />
        </div>
    )
}
