import { createClient } from '@/lib/supabase/server'
import TagsManager from '@/components/admin/TagsManager'

async function getTags() {
    const supabase = await createClient()
    const { data: tags } = await supabase.from('tags').select('*').order('name')
    return tags || []
}

export default async function TagsPage() {
    const tags = await getTags()

    return (
        <div className="p-6 lg:p-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white">Tags</h1>
                <p className="text-slate-400 mt-1">Manage your blog categories and tags.</p>
            </div>
            <TagsManager initialTags={tags} />
        </div>
    )
}
