import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { Loader2, Quote, Trash2 } from "lucide-react";
import api from "@/lib/api";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

type Testimonial = { _id: string; name: string; role: string; content: string; image?: string };
const empty = { name: "", role: "", content: "", image: "" };

export default function ManageTestimonials() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [form, setForm] = useState(empty);

  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["testimonials"],
    queryFn: () => api.get("/testimonials").then((r) => (Array.isArray(r.data) ? r.data : []) as Testimonial[]),
  });

  const create = useMutation({
    mutationFn: () => api.post("/testimonials", form),
    onSuccess: () => { setForm(empty); qc.invalidateQueries({ queryKey: ["testimonials"] }); toast({ title: "Testimonial added" }); },
    onError: (e: any) => toast({ title: "Couldn't add testimonial", description: e?.response?.data?.message || "Try again.", variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/testimonials/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["testimonials"] }); toast({ title: "Testimonial deleted" }); },
    onError: () => toast({ title: "Couldn't delete", variant: "destructive" }),
  });

  const submit = (e: FormEvent) => { e.preventDefault(); create.mutate(); };
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <AdminLayout title="Testimonials" description="Real client reviews shown on the Home page. The section stays hidden until you add one.">
      <Helmet><title>Testimonials | Admin</title></Helmet>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <form onSubmit={submit} className="grid h-fit gap-4 rounded-2xl border bg-card p-6">
          <h2 className="text-lg font-semibold">Add a testimonial</h2>
          <div className="grid gap-1.5"><Label htmlFor="t-name">Client name</Label><Input id="t-name" required value={form.name} onChange={set("name")} /></div>
          <div className="grid gap-1.5"><Label htmlFor="t-role">Role and company</Label><Input id="t-role" required value={form.role} onChange={set("role")} placeholder="Founder, Acme Hotels" /></div>
          <div className="grid gap-1.5"><Label htmlFor="t-content">What they said</Label><Textarea id="t-content" required rows={4} value={form.content} onChange={set("content")} /></div>
          <div className="grid gap-1.5"><Label htmlFor="t-image">Photo URL <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="t-image" type="url" value={form.image} onChange={set("image")} /></div>
          <Button type="submit" disabled={create.isPending}>{create.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : "Add testimonial"}</Button>
        </form>

        <div className="grid h-fit gap-3">
          {isLoading && [0, 1].map((k) => <div key={k} className="h-28 animate-pulse rounded-2xl bg-muted" />)}
          {isError && <p role="alert" className="rounded-2xl border p-6 text-sm">Couldn't load testimonials. Refresh to try again.</p>}
          {!isLoading && !isError && data.length === 0 && (
            <div className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">
              <Quote className="mx-auto mb-3 h-6 w-6" aria-hidden="true" />No testimonials yet. Add a real client review to show the section on the Home page.
            </div>
          )}
          {data.map((t) => (
            <article key={t._id} className="flex gap-4 rounded-2xl border bg-card p-5">
              {t.image ? <img src={t.image} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" /> : <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted font-semibold">{t.name[0]}</span>}
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{t.name} <span className="font-normal text-muted-foreground">· {t.role}</span></p>
                <p className="mt-1 text-sm text-muted-foreground">{t.content}</p>
              </div>
              <Button variant="destructive" size="icon" aria-label={`Delete testimonial from ${t.name}`} disabled={remove.isPending} onClick={() => confirm(`Delete testimonial from ${t.name}?`) && remove.mutate(t._id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </article>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
