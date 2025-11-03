import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "@/lib/db";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Search, Briefcase, Users, ClipboardList, Mail, Phone, Tag } from "lucide-react";

const icons = {
  job: <Briefcase className="h-4 w-4 text-blue-500" />,
  candidate: <Users className="h-4 w-4 text-green-500" />,
  assessment: <ClipboardList className="h-4 w-4 text-orange-500" />,
};

export function GlobalSearch({ open, onOpenChange }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ jobs: [], candidates: [], assessments: [] });
  const [loading, setLoading] = useState(false);

  const allResults = [
    ...results.jobs.map((x) => ({ ...x, type: "job" })),
    ...results.candidates.map((x) => ({ ...x, type: "candidate" })),
    ...results.assessments.map((x) => ({ ...x, type: "assessment" })),
  ];

  const search = useCallback(async (q) => {
    q = q.trim().toLowerCase();
    if (!q) return setResults({ jobs: [], candidates: [], assessments: [] });
    setLoading(true);
    try {
      const [jobs, candidates, assessments] = await Promise.all([
        db.jobs.toArray(),
        db.candidates.toArray(),
        db.assessments.toArray(),
      ]);
      const includes = (s) => s?.toLowerCase().includes(q);
      setResults({
        jobs: jobs.filter(j => includes(j.title) || includes(j.description) || j.tags?.some(t => includes(t))).slice(0, 5),
        candidates: candidates.filter(c => includes(c.name) || includes(c.email) || includes(c.phone)).slice(0, 5),
        assessments: assessments.filter(a => includes(a.title) || includes(a.description)).slice(0, 5),
      });
    } catch (err) {
      console.error("Search error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => search(query), 300);
    return () => clearTimeout(t);
  }, [query, search]);

  useEffect(() => {
    if (open) setQuery("");
  }, [open]);

  const handleSelect = (item) => {
    onOpenChange(false);
    setTimeout(() => {
      const paths = {
        job: `/jobs/${item.id}`,
        candidate: `/candidates/${item.id}`,
        assessment: `/assessments`,
      };
      navigate(paths[item.type]);
    }, 150);
  };

  const Section = ({ title, items, type }) =>
    items.length > 0 && (
      <div>
        <div className="flex items-center gap-2 mb-3 text-muted-foreground">
          {icons[type]}
          <h3 className="text-sm font-semibold">{title}</h3>
          <span className="text-xs opacity-70">({items.length})</span>
        </div>
        <div className="space-y-1">
          {items.map((item) => (
            <Card
              key={item.id}
              className="cursor-pointer hover:bg-accent transition"
              onClick={() => handleSelect(item)}
            >
              <CardContent className="p-3 flex items-start gap-3">
                {icons[type]}
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{item.title || item.name}</p>

                  {type === "job" && item.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-1 text-xs text-muted-foreground">
                      {item.tags.slice(0, 3).map((t, i) => (
                        <span key={i} className="flex items-center gap-1">
                          <Tag className="h-3 w-3" />{t}
                        </span>
                      ))}
                    </div>
                  )}

                  {type === "candidate" && (
                    <div className="flex gap-3 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />{item.email}
                      </span>
                      {item.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />{item.phone}
                        </span>
                      )}
                    </div>
                  )}

                  {type === "assessment" && item.description && (
                    <p className="text-sm text-muted-foreground truncate mt-1">{item.description}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 max-w-2xl">
        <div className="p-6 pb-4">
            <br/>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search jobs, candidates, assessments..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 h-12 text-base"
              autoFocus
            />
          </div>
        </div>
        <Separator />

        <div className="p-6 pt-4 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : allResults.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
              <Search className="h-12 w-12 opacity-30 mb-4" />
              <p>{query ? "No results found" : "Start typing to search"}</p>
              <p className="text-sm opacity-70 mt-1">
                Search across jobs, candidates, and assessments
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <Section title="Jobs" items={results.jobs} type="job" />
              <Section title="Candidates" items={results.candidates} type="candidate" />
              <Section title="Assessments" items={results.assessments} type="assessment" />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
