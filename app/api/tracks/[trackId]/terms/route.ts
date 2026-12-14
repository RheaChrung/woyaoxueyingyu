import { getTerms } from '@/lib/curriculum';
import { getTrack } from '@/lib/tracks';
import type { TrackId } from '@/lib/types';
export async function GET(_req: Request, { params }: { params: Promise<{trackId:string}> }) { const {trackId} = await params; if (!getTrack(trackId as TrackId)) return Response.json({error:'Unknown track'}, {status:404}); return Response.json(getTerms(trackId as TrackId)); }
