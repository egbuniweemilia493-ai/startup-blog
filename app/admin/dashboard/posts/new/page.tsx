import PostEditor from '@/components/admin/PostEditor'
import { createClient } from '@/lib/supabase/server'

async function getTags() {
    const supabase = await createClient()
    const { data: tags } = await supabase.from('tags').select('*').order('name')
    return tags || []
}

export default async function NewPostPage() {
    const tags = await getTags()

    return (
        <div className="p-6 lg:p-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white">Create New Post</h1>
                <p className="text-slate-400 mt-1">Write and publish a new blog post.</p>
            </div>
            <PostEditor tags={tags} />
        </div>
    )
}
