import { http, delay, HttpResponse } from 'msw';
import { db } from '../db';

function randomDelay() {
  // 200–1200ms
  return 200 + Math.floor(Math.random() * 1000);
}

const WRITE_ERROR_RATE = 0.08; // 5–10%

export const handlers = [
  // Jobs endpoints
  http.get('/api/jobs', async ({ request }) => {
    await delay(randomDelay());
    const url = new URL(request.url);
    const search = (url.searchParams.get('search') || '').toLowerCase();
    const status = url.searchParams.get('status') || 'all';
    const tagsQuery = (url.searchParams.get('tags') || '').toLowerCase();
    const page = Number(url.searchParams.get('page') || '1');
    const pageSize = Number(url.searchParams.get('pageSize') || '10');
    const sort = url.searchParams.get('sort') || 'order:asc';

    let items = await db.jobs.toArray();
    if (search) {
      items = items.filter(j => j.title.toLowerCase().includes(search) || j.tags.some(t => t.toLowerCase().includes(search)));
    }
    if (tagsQuery) {
      const tokens = tagsQuery.split(',').map(t => t.trim()).filter(Boolean);
      if (tokens.length) {
        items = items.filter(j => tokens.every(t => j.tags.map(x => x.toLowerCase()).includes(t)));
      }
    }
    if (status !== 'all') {
      items = items.filter(j => j.status === status);
    }
    // sort e.g. order:asc, createdAt:desc
    const [field, dir] = sort.split(':');
    items.sort((a, b) => {
      const av = a[field] ?? 0;
      const bv = b[field] ?? 0;
      if (av < bv) return dir === 'desc' ? 1 : -1;
      if (av > bv) return dir === 'desc' ? -1 : 1;
      return 0;
    });
    const total = items.length;
    const start = (page - 1) * pageSize;
    const pageItems = items.slice(start, start + pageSize);
    return HttpResponse.json({ data: pageItems, total, page, pageSize });
  }),

  http.get('/api/jobs/:id', async ({ params }) => {
    await delay(randomDelay());
    const job = await db.jobs.get(params.id);
    if (!job) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(job);
  }),

  http.post('/api/jobs', async ({ request }) => {
    await delay(randomDelay());
    if (Math.random() < WRITE_ERROR_RATE) return new HttpResponse(null, { status: 500 });
    const body = await request.json();
    const now = new Date().toISOString();
    const id = body.id || `job-${crypto.randomUUID?.() || Math.random().toString(36).slice(2)}`;
    const order = typeof body.order === 'number' ? body.order : (await db.jobs.count());
    // slug unique check
    if (!body?.title || !body?.slug) return new HttpResponse(null, { status: 400 });
    const existingSlug = await db.jobs.where('slug').equals(body.slug).first();
    if (existingSlug) return new HttpResponse(JSON.stringify({ message: 'Slug must be unique' }), { status: 409 });
    const job = {
      id,
      title: body.title,
      slug: body.slug,
      status: body.status || 'active',
      tags: Array.isArray(body.tags) ? body.tags : [],
      order,
      description: body.description || '',
      createdAt: now,
      updatedAt: now,
    };
    await db.jobs.add(job);
    return HttpResponse.json(job, { status: 201 });
  }),

  http.patch('/api/jobs/:id', async ({ params, request }) => {
    await delay(randomDelay());
    if (Math.random() < WRITE_ERROR_RATE) return new HttpResponse(null, { status: 500 });
    const existing = await db.jobs.get(params.id);
    if (!existing) return new HttpResponse(null, { status: 404 });
    const body = await request.json();
    if (body.slug && body.slug !== existing.slug) {
      const conflict = await db.jobs.where('slug').equals(body.slug).first();
      if (conflict) return new HttpResponse(JSON.stringify({ message: 'Slug must be unique' }), { status: 409 });
    }
    const updated = { ...existing, ...body, updatedAt: new Date().toISOString() };
    await db.jobs.put(updated);
    return HttpResponse.json(updated);
  }),

  http.patch('/api/jobs/:id/archive', async ({ params }) => {
    await delay(randomDelay());
    if (Math.random() < WRITE_ERROR_RATE) return new HttpResponse(null, { status: 500 });
    const existing = await db.jobs.get(params.id);
    if (!existing) return new HttpResponse(null, { status: 404 });
    const updated = { ...existing, status: existing.status === 'active' ? 'archived' : 'active', updatedAt: new Date().toISOString() };
    await db.jobs.put(updated);
    return HttpResponse.json(updated);
  }),

  http.patch('/api/jobs/:id/reorder', async ({ params, request }) => {
    await delay(randomDelay());
    // Reorder payload: { fromOrder, toOrder }
    if (Math.random() < 0.1) return new HttpResponse(null, { status: 500 });
    const body = await request.json();
    const { fromOrder, toOrder } = body || {};
    if (typeof fromOrder !== 'number' || typeof toOrder !== 'number') return new HttpResponse(null, { status: 400 });
    const all = (await db.jobs.toArray()).sort((a, b) => a.order - b.order);
    const idx = all.findIndex(j => j.id === params.id);
    if (idx === -1) return new HttpResponse(null, { status: 404 });
    const [moved] = all.splice(fromOrder, 1);
    all.splice(toOrder, 0, moved);
    await db.transaction('rw', db.jobs, async () => {
      for (let i = 0; i < all.length; i++) {
        await db.jobs.put({ ...all[i], order: i, updatedAt: new Date().toISOString() });
      }
    });
    return HttpResponse.json({ success: true });
  }),

  // Candidates endpoints
  http.get('/api/candidates', async ({ request }) => {
    await delay(randomDelay());
    const url = new URL(request.url);
    const search = (url.searchParams.get('search') || '').toLowerCase();
    const stage = url.searchParams.get('stage') || 'all';
    const page = Number(url.searchParams.get('page') || '1');
    const pageSize = Number(url.searchParams.get('pageSize') || '25');

    let items = await db.candidates.toArray();
    if (stage !== 'all') items = items.filter(c => c.stage === stage);
    if (search) items = items.filter(c => c.name.toLowerCase().includes(search) || c.email.toLowerCase().includes(search));
    const total = items.length;
    const start = (page - 1) * pageSize;
    const pageItems = items.slice(start, start + pageSize);
    return HttpResponse.json({ data: pageItems, total, page, pageSize });
  }),

  http.post('/api/candidates', async ({ request }) => {
    await delay(randomDelay());
    if (Math.random() < WRITE_ERROR_RATE) return new HttpResponse(null, { status: 500 });
    const body = await request.json();
    if (!body?.name || !body?.email || !body?.jobId) return new HttpResponse(null, { status: 400 });
    const now = new Date().toISOString();
    const candidate = {
      id: body.id || `candidate-${crypto.randomUUID?.() || Math.random().toString(36).slice(2)}`,
      name: body.name,
      email: body.email,
      stage: body.stage || 'applied',
      jobId: body.jobId,
      phone: body.phone || '',
      createdAt: now,
      updatedAt: now,
    };
    await db.candidates.add(candidate);
    await db.timelineEvents.add({
      id: `evt-${crypto.randomUUID?.() || Math.random().toString(36).slice(2)}`,
      candidateId: candidate.id,
      createdAt: now,
      type: 'applied',
      description: `Applied to job ${candidate.jobId}`,
    });
    return HttpResponse.json(candidate, { status: 201 });
  }),

  http.get('/api/candidates/:id', async ({ params }) => {
    await delay(randomDelay());
    const candidate = await db.candidates.get(params.id);
    if (!candidate) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(candidate);
  }),

  http.patch('/api/candidates/:id', async ({ params, request }) => {
    await delay(randomDelay());
    if (Math.random() < WRITE_ERROR_RATE) return new HttpResponse(null, { status: 500 });
    const existing = await db.candidates.get(params.id);
    if (!existing) return new HttpResponse(null, { status: 404 });
    const body = await request.json();
    const updated = { ...existing, ...body, updatedAt: new Date().toISOString() };
    await db.candidates.put(updated);
    if (body.stage && body.stage !== existing.stage) {
      await db.timelineEvents.add({
        id: `evt-${crypto.randomUUID?.() || Math.random().toString(36).slice(2)}`,
        candidateId: existing.id,
        createdAt: new Date().toISOString(),
        type: 'stage_change',
        from: existing.stage,
        to: body.stage,
        description: `Moved from ${existing.stage} to ${body.stage}`,
      });
    }
    return HttpResponse.json(updated);
  }),

  http.get('/api/candidates/:id/timeline', async ({ params }) => {
    await delay(randomDelay());
    const events = await db.timelineEvents.where('candidateId').equals(params.id).toArray();
    events.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    return HttpResponse.json(events);
  }),

  // Assessments endpoints
  http.get('/api/assessments/:jobId', async ({ params }) => {
    await delay(randomDelay());
    const items = await db.assessments.where('jobId').equals(params.jobId).toArray();
    return HttpResponse.json(items);
  }),

  http.put('/api/assessments/:jobId', async ({ params, request }) => {
    await delay(randomDelay());
    if (Math.random() < WRITE_ERROR_RATE) return new HttpResponse(null, { status: 500 });
    const body = await request.json();
    // Accept single assessment or array for job
    const now = new Date().toISOString();
    const payload = Array.isArray(body) ? body : [body];
    await db.transaction('rw', db.assessments, async () => {
      for (const a of payload) {
        const item = { ...a, jobId: params.jobId, updatedAt: now, createdAt: a.createdAt || now };
        await db.assessments.put(item);
      }
    });
    const out = await db.assessments.where('jobId').equals(params.jobId).toArray();
    return HttpResponse.json(out);
  }),

  http.post('/api/assessments/:jobId/submit', async ({ params, request }) => {
    await delay(randomDelay());
    // Store response locally
    const body = await request.json();
    if (!body?.assessmentId || !body?.candidateId || !body?.values) return new HttpResponse(null, { status: 400 });
    const resp = {
      id: `resp-${crypto.randomUUID?.() || Math.random().toString(36).slice(2)}`,
      assessmentId: body.assessmentId,
      candidateId: body.candidateId,
      values: body.values,
      createdAt: new Date().toISOString(),
    };
    await db.assessmentResponses.add(resp);
    return HttpResponse.json(resp, { status: 201 });
  }),
];
