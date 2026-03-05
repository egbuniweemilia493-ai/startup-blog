import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminSidebar from '@/components/admin/AdminSidebar'

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/admin')
    }

    return (
        <div className="min-h-screen flex" style={{ background: '#0f0f1a' }}>
            <AdminSidebar userEmail={user.email || ''} />
            <main className="flex-1 min-w-0 overflow-auto">
                {children}
            </main>
        </div>
    )
}
