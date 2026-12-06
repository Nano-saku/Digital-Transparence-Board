import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CalendarDays, Check, ChevronDown, Search } from "@/components/icons";
import type { Event } from "@/types";
import { daysUntil, formatDate, today } from "@/lib/format";
import { cn } from "@/lib/utils";

type Group = "Today" | "Upcoming" | "Past" | "No date";
const ORDER: Group[] = ["Today", "Upcoming", "Past", "No date"];

const groupOf = (e: Event, now: string): Group => (!e.date ? "No date" : e.date === now ? "Today" : e.date > now ? "Upcoming" : "Past");

function when(e: Event, now: string): string {
  if (!e.date) return "Date not set";
  if (e.date === now) return "Today";
  const d = daysUntil(e.date);
  if (d === 1) return "Tomorrow";
  if (d === -1) return "Yesterday";
  return d > 0 ? `In ${d} days` : formatDate(e.date);
}

/**
 * Event chooser: a button that names the selected event and its date and opens a searchable list
 * grouped into Today / Upcoming / Past (nearest first). Replaces a sideways-scrolling pill strip,
 * which stopped being readable once there were more than a handful of events.
 */
export default function EventPicker({ events, value, onChange }: { events: Event[]; value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();
  const now = today();
  const selected = events.find((e) => e.id === value);

  // Today first, then upcoming soonest-first, then past most-recent-first.
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = events.filter((e) => !q || e.name.toLowerCase().includes(q) || (e.date && formatDate(e.date).toLowerCase().includes(q)));
    return ORDER.map((g) => ({
      group: g,
      items: matches
        .filter((e) => groupOf(e, now) === g)
        .sort(
          (a, b) => (g === "Past" ? (b.date ?? "").localeCompare(a.date ?? "") : (a.date ?? "").localeCompare(b.date ?? "")) || a.name.localeCompare(b.name),
        ),
    })).filter((g) => g.items.length > 0);
  }, [events, query, now]);
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  useEffect(() => {
    if (!open) return;
    setActive(
      Math.max(
        0,
        flat.findIndex((e) => e.id === value),
      ),
    );
    // Mouse/trackpad: type to filter right away. Touch: don't summon the keyboard over the list.
    if (matchMedia("(pointer: fine)").matches) search.current?.focus({ preventScroll: true });
    // Bring the whole panel on screen when the picker sits low (phones).
    const frame = requestAnimationFrame(() => {
      const panel = root.current?.querySelector<HTMLElement>(".lookup-menu")?.getBoundingClientRect();
      if (panel && panel.bottom > innerHeight - 12)
        window.scrollBy({ top: panel.bottom - innerHeight + 12, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    const close = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", close);
    };
    // Only on open: re-running when the list filters would reset the highlight.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    // Keep the highlighted row visible by scrolling the list only (scrollIntoView would move the page too).
    const ul = list.current;
    const row = open ? ul?.querySelector<HTMLElement>(`[data-index="${active}"]`) : null;
    if (!ul || !row) return;
    if (row.offsetTop < ul.scrollTop) ul.scrollTop = row.offsetTop - 28;
    else if (row.offsetTop + row.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = row.offsetTop + row.offsetHeight - ul.clientHeight;
  }, [active, open]);

  const choose = (id: string) => {
    onChange(id);
    setOpen(false);
    setQuery("");
    trigger.current?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (flat.length) setActive((i) => (i + (e.key === "ArrowDown" ? 1 : flat.length - 1)) % flat.length);
    } else if (e.key === "Enter" && flat[active]) {
      e.preventDefault();
      choose(flat[active].id);
    }
  };

  let index = -1;
  return (
    <div ref={root} className="relative max-w-xl">
      <button
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface-2 p-2 pr-4 text-left transition hover:border-brand-500/50"
      >
        <span className="icon-tile h-10 w-10 shrink-0">
          <CalendarDays className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-ink">{selected ? selected.name : "Choose an event"}</span>
          <span className="block truncate text-xs text-muted">
            {selected
              ? `${selected.date ? formatDate(selected.date) : "Date not set"} · ${when(selected, now)}`
              : `${events.length} event${events.length === 1 ? "" : "s"} track attendance`}
          </span>
        </span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted transition-transform duration-300", open && "rotate-180")} />
      </button>

      {open && (
        <div
          className="lookup-menu glass-dense absolute inset-x-0 top-full z-30 mt-2 overflow-hidden p-1.5 shadow-lift animate-in fade-in-0 zoom-in-95"
          onKeyDown={onKey}
        >
          <div className="relative mb-1.5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              ref={search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search events…"
              role="combobox"
              aria-expanded
              aria-controls={listId}
              aria-activedescendant={flat[active] ? `${listId}-${flat[active].id}` : undefined}
              className="input h-10 rounded-full pl-10"
            />
          </div>
          <ul id={listId} ref={list} role="listbox" aria-label="Events" data-lenis-prevent className="relative max-h-72 overflow-y-auto">
            {groups.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">No events match “{query}”.</li>}
            {groups.map(({ group, items }) => (
              <li key={group} role="presentation">
                <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted">{group}</p>
                <ul role="presentation">
                  {items.map((e) => {
                    const i = ++index;
                    const isSelected = e.id === value;
                    return (
                      <li
                        key={e.id}
                        id={`${listId}-${e.id}`}
                        role="option"
                        aria-selected={isSelected}
                        data-index={i}
                        onPointerMove={() => setActive(i)}
                        onClick={() => choose(e.id)}
                        data-active={i === active}
                        className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{e.name}</span>
                          <span className={cn("block truncate text-xs", i === active ? "text-white/80" : "text-muted")}>
                            {e.date ? formatDate(e.date) : "Date not set"}
                            {group !== "Past" && e.date && ` · ${when(e, now)}`}
                          </span>
                        </span>
                        {isSelected && <Check className="h-4 w-4 shrink-0" />}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
