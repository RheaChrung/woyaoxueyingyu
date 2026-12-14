"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BottomNav, CollageHero } from "@/components/Collage";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { autoReadEnabled, previewVoice, selectedAvatar, selectedMode, selectMode, setAutoReadEnabled, stopPronunciation } from "@/lib/pronunciation";
import { VOICE_MODES, type VoiceMode } from "@/lib/voiceModes";

export default function SettingsPage() {
  const [mode, setMode] = useState<VoiceMode>("avatar");
  const [avatar, setAvatar] = useState(0);
  const [automatic, setAutomatic] = useState(true);

  useEffect(() => {
    setMode(selectedMode());
    setAvatar(selectedAvatar());
    setAutomatic(autoReadEnabled());
    return stopPronunciation;
  }, []);

  return <main className="app-shell">
    <CollageHero />
    <div className="side-page">
      <h2 className="side-page-title">声音设置</h2>
      <div className="paper-panel voice-companion">
        <button type="button" aria-label="试听当前头像" onClick={() => previewVoice("avatar", avatar)}><ProfileAvatar index={avatar} /></button>
        <div><b>谁陪你学，谁来读词</b><p>点头像听它说「I want to study English!」。保存头像后，「跟着头像变」会让它读所有英文词。</p><Link className="map-jump" href="/profile">去换小搭子 →</Link></div>
      </div>
      <fieldset className="paper-panel voice-options">
        <legend className="input-label">读词嗓音</legend>
        {VOICE_MODES.map(item => <div key={item.id} className="voice-option">
          <label><input type="radio" name="voice-mode" checked={item.id === mode} onChange={() => { selectMode(item.id); setMode(item.id); }} />
            <span><b>{item.label}</b><small>{item.detail}</small></span>
          </label>
          <button className="ugly-button" type="button" aria-label={"试听" + item.label} onClick={() => previewVoice(item.id, avatar)}>试听</button>
        </div>)}
      </fieldset>
      <label className="paper-panel voice-auto"><input type="checkbox" checked={automatic} onChange={event => {
        setAutomatic(event.target.checked);
        setAutoReadEnabled(event.target.checked);
        if (!event.target.checked) stopPronunciation();
      }}/> 自动朗读题干里的英文词</label>
    </div>
    <BottomNav />
  </main>;
}
