import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Eyebrow, Field, Panel, inputClass } from "@/components/ui";
import { istIso } from "@/lib/plan/ist";
import { newId, usePlan } from "@/lib/plan/store";

export const Route = createFileRoute("/career")({
  head: () => ({ meta: [{ title: "Career · Keel" }] }),
  component: CareerPage,
});

const statuses = ["To apply", "Applied", "Replied", "Interview", "Offer", "Closed"];

const cold = `Hi <name>, I'm a 2nd-year CSE student at Sathyabama building <one-line project> (<link>). I saw you work on <specific thing> at <company>. I'm preparing for backend/AI internships and would value 15 minutes of your advice on <one specific question>. I know your time is limited; a two-line reply on <question> would also help. Thank you.`;

const referral = `Thanks again for the advice. There's an opening for <role> (ID <id>, link). I've attached my resume and my project <link>. If you think I'm a fit, would you be comfortable referring me? No worries if not.`;

function CareerPage() {
  const apps = usePlan((s) => s.apps);
  const addApp = usePlan((s) => s.addApp);
  const setAppStatus = usePlan((s) => s.setAppStatus);
  const removeApp = usePlan((s) => s.removeApp);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [channel, setChannel] = useState("Portal");
  const [copied, setCopied] = useState("");

  function copy(id: string, text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(id);
      window.setTimeout(() => setCopied(""), 1500);
    });
  }

  return (
    <div className="grid gap-6">
      <header className="max-w-3xl">
        <Eyebrow>Off-campus first</Eyebrow>
        <h1 className="mt-2 font-display text-4xl">Apply when you have proof, not when you feel ready.</h1>
        <p className="mt-3 text-muted">
          Campaign 1 starts 3 Jun 2027: startups, remote roles, small companies. The aim is one or two real interviews,
          not an offer. No legitimate employer charges you to apply, test, train, or onboard.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="p-4">
          <h2 className="font-display text-2xl">Campaign 1 · from 3 Jun 2027</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            <li>Monday: shortlist 10 roles.</li>
            <li>Tue–Wed: tailor keywords, apply to 5–8.</li>
            <li>Thursday: 5 specific messages, each with a reason and a demo link.</li>
            <li>Friday: follow up and update this tracker.</li>
          </ul>
          <p className="mt-3 text-sm text-muted">
            By 31 Dec 2027, the goals — not promises — are 60+ applications, 20+ messages, and 3+ assessments or
            interviews.
          </p>
        </Panel>
        <Panel className="p-4">
          <h2 className="font-display text-2xl">Campaign 2 · Dec 2027 – Mar 2028</h2>
          <p className="mt-3 text-sm">
            Summer 2028 internships. Verify each window yourself in November 2027, then set an alert. Weekly: 8–12
            applications, 5 messages, 1 mock. Names to check, not to trust blindly: Amazon, Google, Microsoft, Adobe,
            Goldman Sachs, Flipkart, PhonePe, Razorpay, Postman, Zerodha, CRED, Swiggy, Walmart Global Tech, Sarvam,
            Krutrim.
          </p>
          <p className="mt-3 text-sm text-muted">Keep aptitude alive. It is the services backstop, not a second course.</p>
        </Panel>
      </div>

      <Panel className="p-4">
        <h2 className="font-display text-2xl">Application tracker</h2>
        <form
          className="mt-3 grid gap-3 sm:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!company.trim() || !role.trim()) return;
            addApp({
              id: newId(),
              company: company.trim(),
              role: role.trim(),
              date: istIso(new Date()),
              channel,
              status: "Applied",
              next: "",
              learned: "",
            });
            setCompany("");
            setRole("");
          }}
        >
          <Field label="Company">
            <input className={inputClass} value={company} onChange={(e) => setCompany(e.target.value)} required />
          </Field>
          <Field label="Role">
            <input className={inputClass} value={role} onChange={(e) => setRole(e.target.value)} required />
          </Field>
          <Field label="Channel">
            <select className={inputClass} value={channel} onChange={(e) => setChannel(e.target.value)}>
              {["Portal", "Referral", "Cold", "Campus", "LinkedIn"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <div className="flex items-end">
            <button type="submit" className="min-h-11 w-full rounded-md bg-primary px-3 text-sm text-primary-fg">
              Add
            </button>
          </div>
        </form>
        {apps.length === 0 ? (
          <p className="mt-4 text-sm text-muted">Nothing logged. Campaign 1 is not open yet. The sheet is ready.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {apps.map((row) => (
              <li key={row.id} className="grid gap-2 py-3 sm:grid-cols-[1fr_auto] sm:items-center">
                <div>
                  <p className="text-sm">
                    {row.company} · {row.role}
                  </p>
                  <p className="text-xs text-muted">
                    {row.date} · {row.channel}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    className="min-h-11 rounded-md border border-line bg-bg px-2 text-sm"
                    value={row.status}
                    onChange={(e) => setAppStatus(row.id, e.target.value)}
                  >
                    {statuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="min-h-11 rounded-md border border-line px-3 text-sm"
                    onClick={() => removeApp(row.id)}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <ScriptCard title="Cold note, about 80 words" body={cold} copied={copied === "cold"} onCopy={() => copy("cold", cold)} />
        <ScriptCard
          title="Referral, only after rapport"
          body={referral}
          copied={copied === "ref"}
          onCopy={() => copy("ref", referral)}
        />
      </div>

      <Panel className="p-4">
        <Eyebrow>Aptitude and speaking</Eyebrow>
        <ul className="mt-3 grid gap-2 text-sm">
          <li>One aptitude session a week from 18 Jan 2027. Two a week from 20 Jul. Full timed sets from 26 Dec.</li>
          <li>A recorded explanation from 7 Dec 2026. Weekly Q&A with a friend from 3 Jun. Mocks from 6 Sep.</li>
          <li>Five stories: a hard bug, a project you owned, teamwork, a failure, a thing you learned.</li>
        </ul>
      </Panel>
    </div>
  );
}

function ScriptCard({
  title,
  body,
  copied,
  onCopy,
}: {
  title: string;
  body: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <Panel className="p-4">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-2xl">{title}</h2>
        <button type="button" onClick={onCopy} className="min-h-11 shrink-0 rounded-md border border-line px-3 text-sm">
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm text-muted">{body}</p>
    </Panel>
  );
}
