import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "圣诞祝福树 · Christmas Blessing Tree",
  description:
    "把祝福和照片挂上发光的 3D 圣诞树，和 Cody 一起点亮这个冬天。",
  keywords: ["圣诞树", "祝福", "Christmas", "blessing", "photo wall"],
  openGraph: {
    title: "圣诞祝福树 · Christmas Blessing Tree",
    description:
      "把祝福和照片挂上发光的 3D 圣诞树，和 Cody 一起点亮这个冬天。",
    type: "website",
    locale: "zh_CN",
  },
  twitter: {
    card: "summary",
    title: "圣诞祝福树 · Christmas Blessing Tree",
    description:
      "把祝福和照片挂上发光的 3D 圣诞树，和 Cody 一起点亮这个冬天。",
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
