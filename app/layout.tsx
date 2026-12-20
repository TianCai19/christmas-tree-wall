import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "大家的圣诞树 · 公开圣诞祝福树",
  description:
    "把祝福和照片挂上发光的 3D 圣诞树，和大家一起点亮这个冬天。",
  keywords: [
    "圣诞树",
    "祝福",
    "公开圣诞树",
    "Christmas",
    "blessing",
    "photo wall",
  ],
  openGraph: {
    title: "大家的圣诞树 · 公开圣诞祝福树",
    description:
      "把祝福和照片挂上发光的 3D 圣诞树，和大家一起点亮这个冬天。",
    type: "website",
    locale: "zh_CN",
  },
  twitter: {
    card: "summary",
    title: "大家的圣诞树 · 公开圣诞祝福树",
    description:
      "把祝福和照片挂上发光的 3D 圣诞树，和大家一起点亮这个冬天。",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050a16",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
