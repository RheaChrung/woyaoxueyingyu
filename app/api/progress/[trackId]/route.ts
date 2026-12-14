import { readFile, mkdir, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { getTrack } from '@/lib/tracks';
import { inspectProgress } from '@/lib/progress';
import type { TrackId } from '@/lib/types';
export const dynamic = 'force-dynamic';
const directory = () => process.env.PROGRESS_DIR || path.join(process.cwd(), '.local-progress');
// The local file store is shared by every request. On public deployments,
// anonymous progress stays in each browser's existing localStorage.
const browserOnly = () => process.env.VERCEL === '1' || process.env.PROGRESS_BROWSER_ONLY === '1';
async function track(params: Promise<{trackId:string}>) { const id = (await params).trackId as TrackId; return getTrack(id) ? id : null; }
export async function GET(_req: Request, {params}: {params:Promise<{trackId:string}>}) { const id = await track(params); if (!id) return Response.json({error:'Unknown track'}, {status:404}); if (browserOnly()) return Response.json(null, {headers:{'Cache-Control':'no-store'}}); try { const raw = await readFile(path.join(directory(), `${id}.json`), 'utf8'); return new Response(raw, {headers:{'Content-Type':'application/json','Cache-Control':'no-store'}}); } catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return Response.json(null); return Response.json({error:'Storage unavailable'}, {status:500}); } }
export async function PUT(req: Request, {params}: {params:Promise<{trackId:string}>}) { const id = await track(params); if (!id) return Response.json({error:'Unknown track'}, {status:404}); let value; try { value = await req.json(); } catch { return Response.json({error:'Invalid JSON'}, {status:400}); } const storage = {getItem:()=>JSON.stringify(value)} as unknown as Storage; const checked = inspectProgress(id, storage); if (checked.corrupted || !value || typeof value !== 'object' || !Array.isArray(value.completedNodeIds) || typeof value.xp !== 'number' || typeof value.hearts !== 'number' || typeof value.streakCount !== 'number') return Response.json({error:'Invalid progress'}, {status:400}); if (browserOnly()) return Response.json(checked.progress); try { await mkdir(directory(), {recursive:true}); const target = path.join(directory(), `${id}.json`); const temp = `${target}.${crypto.randomUUID()}.tmp`; await writeFile(temp, JSON.stringify(checked.progress)); await rename(temp,target); return Response.json(checked.progress); } catch { return Response.json({error:'Storage unavailable'}, {status:500}); } }
