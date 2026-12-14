import { playLessonStartSound } from "@/lib/answerSound";
import { getLesson, getNode, getTermById } from "@/lib/curriculum";
import { pronounceOnEntry } from "@/lib/pronunciation";

/**
 * In-memory marker for "the user opened this lesson via in-app navigation".
 * A full page load (browser refresh, typed URL) re-evaluates the module, so the
 * marker is gone and the lesson page sends the user back to the path.
 * Not consumed on read, so React StrictMode's double effect run is safe.
 */
let enteredNodeId: string | null = null;

let quietOpening = false;

export function markLessonEntry(nodeId: string, readFirst: boolean | "chime" = true): void {
  enteredNodeId = nodeId;
  quietOpening = readFirst === "chime";
  if (quietOpening) playLessonStartSound();
  if (readFirst !== true) return;
  const lessonId = getNode(nodeId)?.lessonId;
  const item = lessonId ? getLesson(lessonId)?.exercisePlan[0] : undefined;
  const term = item?.kind === "choose_meaning" && item.termId ? getTermById(item.termId) : undefined;
  if (term) pronounceOnEntry(term.en);
}

export function hasLessonEntry(nodeId: string): boolean {
  return enteredNodeId === nodeId;
}

export function hasQuietLessonOpening(nodeId: string) {
  return quietOpening && enteredNodeId === nodeId;
}

export function clearLessonEntry(): void {
  enteredNodeId = null;
  quietOpening = false;
}
