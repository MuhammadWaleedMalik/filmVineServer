import { ObjectId } from 'mongodb';
import { database } from './site-backend';

type Event = {
  name: string;
  description: string;
  location: string;
  startDate: Date;
  endDate: Date;
  contactEmail?: string;
  createdAt: Date;
  updatedAt: Date;
};

async function events() {
  return (await database()).collection<Event>('festivals');
}

export async function listEvents() {
  const rows = await (await events()).find({}, { projection: { contactEmail: 0 } }).sort({ startDate: 1 }).limit(100).toArray();
  return rows.map(row => ({
    id: row._id.toHexString(), name: row.name, description: row.description,
    location: row.location, startDate: row.startDate.toISOString(), endDate: row.endDate.toISOString(),
  }));
}

export async function saveEvent(input: Record<string, unknown>) {
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const description = typeof input.description === 'string' ? input.description.trim() : '';
  const location = typeof input.location === 'string' ? input.location.trim() : '';
  const startDate = typeof input.startDate === 'string' ? new Date(input.startDate) : new Date(NaN);
  const endDate = typeof input.endDate === 'string' ? new Date(input.endDate) : new Date(NaN);
  if (!name || name.length > 120 || !description || description.length > 3000 || !location || location.length > 180 ||
      !Number.isFinite(startDate.valueOf()) || !Number.isFinite(endDate.valueOf()) || endDate < startDate) return false;
  const now = new Date();
  const collection = await events();
  const fields = { name, description, location, startDate, endDate, contactEmail: 'micronanofabsoft@info.com', updatedAt: now };
  if (typeof input.id === 'string' && input.id) {
    if (!ObjectId.isValid(input.id)) return false;
    return (await collection.updateOne({ _id: new ObjectId(input.id) }, { $set: fields })).matchedCount === 1;
  }
  await collection.insertOne({ ...fields, createdAt: now });
  return true;
}

export async function deleteEvent(id: string) {
  if (!ObjectId.isValid(id)) return false;
  return (await (await events()).deleteOne({ _id: new ObjectId(id) })).deletedCount === 1;
}
