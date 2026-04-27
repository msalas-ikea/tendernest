import { DeleteDataButton } from "@/components/delete-data-button";

export default function AboutPage() {
  return (
    <section className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr]">
      <div className="rounded-[2.2rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-8 shadow-[var(--shadow)] sm:p-10">
        <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">About TenderNest</p>
        <h1 className="mt-3 text-4xl leading-tight font-semibold">Scope, tone, and limits</h1>
        <div className="mt-8 space-y-5 text-sm leading-8 text-[color:var(--muted)]">
          <p>
            TenderNest is designed for everyday parenting moments: limits, consequences, refusals, sibling tension,
            and emotional meltdowns.
          </p>
          <p>
            The guidance style is calm, respectful, and practical. It aims to support both the parent and the child
            without shaming either of them.
          </p>
          <p>
            TenderNest is not a substitute for professional psychological, medical, legal, or emergency support. If a
            conversation suggests abuse, self-harm, serious violence, neglect, or a medical crisis, TenderNest should
            direct the user toward local professional help instead of offering detailed advice.
          </p>
        </div>
      </div>

      <div className="rounded-[2.2rem] border border-[color:var(--border)] bg-[color:var(--surface-strong)] p-8 shadow-[var(--shadow)] sm:p-10">
        <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">Privacy</p>
        <h2 className="mt-3 text-3xl leading-tight font-semibold">Anonymous session storage</h2>
        <div className="mt-8 space-y-5 text-sm leading-8 text-[color:var(--muted)]">
          <p>
            TenderNest stores children, conversations, messages, and topic tags against an anonymous cookie-based
            session. There is no login in this MVP.
          </p>
          <p>
            Use the button below to remove all session-linked data and clear the cookie for the current browser.
          </p>
        </div>

        <div className="mt-10">
          <DeleteDataButton />
        </div>
      </div>
    </section>
  );
}