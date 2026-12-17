import { NextRequest, NextResponse } from 'next/server';
import { deleteEvent, listEvents, saveEvent } from '@/lib/events';
import { sessionUser } from '@/lib/site-backend';

const response = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export async function GET() {
  try {
    return response({ events: await listEvents() });
  } catch {
    return response({ error: 'Events are temporarily unavailable.' }, 503);
  }
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get('origin');
    if (origin && new URL(origin).host !== (request.headers.get('host') || request.nextUrl.host)) {
      return response({ error: 'Origin rejected.' }, 403);
    }
    const user = await sessionUser(request.cookies.get('domain_session_micronanofabsoft_net')?.value);
    if (user?.role !== 'admin') return response({ error: 'Administrator access required.' }, 403);
    const input = await request.json().catch(() => null);
    if (!input || typeof input !== 'object') return response({ error: 'Invalid event.' }, 400);
    if (input.action === 'delete') {
      const deleted = typeof input.id === 'string' && await deleteEvent(input.id);
      return deleted ? response({ ok: true }) : response({ error: 'Event unavailable.' }, 404);
    }
    return await saveEvent(input) ? response({ ok: true }) : response({ error: 'Invalid event.' }, 400);
  } catch {
    return response({ error: 'Could not save the event.' }, 503);
  }
}
