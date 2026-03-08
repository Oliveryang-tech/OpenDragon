import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'OpenDragon | AI ',
    template: '%s | OpenDragon',
  },
  description:
    'OpenDragon -  + AI，Skill。OpenClaw。',
  keywords: [
    'OpenDragon',
    'AI Agent',
    'Skill System',
    '',
    'OpenClaw',
    'AI ',
    '',
    '',
  ],
  authors: [{ name: 'OpenDragon Team' }],
  generator: 'Next.js',
  // icons: {
  //   icon: '',
  // },
  openGraph: {
    title: 'OpenDragon | AI ',
    description:
      ' + AI，Skill',
    siteName: 'OpenDragon',
    locale: 'zh_CN',
    type: 'website',
  },
  // twitter: {
  //   card: 'summary_large_image',
  //   title: 'OpenDragon | AI ',
  //   description:
  //     ' + AI，Skill',
  // },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.NODE_ENV === 'development';

  return (
    <html lang="en">
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        {children}
      </body>
    </html>
  );
}
