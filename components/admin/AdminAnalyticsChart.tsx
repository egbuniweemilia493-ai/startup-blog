'use client'

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'

interface AdSenseData {
    date: string
    earnings: number
    clicks: number
    impressions: number
}

export default function AdminAnalyticsChart({ data }: { data: AdSenseData[] }) {
    const chartData = data.map(d => ({
        ...d,
        label: format(new Date(d.date), 'MMM d'),
        earnings: Number(d.earnings || 0),
    }))

    if (chartData.length === 0) {
        return (
            <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
                No AdSense data yet. Add data via the Analytics page.
            </div>
        )
    }

    return (
        <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
                <defs>
                    <linearGradient id="earningsGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                <Tooltip
                    contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#e2e8f0' }}
                    formatter={(value: any) => [`$${Number(value).toFixed(4)}`, 'Earnings']}
                />
                <Area type="monotone" dataKey="earnings" stroke="#6366f1" strokeWidth={2} fill="url(#earningsGradient)" />
            </AreaChart>
        </ResponsiveContainer>
    )
}
