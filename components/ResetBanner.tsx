"use client";

export function ResetBanner({
  onReset,
  onDismiss,
}: {
  onReset: () => void;
  onDismiss: () => void;
}) {
  return (
    <div role="alert" className="ugly-card mx-auto mt-3 flex max-w-md flex-col gap-2 px-4 py-3 text-sm">
      <p className="font-black">本地存档好像坏了，已经回到空进度。要重置存档吗？</p>
      <div className="flex gap-2">
        <button type="button" onClick={onReset} className="ugly-button ugly-button-red flex-1 !min-h-11 !py-2">
          重置进度
        </button>
        <button type="button" onClick={onDismiss} className="ugly-button flex-1 !min-h-11 !py-2 bg-brand-card">
          知道了
        </button>
      </div>
    </div>
  );
}
