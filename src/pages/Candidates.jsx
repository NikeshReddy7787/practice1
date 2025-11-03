import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, Mail, Phone, Users as UsersIcon, Layout } from 'lucide-react';
import { FixedSizeList as List } from 'react-window';

export default function Candidates() {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  useEffect(() => {
    loadCandidates();
    setPage(1);
  }, [search, stage]);

  async function loadCandidates() {
    let results = await db.candidates.toArray();
    if (stage !== 'all') {
      results = results.filter(c => c.stage === stage);
    }
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(c =>
        c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
      );
    }
    setCandidates(results);
  }
  const filtered = candidates; // already filtered by search/stage in loadCandidates

  // Responsive virtualization sizing (slightly tighter on laptop/desktop)
  const listHeight = Math.floor(window.innerHeight * 0.7);
  const itemSize = window.innerWidth >= 1024 ? 112 : 128;

  const getStageColor = (stage) => {
    const colors = {
      applied: 'bg-blue-500/10 text-blue-500',
      screen: 'bg-purple-500/10 text-purple-500',
      tech: 'bg-orange-500/10 text-orange-500',
      offer: 'bg-green-500/10 text-green-500',
      hired: 'bg-success/10 text-success',
      rejected: 'bg-destructive/10 text-destructive',
    };
    return colors[stage] || 'bg-muted text-muted-foreground';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-1">Candidates</h1>
        <p className="text-muted-foreground">
          View and manage all applicants
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search candidates by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Select value={stage} onValueChange={setStage}>
                <SelectTrigger>
                  <SelectValue placeholder="Stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All stages</SelectItem>
                  <SelectItem value="applied">Applied</SelectItem>
                  <SelectItem value="screen">Screen</SelectItem>
                  <SelectItem value="tech">Tech</SelectItem>
                  <SelectItem value="offer">Offer</SelectItem>
                  <SelectItem value="hired">Hired</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Button asChild variant="outline">
                <Link to="/candidates/board">
                  <Layout className="mr-2 h-4 w-4" /> Board
                </Link>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {candidates.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <UsersIcon className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No candidates found</p>
            </div>
          ) : (
            <div style={{ height: '70vh' }}>
              <List
                height={listHeight}
                itemCount={filtered.length}
                itemSize={itemSize}
                width={'100%'}
              >
                {({ index, style }) => {
                  const candidate = filtered[index];
                  return (
                    <div style={style} key={candidate.id} className="px-1">
                      <Card
                        className="hover:shadow-md transition-shadow cursor-pointer mx-0 mb-3 lg:mb-2"
                        onClick={() => navigate(`/candidates/${candidate.id}`)}
                      >
                        <CardContent className="py-4">
                          <div className="flex items-start justify-between gap-3 flex-wrap">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-3 mb-2 min-w-0">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
                                  {candidate.name.split(' ').map(n => n[0]).join('')}
                                </div>
                                <div className="min-w-0">
                                  <h3 className="font-semibold break-words">{candidate.name}</h3>
                                  <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap min-w-0">
                                    <span className="flex items-center gap-1 min-w-0">
                                      <Mail className="h-3 w-3" />
                                      <span className="truncate max-w-[50vw] md:max-w-[300px]">{candidate.email}</span>
                                    </span>
                                    {candidate.phone && (
                                      <span className="flex items-center gap-1 min-w-0">
                                        <Phone className="h-3 w-3" />
                                        <span className="truncate max-w-[40vw] md:max-w-[240px]">{candidate.phone}</span>
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="shrink-0">
                              <Badge className={getStageColor(candidate.stage)}>
                                {candidate.stage}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                }}
              </List>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
