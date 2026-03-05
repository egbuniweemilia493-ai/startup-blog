'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function DeletePostButton({ postId }: { postId: string }) {
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this post? This cannot be undone.')) return
        setLoading(true)
        const supabase = createClient()
        const { error } = await supabase.from('posts').delete().eq('id', postId)
        if (!error) {
            router.refresh()
        } else {
            alert('Error deleting post.')
            setLoading(false)
        }
    }

    return (
        <button
            onClick={handleDelete}
            disabled={loading}
            className="text-xs text-red-400 hover:text-red-300 transition-colors px-2 py-1 rounded-lg hover:bg-red-500/10 disabled:opacity-50"
        >
            {loading ? '...' : 'Delete'}
        </button>
    )
}
