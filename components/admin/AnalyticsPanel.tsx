'use client'

import { useState } from 'react'
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { format, subDays, parseISO, isAfter } from 'date-fns'
import { createClient } from '@/lib/supabase/client'
import toast, { Toaster } from 'react-hot-toast'

interface Props {
    data: {
        adsense: any[]
        pageViews: any[]
        topPosts: any[]
    }
}

export default function AnalyticsPanel({ data }: Props) {
    const [tab, setTab] = useState<'overview' | 'adsense' | 'add'>('overview')
    const [adsenseData, setAdsenseData] = useState(data.adsense)
    const [newEntry, setNewEntry] = useState({ date: '', impressions: '', clicks: '', earnings: '', rpm: '' })
    const [saving, setSaving] = useState(false)

    // Process page views per day
    const last30Days = Array.from({ length: 30 }, (_, i) => {
        const d = subDays(new Date(), 29 - i)
        return { date: format(d, 'MMM d'), fullDate: d, views: 0 }
    })

    data.pageViews.forEach(view => {
        const viewDate = parseISO(view.viewed_at)
        const dayEntry = last30Days.find(d =>
            format(d.fullDate, 'yyyy-MM-dd') === format(viewDate, 'yyyy-MM-dd')
        )
        if (dayEntry) dayEntry.views++
    })

    const totalViews30d = last30Days.reduce((sum, d) => sum + d.views, 0)
    const totalEarnings = adsenseData.reduce((sum, d) => sum + (d.earnings || 0), 0)
    const totalClicks = adsenseData.reduce((sum, d) => sum + (d.clicks || 0), 0)
    const totalImpressions = adsenseData.reduce((sum, d) => sum + (d.impressions || 0), 0)

    const handleAddAdsense = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newEntry.date) { toast.error('Date is required'); return }
        setSaving(true)
        const supabase = createClient()
        const entry = {
            date: newEntry.date,
            impressions: parseInt(newEntry.impressions) || 0,
            clicks: parseInt(newEntry.clicks) || 0,
            earnings: parseFloat(newEntry.earnings) || 0,
            ctr: newEntry.clicks && newEntry.impressions
                ? (parseInt(newEntry.clicks) / parseInt(newEntry.impressions) * 100)
                : 0,
            rpm: parseFloat(newEntry.rpm) || 0,
        }

        const { data: inserted, error } = await supabase
            .from('adsense_reports')
            .upsert([entry], { onConflict: 'date' })
            .select()

        if (error) {
            toast.error('Error saving data: ' + error.message)
        } else {
            setAdsenseData(prev => {
                const filtered = prev.filter(d => d.date !== newEntry.date)
                return [...filtered, ...(inserted || [])].sort((a, b) => a.date.localeCompare(b.date))
            })
            toast.success('AdSense data saved!')
            setNewEntry({ date: '', impressions: '', clicks: '', earnings: '', rpm: '' })
        }
        setSaving(false)
    }

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'adsense', label: 'AdSense' },
        { id: 'add', label: '+ Add Data' },
    ]

    return (
        <div>
            <Toaster position="top-right" toastOptions={{
                style: { background: '#1a1a2e', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.1)' },
            }} />

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {[
                    { label: '30-Day Page Views', value: totalViews30d.toLocaleString(), icon: '👁️', color: 'text-indigo-400' },
                    { label: 'Total Earnings', value: `$${totalEarnings.toFixed(2)}`, icon: '💰', color: 'text-green-400' },
                    { label: 'Total Clicks', value: totalClicks.toLocaleString(), icon: '🖱️', color: 'text-blue-400' },
                    { label: 'Total Impressions', value: totalImpressions.toLocaleString(), icon: '📊', color: 'text-purple-400' },
                ].map((stat, i) => (
                    <div key={i} className="glass rounded-2xl p-5 border border-white/10">
                        <div className="text-2xl mb-1">{stat.icon}</div>
                        <div className={`text-xl font-bold ${stat.color}`}>{stat.value}</div>
                        <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-6 glass rounded-xl p-1 w-fit border border-white/10">
                {tabs.map(t => (
                    <button
                        key={t.id}
                        onClick={() => setTab(t.id as any)}
                        className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {tab === 'overview' && (
                <div className="space-y-6">
                    {/* Page Views Chart */}
                    <div className="glass rounded-2xl p-6 border border-white/10">
                        <h2 className="text-lg font-semibold text-white mb-4">Page Views (Last 30 Days)</h2>
                        <ResponsiveContainer width="100%" height={250}>
                            <AreaChart data={last30Days}>
                                <defs>
                                    <linearGradient id="viewsGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} interval={4} />
                                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#e2e8f0' }} />
                                <Area type="monotone" dataKey="views" stroke="#8b5cf6" strokeWidth={2} fill="url(#viewsGradient)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Top Posts */}
                    <div className="glass rounded-2xl p-6 border border-white/10">
                        <h2 className="text-lg font-semibold text-white mb-4">Top Posts by Views</h2>
                        {data.topPosts.length === 0 ? (
                            <p className="text-slate-400 text-sm">No posts yet.</p>
                        ) : (
                            <div className="space-y-3">
                                {data.topPosts.map((post: any, i: number) => (
                                    <div key={post.id} className="flex items-center gap-4">
                                        <div className="w-8 h-8 rounded-lg bg-indigo-600/20 flex items-center justify-center text-indigo-400 text-sm font-bold shrink-0">
                                            {i + 1}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-white truncate">{post.title}</p>
                                            <p className="text-xs text-slate-500">/{post.slug}</p>
                                        </div>
                                        <div className="text-sm font-semibold text-indigo-400">
                                            {(post.views || 0).toLocaleString()}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {tab === 'adsense' && (
                <div className="space-y-6">
                    {adsenseData.length === 0 ? (
                        <div className="glass rounded-2xl p-10 border border-white/10 text-center">
                            <p className="text-slate-400">No AdSense data yet. Add data using the "+ Add Data" tab.</p>
                        </div>
                    ) : (
                        <>
                            <div className="glass rounded-2xl p-6 border border-white/10">
                                <h2 className="text-lg font-semibold text-white mb-4">Daily Earnings</h2>
                                <ResponsiveContainer width="100%" height={250}>
                                    <BarChart data={adsenseData.slice(-30)}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                        <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                                        <Tooltip
                                            contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#e2e8f0' }}
                                            formatter={(value: any) => [`$${Number(value).toFixed(4)}`, 'Earnings']}
                                        />
                                        <Bar dataKey="earnings" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="glass rounded-2xl border border-white/10 overflow-hidden">
                                <div className="px-6 py-4 border-b border-white/10">
                                    <h2 className="font-semibold text-white">AdSense Report Data</h2>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-white/10">
                                                {['Date', 'Impressions', 'Clicks', 'CTR', 'Earnings', 'RPM'].map(h => (
                                                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase">{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {[...adsenseData].reverse().map(row => (
                                                <tr key={row.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                                                    <td className="px-5 py-3 text-slate-300">{row.date}</td>
                                                    <td className="px-5 py-3 text-slate-300">{(row.impressions || 0).toLocaleString()}</td>
                                                    <td className="px-5 py-3 text-slate-300">{(row.clicks || 0).toLocaleString()}</td>
                                                    <td className="px-5 py-3 text-slate-300">{(row.ctr || 0).toFixed(2)}%</td>
                                                    <td className="px-5 py-3 text-green-400 font-medium">${(row.earnings || 0).toFixed(4)}</td>
                                                    <td className="px-5 py-3 text-slate-300">${(row.rpm || 0).toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}

            {tab === 'add' && (
                <div className="glass rounded-2xl p-6 border border-white/10 max-w-lg">
                    <h2 className="text-lg font-semibold text-white mb-6">Add AdSense Data</h2>
                    <form onSubmit={handleAddAdsense} className="space-y-4">
                        {[
                            { key: 'date', label: 'Date', type: 'date', required: true },
                            { key: 'impressions', label: 'Impressions', type: 'number', placeholder: '0' },
                            { key: 'clicks', label: 'Clicks', type: 'number', placeholder: '0' },
                            { key: 'earnings', label: 'Earnings ($)', type: 'number', step: '0.0001', placeholder: '0.0000' },
                            { key: 'rpm', label: 'RPM ($)', type: 'number', step: '0.01', placeholder: '0.00' },
                        ].map(field => (
                            <div key={field.key}>
                                <label className="block text-sm text-slate-400 mb-1.5">{field.label}{field.required && ' *'}</label>
                                <input
                                    type={field.type}
                                    value={(newEntry as any)[field.key]}
                                    onChange={e => setNewEntry(prev => ({ ...prev, [field.key]: e.target.value }))}
                                    placeholder={field.placeholder}
                                    required={field.required}
                                    step={field.step}
                                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                                />
                            </div>
                        ))}
                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-all disabled:opacity-50"
                        >
                            {saving ? 'Saving...' : 'Save AdSense Data'}
                        </button>
                    </form>
                </div>
            )}
        </div>
    )
}
