import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RuntimeForm } from '@/components/assessments/RuntimeForm';
import { toast } from "@/components/ui/use-toast";

export default function CareerAssessmentAttempt() {
  const { jobId, assessmentId } = useParams();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(null);

  useEffect(() => {
    db.assessments.get(assessmentId).then(setAssessment);
  }, [assessmentId]);

  async function submit(values) {
    const resp = {
      id: `resp-${crypto.randomUUID?.() || Math.random().toString(36).slice(2)}`,
      assessmentId,
      candidateId: 'public-candidate',
      values,
      createdAt: new Date().toISOString(),
    };
    await db.assessmentResponses.add(resp);
    toast({ title: 'Submitted', description: 'Your responses were saved locally.' });
    navigate(`/careers/${jobId}/assessments`);
  }

  if (!assessment) return <div className="p-6 text-center text-muted-foreground">Assessment not found</div>;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">{assessment.title}</h1>
        <div className="text-sm text-muted-foreground">{assessment.description}</div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Attempt Assessment</CardTitle>
        </CardHeader>
        <CardContent>
          <RuntimeForm assessment={assessment} onSubmit={submit} />
        </CardContent>
      </Card>
    </div>
  );
}


