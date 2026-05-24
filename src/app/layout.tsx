import type {Metadata} from 'next';
import './globals.css';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { ThemeProvider } from '@/components/theme-provider';
import { TimeTracker } from '@/components/TimeTracker';
import { Toaster } from '@/components/ui/toaster';
import { NetworkStatus } from '@/components/NetworkStatus';
import { EyeProtectManager } from '@/components/EyeProtectManager';
import { NotificationListener } from '@/components/NotificationListener';
import { MessagingManager } from '@/components/MessagingManager';
import { AppSplashScreen } from '@/components/AppSplashScreen';

export const metadata: Metadata = {
  title: 'Viswam Physics | Academy of Excellence',
  description: 'Igniting Minds, Shaping Futures. Elite academic learning platform for competitive excellence.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground" suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <FirebaseClientProvider>
            <AppSplashScreen />
            <TimeTracker />
            <EyeProtectManager />
            <NetworkStatus />
            <NotificationListener />
            <MessagingManager />
            {children}
            <Toaster />
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
