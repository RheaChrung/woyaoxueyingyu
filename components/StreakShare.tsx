"use client";

import { useEffect, useRef, useState } from "react";
import { StreakMascot } from "@/components/art/Mascots";
import { StreakFlame } from "@/components/art/StreakFlame";
import { streakMilestone } from "@/lib/streakMilestones";
import { streakShareData } from "@/lib/streakShare";

type Platform = "x" | "wechat" | "redbook" | "instagram";

const platforms: { id: Platform; label: string; color: string; href: string }[] = [
  { id: "x", label: "X", color: "#f7e0a7", href: "https://x.com/intent/tweet" },
  { id: "wechat", label: "微信", color: "#abe887", href: "https://weixin.qq.com/" },
  { id: "redbook", label: "小红书", color: "#fa9abc", href: "https://creator.xiaohongshu.com/publish/publish" },
  { id: "instagram", label: "Instagram", color: "#dcaff5", href: "https://www.instagram.com/" },
];

function PlatformIcon({ platform }: { platform: Platform }) {
  return <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {platform === "x" && <path d="M7 6h6l12 20h-6L7 6Zm18 0L7 26" />}
    {platform === "wechat" && <><path d="M19 8a10 8 0 0 0-15 10l-1 4 5-2h5" /><path d="M28 21c1-5-3-8-8-8s-8 3-8 7 4 7 9 7h2l5 2-1-4z" /><path d="M9 12h.1m5 0h.1m3 7h.1m5 0h.1" /></>}
    {platform === "redbook" && <><path d="M16 8q-5-5-12-2v18q7-2 12 2 5-4 12-2V6q-7-3-12 2v18Z" /><path d="M8 11q2-1 5 1m-5 4q3-1 5 1m6-5q3-2 5-1m-5 6q3-2 5-1" /></>}
    {platform === "instagram" && <><rect x="4" y="4" width="24" height="24" rx="7" /><circle cx="16" cy="16" r="6" /><path d="M23 9h.1" /></>}
  </svg>;
}

async function artwork(container: HTMLElement | null) {
  const element = container?.querySelector("img,svg");
  if (!element) return null;
  const source = element instanceof SVGElement
    ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(element))
    : element.getAttribute("src");
  if (!source) return null;
  const image = new Image();
  image.src = source;
  try { await image.decode(); return image; } catch { return null; }
}

async function buildCard(days: number, avatar: HTMLElement | null, flame: HTMLElement | null) {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const marker = streakMilestone(days);
  const [avatarImage, flameImage] = await Promise.all([artwork(avatar), artwork(flame)]);
  ctx.fillStyle = "#fbefd8";
  ctx.fillRect(0, 0, 900, 1080);
  ctx.strokeStyle = "#211915";
  ctx.lineWidth = 10;
  ctx.lineJoin = "round";
  ctx.fillStyle = "#ffd777";
  ctx.beginPath();
  ctx.moveTo(46, 112); ctx.lineTo(852, 61); ctx.lineTo(872, 966); ctx.lineTo(71, 1023); ctx.closePath();
  ctx.fill(); ctx.stroke();
  for (const [i, x] of [124, 220, 700, 772, 814, 147, 745].entries()) {
    ctx.save();
    ctx.translate(x, [335, 455, 325, 555, 419, 727, 752][i]);
    ctx.rotate((i % 2 ? -1 : 1) * 0.35);
    ctx.fillStyle = ["#f480ba", "#a888f5", "#75d69c"][i % 3];
    ctx.fillRect(-13, -21, 26, 42);
    ctx.lineWidth = 5; ctx.strokeRect(-13, -21, 26, 42);
    ctx.restore();
  }
  ctx.fillStyle = "#fff7dd";
  ctx.beginPath(); ctx.ellipse(445, 480, 188, 167, -0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (avatarImage) ctx.drawImage(avatarImage, 300, 335, 289, 289);
  if (flameImage) ctx.drawImage(flameImage, 584, 512, 151, 151);
  ctx.textAlign = "center";
  ctx.fillStyle = "#211915";
  ctx.font = "900 48px sans-serif";
  ctx.fillText("我要学英语", 450, 214);
  ctx.font = "900 100px sans-serif";
  ctx.fillText(`连胜 ${days} 天！`, 450, 810);
  ctx.font = "700 44px sans-serif";
  ctx.fillText(marker?.name ?? "火苗打卡簿", 450, 896);
  ctx.font = "700 31px sans-serif";
  ctx.fillText(streakShareData(days).url, 450, 949);
  return new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
}

export function StreakShare({ days }: { days: number }) {
  const [image, setImage] = useState<{ url: string; file: File }>();
  const [status, setStatus] = useState("");
  const avatarRef = useRef<HTMLDivElement>(null);
  const flameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    let url: string | undefined;
    setImage(undefined);
    setStatus("");
    buildCard(days, avatarRef.current, flameRef.current).then(blob => {
      if (!active || !blob) return;
      url = URL.createObjectURL(blob);
      setImage({ url, file: new File([blob], `streak-${days}.png`, { type: "image/png" }) });
    }).catch(() => { if (active) setStatus("分享图生成失败，再开一次试试。"); });
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [days]);

  const data = streakShareData(days);
  const imageShareData = image && { ...data, files: [image.file] };
  const canShare = !!imageShareData && typeof navigator.share === "function" &&
    navigator.canShare?.(imageShareData) === true;

  function download() {
    if (!image) return;
    const anchor = document.createElement("a");
    anchor.href = image.url;
    anchor.download = image.file.name;
    anchor.click();
  }

  async function shareOnDevice() {
    if (!imageShareData || !canShare) return;
    try {
      await navigator.share(imageShareData);
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      download();
      setStatus("图片已保存，可以从相册或下载里选这张图。");
    }
  }

  return <section className="streak-share" aria-label={`分享 ${days} 天连胜`}>
    <div hidden>
      <div ref={avatarRef}><StreakMascot days={days} /></div>
      <div ref={flameRef}><StreakFlame days={days} /></div>
    </div>
    {image ? <img className="streak-share-image" src={image.url} alt={`${days} 天连胜贺卡`} /> : <p>正在画你的炫耀卡…</p>}
    <div className="streak-share-platforms">
      {platforms.map(platform => {
        const icon = <PlatformIcon platform={platform.id} />;
        const style = { background: platform.color };
        if (platform.id === "wechat" && canShare) return <button key={platform.id} className="streak-share-icon" style={style} type="button" aria-label="打开系统分享，选择微信" title={platform.label} onClick={() => void shareOnDevice()}>{icon}</button>;
        const href = platform.id === "x" ? platform.href + "?" + new URLSearchParams(data) : platform.href;
        return <a key={platform.id} className="streak-share-icon" style={style} href={href} target="_blank" rel="noopener noreferrer" aria-label={`打开 ${platform.label} 分享`} title={platform.label}
          aria-disabled={!image} onClick={event => {
            if (!image) { event.preventDefault(); return; }
            download();
            setStatus("图片已保存，在打开的页面里上传这张图。");
          }}>{icon}</a>;
      })}
    </div>
    <div className="streak-share-actions">
      <button className="ugly-button streak-share-save" type="button" disabled={!image} onClick={download}>保存图片</button>
      {canShare && <button className="ugly-button streak-share-save" type="button" onClick={() => void shareOnDevice()}>发给朋友</button>}
    </div>
    <p role="status">{status}</p>
  </section>;
}
