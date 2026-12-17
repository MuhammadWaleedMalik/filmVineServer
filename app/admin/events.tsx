'use client';

import { useEffect, useState, type FormEvent } from 'react';

type Event = { id: string; name: string; description: string; location: string; startDate: string; endDate: string };
const empty = { id: '', name: '', description: '', location: '', startDate: '', endDate: '' };

export default function ManageEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [draft, setDraft] = useState<Event>(empty);
  const [message, setMessage] = useState('');

  async function load() {
    const response = await fetch('/api/events');
    if (!response.ok) throw new Error('Could not load events.');
    setEvents((await response.json()).events);
  }

  useEffect(() => { load().catch(() => setMessage('Could not load events.')); }, []);

  async function send(input: Event | { action: 'delete'; id: string }) {
    setMessage('');
    try {
      const response = await fetch('/api/events', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      setDraft(empty);
      await load();
      setMessage('Events updated.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not update events.');
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(draft);
  }

  return <section>
    <h2>Events</h2>
    <ul>{events.map(event => <li key={event.id}>
      {event.name}{' '}
      <button onClick={() => setDraft({ ...event, startDate: event.startDate.slice(0, 10), endDate: event.endDate.slice(0, 10) })}>Edit</button>{' '}
      <button onClick={() => { if (window.confirm('Remove this event?')) void send({ action: 'delete', id: event.id }); }}>Remove</button>
    </li>)}</ul>
    <form onSubmit={submit}>
      <label>Name<input value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} required maxLength={120}/></label>
      <label>Description<textarea value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} required maxLength={3000}/></label>
      <label>Location<input value={draft.location} onChange={event => setDraft({ ...draft, location: event.target.value })} required maxLength={180}/></label>
      <label>Start date<input type="date" value={draft.startDate} onChange={event => setDraft({ ...draft, startDate: event.target.value })} required/></label>
      <label>End date<input type="date" value={draft.endDate} min={draft.startDate} onChange={event => setDraft({ ...draft, endDate: event.target.value })} required/></label>
      <button>{draft.id ? 'Save event' : 'Publish event'}</button>
    </form>
    {message && <p role="status">{message}</p>}
  </section>;
}
