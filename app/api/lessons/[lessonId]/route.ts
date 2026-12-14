import { getLesson } from '@/lib/curriculum';
export async function GET(_req: Request, { params }: { params: Promise<{lessonId:string}> }) { const lesson = getLesson((await params).lessonId); return lesson ? Response.json(lesson) : Response.json({error:'Unknown lesson'}, {status:404}); }
