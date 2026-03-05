import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'The Startup Blog',
    description: 'Insights, ideas, and stories from the startup world.',
    keywords: 'startup, blog, technology, business, innovation',
    openGraph: {
        title: 'The Startup Blog',
        description: 'Insights, ideas, and stories from the startup world.',
        type: 'website',
    },
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <body className={inter.className}>{children}</body>
        </html>
    )
}
