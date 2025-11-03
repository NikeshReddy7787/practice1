import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from "@/components/ui/use-toast";

export default function CareerApply() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    db.jobs.get(jobId).then(setJob);
  }, [jobId]);

  async function submit() {
    const name = form.name.trim();
    const email = form.email.trim();
    if (!name || !email) {
      toast({ title: 'Missing info', description: 'Name and email are required', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      const now = new Date().toISOString();
      const candidate = {
        id: `candidate-${crypto.randomUUID?.() || Math.random().toString(36).slice(2)}`,
        name,
        email,
        phone: form.phone || '',
        stage: 'applied',
        jobId,
        createdAt: now,
        updatedAt: now,
      };
      await db.candidates.add(candidate);
      await db.timelineEvents.add({
        id: `evt-${crypto.randomUUID?.() || Math.random().toString(36).slice(2)}`,
        candidateId: candidate.id,
        createdAt: now,
        type: 'applied',
        description: `Applied to job ${jobId}`,
      });
      toast({ title: 'Application submitted', description: 'We received your application.' });
      navigate(`/careers/${jobId}`);
    } catch (e) {
      toast({ title: 'Error', description: 'Failed to submit application', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  }

  if (!job) return <div className="p-6 text-center text-muted-foreground">Job not found</div>;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 p-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Apply to {job.title}</h1>
        <p className="text-sm text-muted-foreground">Fill your details below</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Application</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <label className="text-sm font-medium">Full name</label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">Phone</label>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="flex gap-2 pt-2">
            <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            <Button onClick={submit} disabled={submitting}>{submitting ? 'Submitting...' : 'Submit application'}</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


