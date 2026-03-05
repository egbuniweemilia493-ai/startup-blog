'use client'

import { useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { createClient } from '@/lib/supabase/client'

interface Props {
    slug: string
    content: string
}

export default function PostContent({ slug, content }: Props) {
    useEffect(() => {
        // Track page view
        const trackView = async () => {
            const supabase = createClient()
            try {
                await supabase.rpc('increment_post_views', { post_slug_param: slug })
                await supabase.from('page_views').insert({
                    post_slug: slug,
                    referrer: document.referrer || null,
                    user_agent: navigator.userAgent,
                })
            } catch (err) {
                // Silent fail for view tracking
            }
        }
        trackView()
    }, [slug])

    return (
        <article className="prose prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                {content}
            </ReactMarkdown>
        </article>
    )
}
