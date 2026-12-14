// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { GET as tracks } from '@/app/api/tracks/route';
import { GET as getProgress, PUT as putProgress } from '@/app/api/progress/[trackId]/route';
import { GET as pathGet } from '@/app/api/tracks/[trackId]/path/route';
import { GET as termsGet } from '@/app/api/tracks/[trackId]/terms/route';
import { GET as lessonGet } from '@/app/api/lessons/[lessonId]/route';
import { emptyProgress } from '@/lib/progress';
let dir: string;
beforeAll(async () => { dir = await mkdtemp(path.join(tmpdir(),'learn-api-')); process.env.PROGRESS_DIR = dir; });
afterAll(async () => { delete process.env.PROGRESS_DIR; await rm(dir,{recursive:true,force:true}); });
describe('API', () => {
 it('reads tracks', async () => { const res = await tracks(); expect((await res.json()).some((t: {id:string}) => t.id === 'crypto')).toBe(true); });
 it('reads path, terms and lesson', async () => { const params = Promise.resolve({trackId:'crypto'}); const pathRes = await pathGet(new Request('http://localhost'), {params}); const data = await pathRes.json(); expect(data.nodes.length).toBeGreaterThan(0); const termsRes = await termsGet(new Request('http://localhost'), {params}); expect((await termsRes.json()).length).toBeGreaterThan(0); const lessonRes = await lessonGet(new Request('http://localhost'), {params:Promise.resolve({lessonId:'lesson-01'})}); expect((await lessonRes.json()).id).toBe('lesson-01'); });
 it('persists and retrieves progress, rejecting malformed writes', async () => { const params = Promise.resolve({trackId:'crypto'}); const p = {...emptyProgress('crypto'), xp:42, completedNodeIds:['node-1']}; const put = await putProgress(new Request('http://localhost/api/progress/crypto',{method:'PUT',body:JSON.stringify(p)}),{params}); expect(put.status).toBe(200); const get = await getProgress(new Request('http://localhost/api/progress/crypto'),{params}); expect(await get.json()).toEqual(p); const bad = await putProgress(new Request('http://localhost/api/progress/crypto',{method:'PUT',body:'{}'}),{params}); expect(bad.status).toBe(400); });
});
