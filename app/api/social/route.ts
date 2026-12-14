import { createHash, randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { AVATARS } from "@/lib/avatarCatalog";

export const dynamic = "force-dynamic";
const directory = () => {
  const base = process.env.VERCEL === "1" ? tmpdir() : process.cwd();
  return path.join(process.env.PROGRESS_DIR || path.join(base, ".local-progress"), "social");
};
const codePattern = /^[A-F0-9]{12}$/;

interface Profile {
  code: string;
  name: string;
  avatar: number;
  xp: number;
  activity?: { date: string; lessons: number };
}

function identity(request: Request) {
  const token = request.headers.get("x-profile-token") ?? "";
  return /^[a-f0-9]{36}$/i.test(token)
    ? createHash("sha256").update(token).digest("hex").slice(0, 12).toUpperCase()
    : null;
}

async function readProfile(code: string): Promise<Profile | null> {
  try {
    return JSON.parse(await readFile(path.join(directory(), code + ".json"), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

async function board(code: string, query = "") {
  const me = await readProfile(code);
  if (!me) return { me: null, friends: [], following: [], followers: [], results: [], interactions: [] };
  const files = await readdir(directory());
  const following = new Set<string>();
  const followers = new Set<string>();
  for (const file of files) {
    const match = /^([A-F0-9]{12})-([A-F0-9]{12})\.(friend|follow)$/.exec(file);
    if (!match) continue;
    const [, from, to, kind] = match;
    if (from === code) {
      following.add(to);
      if (kind === "friend") followers.add(to);
    }
    if (to === code) {
      followers.add(from);
      if (kind === "friend") following.add(from);
    }
  }
  const resolveProfiles = async (ids: Iterable<string>) =>
    (await Promise.all([...ids].map(readProfile))).filter((profile): profile is Profile => profile !== null);
  const needle = query.normalize("NFKC").toLowerCase();
  let results: Profile[] = [];
  if (codePattern.test(needle.toUpperCase())) {
    const profile = await readProfile(needle.toUpperCase());
    if (profile && profile.code !== code) results = [profile];
  }
  if (needle && !results.length) {
    const candidates = await resolveProfiles(files.filter(file => /^[A-F0-9]{12}\.json$/.test(file))
      .map(file => file.slice(0, -5)).filter(id => id !== code));
    results = candidates.filter(profile => profile.name.normalize("NFKC").toLowerCase().includes(needle))
      .sort((a, b) => a.name.localeCompare(b.name) || a.code.localeCompare(b.code)).slice(0, 20);
  }
  const interactions = files.flatMap(file => {
    const event = /^(\d{4}-\d{2}-\d{2})-([A-F0-9]{12})-([A-F0-9]{12})\.(like|cheer|team)$/.exec(file);
    if (!event) return [];
    const [, day, from, to, kind] = event;
    const other = from === code ? to : to === code ? from : "";
    return following.has(other) && followers.has(other) ? [{ day, from, to, kind }] : [];
  });
  return { me, interactions, friends: await resolveProfiles([...following].filter(id => followers.has(id))),
    following: [...following], followers: await resolveProfiles(followers), results };
}

export async function GET(request: Request) {
  const code = identity(request);
  if (!code) return Response.json({ error: "缺少个人凭证" }, { status: 400 });
  const query = new URL(request.url).searchParams.get("q")?.trim().slice(0, 40);
  return Response.json(await board(code, query), { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  const code = identity(request);
  const value = await request.json().catch(() => null);
  if (!code || !value || typeof value.name !== "string" ||
    value.name.trim().length < 1 || value.name.trim().length > 20 ||
    !Number.isInteger(value.avatar) || value.avatar < 0 || value.avatar >= AVATARS.length ||
    !Number.isSafeInteger(value.xp) || value.xp < 0) {
    return Response.json({ error: "请检查昵称、头像和 XP" }, { status: 400 });
  }
  await mkdir(directory(), { recursive: true });
  const target = path.join(directory(), code + ".json");
  const temp = target + "." + randomUUID() + ".tmp";
  const activity = value.activity && typeof value.activity.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.activity.date) &&
    Number.isSafeInteger(value.activity.lessons) && value.activity.lessons >= 0
    ? { date: value.activity.date, lessons: value.activity.lessons } : (await readProfile(code))?.activity;
  await writeFile(temp, JSON.stringify({ code, name: value.name.trim(), avatar: value.avatar, xp: value.xp, activity }));
  await rename(temp, target);
  return Response.json(await board(code));
}

export async function POST(request: Request) {
  const code = identity(request);
  const value = await request.json().catch(() => null);
  const friend = typeof value?.code === "string" ? value.code.trim().toUpperCase() : "";
  if (!code || !codePattern.test(friend) || friend === code) {
    return Response.json({ error: "请选择要关注的学员" }, { status: 400 });
  }
  if (!await readProfile(code) || !await readProfile(friend)) {
    return Response.json({ error: "找不到这位学员，或你还没有创建档案" }, { status: 404 });
  }
  const action = value.action ?? "follow";
  if (!["follow", "like", "cheer", "team"].includes(action)) return Response.json({ error: "未知互动" }, { status: 400 });
  let connection = code + "-" + friend + ".follow";
  if (action !== "follow") {
    const current = await board(code);
    if (!current.friends.some(profile => profile.code === friend)) {
      return Response.json({ error: "互相关注后才能互动" }, { status: 403 });
    }
    const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" }).format(new Date());
    connection = day + "-" + code + "-" + friend + "." + action;
  }
  await writeFile(path.join(directory(), connection), "");
  return Response.json(await board(code));
}
