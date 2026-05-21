import type { Metadata } from "next";
import { Theme } from "@radix-ui/themes";
import { BottomNav } from "@/components/bottom-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quiz Builder",
  description: "Create and manage custom quizzes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Theme
          accentColor="teal"
          appearance="dark"
          grayColor="slate"
          radius="large"
          scaling="105%"
        >
          <div className="min-h-screen text-zinc-50">
            {children}
            <BottomNav />
          </div>
        </Theme>
      </body>
    </html>
  );
}
