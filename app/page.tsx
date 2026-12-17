import { connection } from 'next/server';
import { listEvents } from '@/lib/events';

export default async function EventsPage() {
  await connection();
  const events = await listEvents();
  return <main className="events">
    <nav><strong>micronanofabsoft.net</strong><a href="/account">Account</a><a href="/admin">Administration</a></nav>
    <h1>Events</h1>
    {events.length ? <div className="events-grid">{events.map(event => (
      <article key={event.id}>
        <time dateTime={event.startDate}>{event.startDate.slice(0, 10)}</time>
        <h2>{event.name}</h2>
        <p>{event.location}</p>
        <p>{event.description}</p>
      </article>
    ))}</div> : <p>No events have been published.</p>}
  </main>;
}
