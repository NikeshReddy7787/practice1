import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function CareerAssessments() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [assessments, setAssessments] = useState([]);

  useEffect(() => {
    async function load() {
      const j = await db.jobs.get(jobId);
      const a = await db.assessments.where('jobId').equals(jobId).toArray();
      setJob(j || null);
      setAssessments(a);
    }
    load();
  }, [jobId]);

  if (!job) return <div className="p-6 text-center text-muted-foreground">Job not found</div>;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Assessments • {job.title}</h1>
        <div className="text-sm text-muted-foreground">Choose an assessment to attempt</div>
      </div>

      {assessments.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">No assessments for this job.</CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {assessments.map((a) => (
            <Card key={a.id}>
              <CardHeader>
                <CardTitle className="text-base">{a.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">{a.description}</div>
                <Button asChild>
                  <Link to={`/careers/${jobId}/assessments/${a.id}`}>Attempt</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}


