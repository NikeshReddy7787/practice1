import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, Briefcase } from 'lucide-react';

export default function Careers() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [tagsFilter, setTagsFilter] = useState('');

  useEffect(() => {
    load();
  }, [search, tagsFilter]);

  async function load() {
    let results = await db.jobs.where('status').equals('active').toArray();
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(j => j.title.toLowerCase().includes(q) || j.tags.some(t => t.toLowerCase().includes(q)));
    }
    if (tagsFilter) {
      const tokens = tagsFilter.toLowerCase().split(',').map(t => t.trim()).filter(Boolean);
      if (tokens.length) results = results.filter(j => tokens.every(t => j.tags.map(x => x.toLowerCase()).includes(t)));
    }
    results.sort((a, b) => a.order - b.order);
    setJobs(results);
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Careers</h1>
        <p className="text-muted-foreground">Explore open roles and apply</p>
      </div>

      <Card>
        <CardHeader>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search title or tags..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <div>
              <Input placeholder="Filter tags: react, remote" value={tagsFilter} onChange={(e) => setTagsFilter(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {jobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Briefcase className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No open roles found</p>
            </div>
          ) : (
            jobs.map((job) => (
              <Card key={job.id} className="border hover:shadow transition cursor-pointer" onClick={() => navigate(`/careers/${job.id}`)}>
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="cursor-pointer min-w-0 flex-1" onClick={() => navigate(`/careers/${job.id}`)}>
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                          <Briefcase className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-lg font-semibold line-clamp-2 md:truncate break-words text-foreground">{job.title}</h3>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {job.tags.map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap sm:mt-0 mt-1">
                      <Button size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/careers/${job.id}`); }} className="whitespace-nowrap">View</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}


