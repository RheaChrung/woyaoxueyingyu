import { listTracks } from '@/lib/tracks';
export async function GET() { return Response.json(listTracks()); }
