
'use client';
import ManageEvents from './admin/events';

import { useEffect, useState, type FormEvent } from 'react';

type User = {name: string; email: string; role: string};
const api = '/api/site/';

export function SiteAnnouncement() {
  const [announcement, setAnnouncement] = useState<{title: string; body: string} | null>(null);
  useEffect(() => {
    fetch(api + 'announcement').then((result) => result.json()).then((data) => setAnnouncement(data.announcement ?? null)).catch(() => {});
  }, []);
  if (!announcement) return null;
  return <aside className="domain-announcement"><strong>{announcement.title}</strong><p>{announcement.body}</p></aside>;
}

export default function Account({admin = false, initialSignup = false}: {admin?: boolean; initialSignup?: boolean}) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [signingUp, setSigningUp] = useState(initialSignup);
  const [message, setMessage] = useState('');
  const [announcement, setAnnouncement] = useState({title: '', body: ''});

  useEffect(() => {
    fetch(api + 'session').then((result) => result.json())
      .then((data) => setUser(data.user ?? null))
      .catch(() => setMessage('Could not check the session.'))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!admin || user?.role !== 'admin') return;
    fetch(api + 'announcement').then((result) => result.json())
      .then((data) => { if (data.announcement) setAnnouncement(data.announcement); })
      .catch(() => setMessage('Could not load the announcement.'));
  }, [admin, user]);

  async function submit(event: FormEvent<HTMLFormElement>, operation: string) {
    event.preventDefault();
    setMessage('');
    try {
      const result = await fetch(api + operation, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
      });
      const data = await result.json();
      if (!result.ok) return setMessage(data.error || 'Request failed.');
      if (operation === 'announcement') setMessage('Announcement saved.');
      else setUser(data.user ?? null);
    } catch {
      setMessage('Could not connect to the server.');
    }
  }

  return <main className="domain-account">
    <a href="/">← Home</a>
    <h1>{admin ? 'Administration' : 'Account'}</h1>
    {!ready ? <p>Checking session…</p> : user ? <>
      <p>Signed in as {user.name}</p>
      {admin && user.role === 'admin' ? <form onSubmit={(event) => submit(event, 'announcement')}>
        <h2>Site announcement</h2>
        <label>Title<input name="title" value={announcement.title} onChange={(event) => setAnnouncement({...announcement, title: event.target.value})} maxLength={120}/></label>
        <label>Message<textarea name="body" value={announcement.body} onChange={(event) => setAnnouncement({...announcement, body: event.target.value})} maxLength={2000}/></label>
        <button>Save announcement</button>
      </form> : admin ? <p>Administrator access required.</p> : user.role === 'admin' ? <p><a href="/admin">Open administration</a></p> : null}
      {admin && user.role === 'admin' && <><ManageUsers /><ManageEvents /></>}
      <form onSubmit={(event) => submit(event, 'logout')}><button>Sign out</button></form>
    </> : <>
      <form onSubmit={(event) => submit(event, signingUp ? 'signup' : 'login')}>
        {signingUp && <label>Name<input name="name" autoComplete="name" required maxLength={100}/></label>}
        <label>Email<input name="email" type="email" autoComplete="username" required/></label>
        <label>Password<input name="password" type="password" autoComplete={signingUp ? 'new-password' : 'current-password'} required/></label>
        <button>{signingUp ? 'Create account' : 'Sign in'}</button>
      </form>
      {!admin && <button type="button" onClick={() => setSigningUp(!signingUp)}>{signingUp ? 'Use an existing account' : 'Create an account'}</button>}
    </>}
    {message && <p role="status">{message}</p>}
  </main>;
}

type ManagedUser = {email: string; name: string; suspended: boolean};

function ManageUsers() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  async function load(after: string | null = null) {
    try {
      const query = after ? '?after=' + encodeURIComponent(after) : '';
      const result = await fetch(api + 'users' + query);
      if (!result.ok) throw new Error('Could not load user accounts.');
      const data = await result.json();
      setUsers(previous => after ? [...previous, ...data.users] : data.users);
      setCursor(data.next);
    } catch {
      setFeedback('Could not load user accounts.');
    }
  }

  useEffect(() => { void load(); }, []);

  async function change(user: ManagedUser) {
    setFeedback('');
    try {
      const suspended = !user.suspended;
      const result = await fetch(api + 'users', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email: user.email, suspended}),
      });
      if (!result.ok) throw new Error('Could not change this account.');
      setUsers(previous => previous.map(row => row.email === user.email ? {...row, suspended} : row));
      setFeedback(suspended ? 'Account suspended.' : 'Account reactivated.');
    } catch {
      setFeedback('Could not change this account.');
    }
  }

  return <section>
    <h2>User accounts</h2>
    {users.length === 0 ? <p>No user accounts.</p> : <ul>{users.map(user => <li key={user.email}>
      <strong>{user.name}</strong> <span>{user.email}</span> <span>{user.suspended ? 'Suspended' : 'Active'}</span>{' '}
      <button onClick={() => change(user)}>{user.suspended ? 'Reactivate' : 'Suspend'}</button>
    </li>)}</ul>}
    {cursor && <button onClick={() => load(cursor)}>Load more</button>}
    {feedback && <p role="status">{feedback}</p>}
  </section>;
}
