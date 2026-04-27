import Link from "next/link";

function ParentChildIllustration() {
  return (
    <svg
      viewBox="0 0 400 420"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-full max-w-sm"
    >
      {/* Ground */}
      <ellipse cx="200" cy="390" rx="150" ry="18" fill="#e8e0d4" />

      {/* Parent body */}
      <rect x="130" y="190" width="52" height="110" rx="26" fill="#c4a882" />
      {/* Parent head */}
      <circle cx="156" cy="165" r="32" fill="#d4b896" />
      {/* Parent hair */}
      <path d="M124 158 Q130 128 156 130 Q182 128 188 158" fill="#8b6f47" />
      {/* Parent eyes */}
      <circle cx="146" cy="162" r="3.5" fill="#5c3d1e" />
      <circle cx="166" cy="162" r="3.5" fill="#5c3d1e" />
      {/* Parent smile */}
      <path d="M147 174 Q156 181 165 174" stroke="#8b6f47" strokeWidth="2.2" strokeLinecap="round" fill="none" />

      {/* Parent arm reaching down */}
      <path d="M182 230 Q218 255 222 285" stroke="#c4a882" strokeWidth="22" strokeLinecap="round" fill="none" />

      {/* Child body */}
      <rect x="200" y="285" width="38" height="80" rx="19" fill="#a8c4b0" />
      {/* Child head */}
      <circle cx="219" cy="268" r="24" fill="#d4b896" />
      {/* Child hair */}
      <path d="M195 262 Q200 242 219 243 Q238 242 243 262" fill="#8b6f47" />
      {/* Child eyes */}
      <circle cx="212" cy="266" r="3" fill="#5c3d1e" />
      <circle cx="226" cy="266" r="3" fill="#5c3d1e" />
      {/* Child smile */}
      <path d="M212 277 Q219 283 226 277" stroke="#8b6f47" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* Holding hands area */}
      <circle cx="216" cy="287" r="9" fill="#d4b896" />

      {/* Floating hearts */}
      <path d="M260 130 Q263 124 270 130 Q277 124 280 130 Q280 137 270 145 Q260 137 260 130Z" fill="#e8a87c" opacity="0.7" />
      <path d="M80 200 Q82 196 87 200 Q92 196 94 200 Q94 205 87 211 Q80 205 80 200Z" fill="#e8a87c" opacity="0.5" />
      <path d="M290 190 Q292 186 296 190 Q300 186 302 190 Q302 194 296 199 Q290 194 290 190Z" fill="#c4a882" opacity="0.6" />

      {/* Decorative leaves / nature */}
      <ellipse cx="80" cy="355" rx="28" ry="14" fill="#b8d4be" opacity="0.8" transform="rotate(-20 80 355)" />
      <ellipse cx="60" cy="345" rx="20" ry="10" fill="#a8c4b0" opacity="0.7" transform="rotate(-35 60 345)" />
      <ellipse cx="320" cy="360" rx="26" ry="13" fill="#b8d4be" opacity="0.8" transform="rotate(15 320 360)" />
      <ellipse cx="340" cy="350" rx="18" ry="9" fill="#a8c4b0" opacity="0.7" transform="rotate(30 340 350)" />

      {/* Soft glow behind figures */}
      <ellipse cx="175" cy="280" rx="95" ry="80" fill="#f5ede3" opacity="0.45" />
    </svg>
  );
}

export function OnboardingHome() {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
      <div className="rounded-[2.2rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-8 shadow-[var(--shadow)] backdrop-blur sm:p-10">
        <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">TenderNest</p>
        <h1 className="mt-4 max-w-2xl text-4xl leading-[1.1] font-semibold text-[color:var(--foreground)] sm:text-[3.5rem]">
          Gentle guidance for hard parenting moments.
        </h1>
        <p className="mt-6 max-w-2xl text-[1.02rem] leading-8 text-[color:var(--muted)]">
          Describe a conflict, a tantrum, or a stuck discipline moment. TenderNest responds with calm validation,
          child-development context, and respectful scripts you can actually use.
        </p>
        <div className="mt-8 rounded-[1.5rem] border border-[color:var(--border)] bg-white/75 p-6 text-sm leading-7 text-[color:var(--muted)]">
          TenderNest is not a substitute for medical, legal, or crisis support. If a situation involves danger,
          self-harm, abuse, or a serious mental health concern, seek local professional help.
        </div>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/chat" className="rounded-full bg-black px-6 py-3 text-sm font-semibold !text-white transition hover:bg-[#333333]">
            Start A Conversation
          </Link>
          <Link href="/settings" className="rounded-full border border-[color:var(--border)] bg-white/80 px-6 py-3 text-sm font-semibold">
            Set Up Children Profiles
          </Link>
          <Link href="/about" className="rounded-full border border-[color:var(--border)] bg-white/80 px-6 py-3 text-sm font-semibold">
            About & Limits
          </Link>
        </div>
      </div>

      <div className="hidden items-center justify-center lg:flex">
        <ParentChildIllustration />
      </div>
    </div>
  );
}