import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'TCules UX Studio — Meeting Intelligence', description: 'Turn conversations into accountable action.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
