import { TrackCard } from "@/components/TrackCard";
import { BottomNav, CollageHero } from "@/components/Collage";
import { getPath, getTerms } from "@/lib/curriculum";
import { listTracks } from "@/lib/tracks";

export default function TracksPage() {
  const tracks = listTracks();

  return (
    <main className="app-shell">
      <CollageHero />
      <div className="category-banner">专业术语 <span>✦</span> 行业黑话</div>
      <section className="track-grid" aria-label="课程赛道">
        {tracks.map(track => (
          <TrackCard key={track.id} track={track}
            total={getPath(track.id).nodes.filter(node => node.lessonId && !node.locked).length}
            termCount={getTerms(track.id).length} />
        ))}
      </section>
      <BottomNav />
    </main>
  );
}
