
import type {Metadata} from 'next';
import './globals.css';
import 'katex/dist/katex.min.css';
import { Toaster } from "@/components/ui/toaster"
import { cn } from '@/lib/utils';
import { Inter, Caveat } from 'next/font/google';

export const maxDuration = 300;
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const caveat = Caveat({ subsets: ['latin'], variable: '--font-caveat' });

export const metadata: Metadata = {
  title: 'GlobalVid Insights Pro',
  description: 'AI-powered YouTube intelligence engine with Study Mode and Truth Scores.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn("min-h-screen bg-background font-sans antialiased", inter.variable, caveat.variable)}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
