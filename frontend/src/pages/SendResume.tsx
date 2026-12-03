import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowRight, Check, FileText, Loader2, Upload, X } from "lucide-react";
import api from "@/lib/api";
import { LoomPage, PageHero, btn, field } from "@/components/loom/Page";

const ALLOWED = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
const MAX = 5 * 1024 * 1024;
const empty = { name: "", email: "", phone: "", position: "", message: "" };

const SendResume = () => {
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("position");
    if (p) setForm((f) => ({ ...f, position: p }));
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const pickFile = (f?: File) => {
    setFileError("");
    if (!f) return;
    if (!ALLOWED.includes(f.type)) return setFileError("That file type isn't supported. Upload a PDF, DOC or DOCX.");
    if (f.size > MAX) return setFileError(`That file is ${(f.size / 1024 / 1024).toFixed(1)} MB. The limit is 5 MB.`);
    setFile(f);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return setFileError("Attach your resume to apply.");
    setState("sending");
    setError("");
    const fd = new FormData();
    fd.append("name", form.name.trim());
    fd.append("email", form.email.trim());
    fd.append("phone", form.phone.trim());
    fd.append("subject", form.position.trim());
    fd.append("message", form.message.trim());
    fd.append("resume", file);
    fd.append("type", "resume");
    try {
      await api.post("/contact/submit", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setState("sent");
      setForm(empty);
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (err: any) {
      setError(err?.response?.data?.message || "Your application didn't send. Check your connection and try again.");
      setState("error");
    }
  };

  return (
    <LoomPage>
            <Helmet>
        <title>Send Resume | Career | Speshway Solutions | IT Jobs in Hyderabad</title>
        <meta name="description" content="Apply for exciting career opportunities at Speshway Solutions. Upload your resume and join our team of innovators in Hyderabad." />
        <meta name="keywords" content="Speshway careers, IT jobs Hyderabad, software developer jobs, apply for job, send resume, Speshway recruitment, T-Hub jobs,mobile app development company in Hyderabad,AI solutions provider Hyderabad,cloud computing services India,best web developers in Hyderabad,cybersecurity company Hyderabad,DevOps consulting services,software testing services Hyderabad,UI/UX design services Hyderabad,enterprise software solutions Hyderabad,registered software company in Madhapur,top-rated IT consultancy Hyderabad" />
        <link rel="canonical" href="https://speshway.com/send-resume" />
        <meta property="og:title" content="Send Resume | Career | Speshway Solutions" />
        <meta property="og:description" content="Join our team of experts and build the future of IT with Speshway Solutions." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://speshway.com/send-resume" />
        <meta property="og:image" content="https://speshway.com/logo.png" />
        <meta name="twitter:card" content="summary" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://speshway.com/" },
            { "@type": "ListItem", "position": 2, "name": "Career", "item": "https://speshway.com/career" },
            { "@type": "ListItem", "position": 3, "name": "Send Resume", "item": "https://speshway.com/send-resume" }
          ]
        })}</script>
      </Helmet>

      <PageHero
        crumbs={[{ to: "/", label: "Home" }, { to: "/career", label: "Careers" }]}
        title="Send your resume."
        intro="Apply for an open role, or send your profile for future openings. Applying is always free."
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[hsl(var(--thread))] bg-[hsl(var(--card))] p-6 sm:p-10">
              {state === "sent" ? (
                <div role="status" className="py-8">
                  <Check className="h-8 w-8 text-[hsl(var(--indigo))]" aria-hidden="true" />
                  <h2 className="mt-3 text-3xl font-bold">Application received.</h2>
                  <p className="mt-2 text-[hsl(var(--ink-soft))]">
                    We'll review it and reply from an @speshway.com or @speshwaysolutions.in address.
                  </p>
                  <button type="button" onClick={() => setState("idle")} className={`${btn.outline} mt-6`}>Send another</button>
                </div>
              ) : (
                <form onSubmit={submit} className="grid gap-5" noValidate={false}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="grid gap-1.5 text-sm font-medium">Full name
                      <input required autoComplete="name" value={form.name} onChange={set("name")} className={field} />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">Email
                      <input required type="email" autoComplete="email" value={form.email} onChange={set("email")} className={field} />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">Phone <span className="font-normal text-[hsl(var(--ink-soft))]">(optional)</span>
                      <input type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} className={field} />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">Position
                      <input required value={form.position} onChange={set("position")} placeholder="e.g. React Developer" className={field} />
                    </label>
                  </div>

                  <div>
                    <span id="resume-label" className="text-sm font-medium">Resume</span>
                    <label
                      htmlFor="resume-upload"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => { e.preventDefault(); pickFile(e.dataTransfer.files?.[0]); }}
                      className={`mt-1.5 flex cursor-pointer items-center gap-4 border border-dashed p-5 transition-colors hover:border-[hsl(var(--indigo))] ${fileError ? "border-[hsl(var(--madder))]" : "border-[hsl(var(--thread))]"}`}
                    >
                      {file ? <FileText className="h-6 w-6 shrink-0 text-[hsl(var(--indigo))]" /> : <Upload className="h-6 w-6 shrink-0 text-[hsl(var(--ink-soft))]" />}
                      <span className="min-w-0 flex-1 text-[15px]">
                        {file ? (
                          <><span className="block truncate font-medium">{file.name}</span><span className="text-[hsl(var(--ink-soft))]">{(file.size / 1024 / 1024).toFixed(2)} MB</span></>
                        ) : (
                          <><span className="font-medium">Choose a file</span> or drag it here<span className="block text-[hsl(var(--ink-soft))]">PDF, DOC or DOCX, up to 5 MB</span></>
                        )}
                      </span>
                      <input
                        ref={fileRef}
                        id="resume-upload"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        aria-labelledby="resume-label"
                        aria-invalid={!!fileError}
                        onChange={(e) => pickFile(e.target.files?.[0])}
                        className="sr-only"
                      />
                    </label>
                    {file && (
                      <button type="button" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ""; }} className="mt-2 inline-flex min-h-[40px] items-center gap-1 text-sm font-medium underline">
                        <X className="h-4 w-4" /> Remove file
                      </button>
                    )}
                    {fileError && <p role="alert" className="mt-2 text-sm font-medium text-[hsl(var(--madder))]">{fileError}</p>}
                  </div>

                  <label className="grid gap-1.5 text-sm font-medium">Cover note <span className="font-normal text-[hsl(var(--ink-soft))]">(optional)</span>
                    <textarea rows={4} value={form.message} onChange={set("message")} className={`${field} h-auto py-3`} />
                  </label>

                  {state === "error" && <p role="alert" className="text-sm font-medium text-[hsl(var(--madder))]">{error}</p>}
                  <button type="submit" disabled={state === "sending"} className={`${btn.primary} sm:justify-self-start`}>
                    {state === "sending" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : <>Submit application <ArrowRight className="h-4 w-4" /></>}
                  </button>
                </form>
              )}
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="loom-sky rounded-[10px] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold">Applying is free.</h2>
              <p className="mt-3 text-[hsl(var(--ink-soft))]">
                Speshway never asks for registration fees, deposits, laptop or training charges. Our recruiters write only from
                @speshway.com or @speshwaysolutions.in.
              </p>
              <Link to="/fraud-notice" className="mt-5 inline-flex items-center gap-1.5 font-semibold underline decoration-2 underline-offset-4">
                Verify an offer <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <p className="mt-6 text-[hsl(var(--ink-soft))]">
              Looking for something specific? <Link to="/career" className="font-semibold text-[hsl(var(--ink))] underline">Browse open roles</Link>.
            </p>
          </aside>
        </div>
      </section>
    </LoomPage>
  );
};

export default SendResume;
