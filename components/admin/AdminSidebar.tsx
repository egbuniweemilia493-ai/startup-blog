'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'

const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: '🏠' },
    { href: '/admin/dashboard/posts', label: 'Posts', icon: '📝' },
    { href: '/admin/dashboard/posts/new', label: 'New Post', icon: '✏️' },
    { href: '/admin/dashboard/tags', label: 'Tags', icon: '🏷️' },
    { href: '/admin/dashboard/analytics', label: 'Analytics', icon: '📊' },
]

export default function AdminSidebar({ userEmail }: { userEmail: string }) {
    const pathname = usePathname()
    const router = useRouter()
    const [loggingOut, setLoggingOut] = useState(false)

    const handleLogout = async () => {
        setLoggingOut(true)
        const supabase = createClient()
        await supabase.auth.signOut()
        router.push('/admin')
        router.refresh()
    }

    return (
        <aside className="w-64 min-h-screen glass border-r border-white/10 flex flex-col">
            {/* Logo */}
            <div className="p-6 border-b border-white/10">
                <Link href="/" className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                        <span className="text-white text-sm font-bold">B</span>
                    </div>
                    <div>
                        <div className="text-white font-bold text-sm">The Startup Blog</div>
                        <div className="text-indigo-400 text-xs">Admin Panel</div>
                    </div>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1">
                {navItems.map(item => {
                    const isActive = pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href))
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <span className="text-base">{item.icon}</span>
                            {item.label}
                        </Link>
                    )
                })}
            </nav>

            {/* User & Logout */}
            <div className="p-4 border-t border-white/10">
                <Link href="/" className="flex items-center gap-3 px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm mb-2">
                    <span>🌐</span> View Blog
                </Link>
                <div className="px-4 py-3 rounded-xl bg-white/5 mb-3">
                    <p className="text-xs text-slate-500">Logged in as</p>
                    <p className="text-sm text-slate-300 truncate">{userEmail}</p>
                </div>
                <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all text-sm"
                >
                    <span>🚪</span>
                    {loggingOut ? 'Signing out...' : 'Sign Out'}
                </button>
            </div>
        </aside>
    )
}
