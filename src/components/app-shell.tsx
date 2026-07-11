import React from "react";
import Link from "next/link";

export function AppShell({
  children,
  title = "家庭减肥指挥台"
}: {
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <div className="min-h-screen bg-sand">
      <header className="border-b border-stone-200 bg-white/90 backdrop-blur">
        <div
          className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4"
          style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 1rem)" }}
        >
          <h1 className="text-2xl font-semibold text-pine">{title}</h1>
          <nav className="flex gap-4 text-sm text-stone-700">
            <Link href="/">首页</Link>
            <Link href="/record">记录</Link>
            <Link href="/trends">趋势</Link>
            <Link href="/family">家庭</Link>
            <Link href="/plan">计划</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
