import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, EyeOff, Lightbulb, MessageCircle, Send, Shield, User } from "@/components/icons";
import { toast } from "sonner";
import type { FeedbackItem, ViewState } from "@/types";
import { feedbackService } from "@/services/db";
import Field from "@/components/ui/Field";
import SwitchTrack from "@/components/ui/SwitchTrack";
import { cn } from "@/lib/utils";

type FeedbackType = FeedbackItem["type"];

const TABS: Record<
  FeedbackType,
  {
    label: string;
    icon: typeof MessageCircle;
    title: string;
    subtitle: string;
    placeholder: string;
  }
> = {
  inquiry: {
    label: "Inquiry",
    icon: MessageCircle,
    title: "Ask a Question",
    subtitle: "Have a question about council transactions or events?",
    placeholder: "What would you like to know?",
  },
  complaint: {
    label: "Complaint",
    icon: AlertTriangle,
    title: "File a Complaint",
    subtitle: "Report an issue or concern about council activities",
    placeholder: "Please describe your concern in detail...",
  },
  suggestion: {
    label: "Suggestion",
    icon: Lightbulb,
    title: "Share a Suggestion",
    subtitle: "Help us improve with your ideas and feedback",
    placeholder: "What would you like to suggest?",
  },
};

const EMPTY = {
  title: "",
  message: "",
  studentName: "",
  studentId: "",
  isAnonymous: false,
};

export default function FeedbackSection({ defaultTab }: { defaultTab: ViewState }) {
  const [tab, setTab] = useState<FeedbackType>(defaultTab in TABS ? (defaultTab as FeedbackType) : "inquiry");
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const config = TABS[tab];
  const set = (patch: Partial<typeof EMPTY>) => setForm((f) => ({ ...f, ...patch }));

  // Show the thank-you card for a few seconds, then reset for another submission.
  useEffect(() => {
    if (!submitted) return;
    const t = setTimeout(() => {
      setSubmitted(false);
      setForm(EMPTY);
    }, 3000);
    return () => clearTimeout(t);
  }, [submitted]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.message.trim()) return void toast.error("Please enter a message");
    setSubmitting(true);
    try {
      await feedbackService.create({
        type: tab,
        title: form.title,
        message: form.message,
        studentName: form.isAnonymous ? undefined : form.studentName,
        studentId: form.isAnonymous ? undefined : form.studentId,
        isAnonymous: form.isAnonymous,
        status: "pending",
      });
      setSubmitted(true);
      toast.success(`${config.label} submitted successfully!`);
    } catch (error) {
      console.error("Error submitting feedback:", error);
      toast.error("Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    // One screen on desktop: intro + type picker on the left, the form on the right. Stacks on phones.
    <section className="hero-bg flex min-h-[100svh] items-center px-4 pb-8 pt-24 sm:px-6 lg:px-8 lg:pb-5 lg:pt-[5.5rem]">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
        <div className="animate-fade-up">
          <span className="eyebrow">We're listening</span>
          <h1 className="blur-in mt-3 text-3xl font-extrabold text-white lg:text-4xl">Feedback &amp; Communication</h1>
          <p className="mt-2 max-w-md text-sm text-white/75 lg:text-base">Share your questions, concerns, or suggestions with the council.</p>

          <div
            role="tablist"
            aria-label="Feedback type"
            className="glass seg-vertical mt-6 grid grid-cols-3 gap-1 rounded-full p-1 lg:grid-cols-1 lg:rounded-2xl lg:p-1.5"
          >
            {(Object.keys(TABS) as FeedbackType[]).map((key) => {
              const { icon: Icon, label, subtitle } = TABS[key];
              const active = key === tab;
              return (
                <button
                  key={key}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(key)}
                  className={`btn justify-center gap-2 px-2 lg:h-auto lg:justify-start lg:gap-3 lg:px-4 lg:py-3 lg:text-left ${active ? "seg-on" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="min-w-0">
                    <span className="block">{label}</span>
                    <span className={`hidden text-xs font-normal lg:block ${active ? "text-white/80" : "text-white/60"}`}>{subtitle}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-6 hidden max-w-md items-start gap-2 text-xs text-white/65 lg:flex">
            <Shield className="mt-0.5 h-4 w-4 shrink-0" />
            Every submission is reviewed by the student council and handled confidentially. Anonymous submissions cannot receive direct responses.
          </p>
        </div>

        <div className="card w-full animate-fade-up p-5 sm:p-6 lg:p-7">
          <div className="mb-5 flex items-center gap-3 lg:hidden">
            <div className="icon-tile h-10 w-10">
              <config.icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg">{config.title}</h2>
              <p className="text-sm text-muted">{config.subtitle}</p>
            </div>
          </div>
          <h2 className="mb-5 hidden text-xl lg:block">{config.title}</h2>

          {submitted ? (
            <div className="py-10 text-center">
              <div className="icon-tile mx-auto mb-4 h-16 w-16 border-success/30 bg-success/10 text-success">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-xl">Thank You!</h3>
              <p className="mt-1 text-muted">Your {tab} has been submitted successfully. We will review it and get back to you soon.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Title (optional)">
                <input
                  className="input"
                  value={form.title}
                  onChange={(e) => set({ title: e.target.value })}
                  placeholder="Brief title for your feedback"
                  disabled={submitting}
                />
              </Field>
              <Field
                label={
                  <>
                    Message <span className="text-danger">*</span>
                  </>
                }
              >
                <textarea
                  className="input min-h-[112px] resize-none"
                  value={form.message}
                  onChange={(e) => set({ message: e.target.value })}
                  placeholder={config.placeholder}
                  required
                  disabled={submitting}
                />
              </Field>

              <button
                type="button"
                role="switch"
                aria-checked={form.isAnonymous}
                onClick={() => setForm((f) => ({ ...f, isAnonymous: !f.isAnonymous }))}
                disabled={submitting}
                className="flex w-full items-center gap-3 rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-left text-sm text-muted"
              >
                <SwitchTrack on={form.isAnonymous} />
                <span key={String(form.isAnonymous)} className="flex items-center gap-3 animate-in fade-in-0 slide-in-from-bottom-1 duration-300">
                  {form.isAnonymous ? <EyeOff className="h-4 w-4" /> : <User className="h-4 w-4" />}
                  {form.isAnonymous ? "Submit anonymously" : "Include my information"}
                </span>
              </button>

              {/* Name + ID fold away when going anonymous: the rows collapse 1fr -> 0fr so the card
                  glides to its new height instead of jumping. Kept mounted (inert) so typed values survive. */}
              <div inert={form.isAnonymous} aria-hidden={form.isAnonymous} className={cn("collapse-rows !mt-0", form.isAnonymous && "is-collapsed")}>
                <div>
                  <div className="grid grid-cols-2 gap-3 pt-4 sm:gap-4">
                    <Field label="Your name">
                      <input
                        className="input"
                        value={form.studentName}
                        onChange={(e) => set({ studentName: e.target.value })}
                        placeholder="Juan Dela Cruz"
                        disabled={submitting}
                      />
                    </Field>
                    <Field label="Student ID">
                      <input
                        className="input"
                        value={form.studentId}
                        onChange={(e) => set({ studentId: e.target.value })}
                        placeholder="2021-00001"
                        disabled={submitting}
                      />
                    </Field>
                  </div>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg w-full" disabled={submitting || !form.message.trim()}>
                <Send className="h-4 w-4" />
                {submitting ? "Submitting…" : `Submit ${config.label}`}
              </button>

              <p className="flex items-start gap-2 text-xs text-muted lg:hidden">
                <Shield className="mt-0.5 h-4 w-4 shrink-0" />
                Reviewed by the student council and handled confidentially. Anonymous submissions cannot receive direct responses.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
