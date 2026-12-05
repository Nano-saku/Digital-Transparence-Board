import { useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff, History, ShieldCheck, Users, type LucideIcon } from "@/components/icons";

const TRUST = [
  { icon: ShieldCheck, label: "Every action is logged" },
  { icon: Users, label: "Role-based access" },
  { icon: History, label: "Full audit trail" },
];

interface AuthLayoutProps {
  title: ReactNode;
  subtitle: ReactNode;
  /** Shown in an icon tile instead of the council seal. */
  icon?: LucideIcon;
  /** Show the headline + trust chips column on large screens. */
  aside?: boolean;
  children: ReactNode;
}

/**
 * Full-screen shell shared by the officer sign-in / password pages, sized to fit one screen.
 * With `aside` (sign-in) it is a single horizontal window on desktop — the pitch on the left, the
 * form on the right — and a plain vertical card on phones.
 */
export default function AuthLayout({ title, subtitle, icon: Icon, aside, children }: AuthLayoutProps) {
  const heading = (
    <div className={`mb-6 text-center ${aside ? "lg:text-left" : ""}`}>
      {Icon ? (
        <div className="icon-tile mx-auto mb-4 h-12 w-12">
          <Icon className="h-5 w-5" />
        </div>
      ) : (
        <img
          src="/lsc-logo.jpg"
          alt="LSC Seal"
          className={`mx-auto mb-4 h-12 w-12 rounded-full object-cover ring-4 ring-brand-500/15 ${aside ? "lg:hidden" : ""}`}
        />
      )}
      <h2 className="text-2xl font-extrabold">{title}</h2>
      <p className="mt-1 text-sm text-muted">{subtitle}</p>
    </div>
  );

  return (
    <section className="hero-bg flex min-h-[100svh] items-center px-4 pb-4 pt-20 sm:px-6 sm:pb-8 sm:pt-24">
      {aside ? (
        <div className="card mx-auto grid w-full max-w-md animate-fade-up overflow-hidden p-0 shadow-lift lg:max-w-5xl lg:grid-cols-[1fr_1.05fr]">
          <div className="sidebar hidden flex-col justify-between gap-8 border-r border-line p-10 lg:flex">
            <div>
              <img src="/lsc-logo.jpg" alt="LSC Seal" className="h-12 w-12 rounded-full object-cover ring-4 ring-brand-500/15" />
              <span className="eyebrow mt-8">Officer portal</span>
              <h1 className="mt-3 text-4xl font-extrabold leading-tight text-white">
                Run the council <span className="text-powder">in the open.</span>
              </h1>
              <p className="mt-3 max-w-sm text-sm text-muted">
                Manage students, events, contributions and reports — every change stays transparent to the student body.
              </p>
            </div>
            <ul className="space-y-2.5 text-sm text-ink">
              {TRUST.map(({ icon: TIcon, label }) => (
                <li key={label} className="flex items-center gap-2.5">
                  <TIcon className="h-4 w-4 text-powder" />
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <div className="p-7 sm:p-10">
            {heading}
            {children}
          </div>
        </div>
      ) : (
        <div className="card mx-auto w-full max-w-md animate-fade-up p-7 shadow-lift sm:p-8">
          {heading}
          {children}
        </div>
      )}
    </section>
  );
}

/** `.input` with a show/hide toggle; pass `shown`/`onToggle` to share visibility across fields. */
export function PasswordInput({ shown, onToggle, ...props }: ComponentProps<"input"> & { shown?: boolean; onToggle?: () => void }) {
  const [own, setOwn] = useState(false);
  const visible = shown ?? own;
  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className="input pr-11" />
      <button
        type="button"
        onClick={onToggle ?? (() => setOwn((v) => !v))}
        className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink"
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}
