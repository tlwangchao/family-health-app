"use client";

import React, { useEffect, useState } from "react";

const DISMISS_KEY = "family-weight-loss-install-guide-dismissed";

type NavigatorWithStandalone = Navigator & {
  standalone?: boolean;
};

function detectIos() {
  if (typeof navigator === "undefined") {
    return false;
  }

  return /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function detectStandalone() {
  if (typeof window === "undefined") {
    return false;
  }

  const mediaMatches =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(display-mode: standalone)").matches
      : false;

  return mediaMatches || (window.navigator as NavigatorWithStandalone).standalone === true;
}

export function InstallEntryCard() {
  const [isStandalone, setIsStandalone] = useState(false);
  const [isDismissed, setIsDismissed] = useState(true);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    const nextStandalone = detectStandalone();
    const nextDismissed = window.localStorage.getItem(DISMISS_KEY) === "1";

    setIsStandalone(nextStandalone);
    setIsDismissed(nextDismissed);
    setIsIos(detectIos());
  }, []);

  if (isStandalone) {
    return (
      <section className="rounded-3xl bg-gradient-to-r from-pine to-emerald-700 px-5 py-5 text-white shadow-sm">
        <p className="text-xs uppercase tracking-[0.24em] text-white/70">减脂家</p>
        <h2 className="mt-2 text-2xl font-semibold">从手机首页打开，今天继续把节奏稳住</h2>
        <p className="mt-2 text-sm text-white/80">
          现在已经是 App 模式，记录、计划和家庭互动都会更顺手。
        </p>
      </section>
    );
  }

  if (isDismissed) {
    return null;
  }

  return (
    <section className="rounded-3xl border border-emerald-200 bg-emerald-50 px-5 py-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-emerald-700">安装到手机</p>
          <h2 className="mt-2 text-2xl font-semibold text-stone-900">把“减脂家”放到手机首页</h2>
          <p className="mt-2 text-sm text-stone-600">
            {isIos
              ? "iPhone：用 Safari 打开后，点分享，再点“添加到主屏幕”。"
              : "安卓：用 Chrome 打开后，点右上角菜单，再点“添加到主屏幕”或“安装应用”。"}
          </p>
          <p className="mt-2 text-sm text-stone-600">
            安装后图标名称会显示为“减脂家”，下次直接点图标就能进入。
          </p>
        </div>
        <button
          type="button"
          className="rounded-full border border-emerald-300 px-3 py-1 text-sm font-medium text-emerald-800"
          onClick={() => {
            window.localStorage.setItem(DISMISS_KEY, "1");
            setIsDismissed(true);
          }}
        >
          我知道了
        </button>
      </div>
    </section>
  );
}
