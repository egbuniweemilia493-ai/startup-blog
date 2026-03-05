import PostEditor from '@/components/admin/PostEditor'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'

interface Props {
    params: { id: string }
}

async function getPost(id: string) {
    const supabase = await createClient()
    const { data: post } = await supabase.from('posts').select('*').eq('id', id).single()
    return post
}

async function getTags() {
    const supabase = await createClient()
    const { data: tags } = await supabase.from('tags').select('*').order('name')
    return tags || []
}

export default async function EditPostPage({ params }: Props) {
    const [post, tags] = await Promise.all([getPost(params.id), getTags()])
    if (!post) notFound()

    return (
        <div className="p-6 lg:p-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white">Edit Post</h1>
                <p className="text-slate-400 mt-1">Update and manage your post.</p>
            </div>
            <PostEditor post={post} tags={tags} />
        </div>
    )
}
