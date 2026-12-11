import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
export const metadata: Metadata = {title: 'QR Studio – Tạo mã QR từ URL', description: 'Tạo và tải mã QR miễn phí ngay trên trình duyệt.'};
export default function RootLayout({children}: {children: ReactNode}) { return <html lang="vi"><body>{children}</body></html>; }
