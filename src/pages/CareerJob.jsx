import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from "@/components/ui/use-toast";

export default function CareerJob() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [assessments, setAssessments] = useState([]);

  useEffect(() => {
    load();
  }, [jobId]);

  async function load() {
    const j = await db.jobs.get(jobId);
    setJob(j || null);
    const a = await db.assessments.where('jobId').equals(jobId).toArray();
    setAssessments(a);
  }

  if (!job) return (
    <div className="p-6 text-center text-muted-foreground">Job not found</div>
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">{job.title}</h1>
        <div className="flex flex-wrap gap-2">
          {job.tags.map(t => <Badge key={t} variant="outline">{t}</Badge>)}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>About this role</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground whitespace-pre-line">{job.description || 'No description provided.'}</p>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button asChild>
          <Link to={`/careers/${jobId}/apply`}>Apply</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to={`/careers/${jobId}/assessments`}>View assessments</Link>
        </Button>
      </div>
    </div>
  );
}


