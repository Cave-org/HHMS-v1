"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BedDouble, CornerDownLeft, Palmtree, Search, User, Wrench, type LucideIcon } from "lucide-react";
import { lockPageScroll, unlockPageScroll } from "@/components/ui/Modal";
import { useAdmin } from "./AdminStore";
import { adminNav } from "./nav";

type Result = { id: string; group: string; title: string; detail?: string; href: string; icon: LucideIcon };

const GROUP_LIMIT = 5;

/** Lower-case, accents stripped, so "Kwabena" matches "kwabena" and "Adjéi" matches "adjei". */
const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/**
 * Office quick search: ⌘K / Ctrl+K anywhere in the office, or the search
 * button. Finds pages, students, rooms, repairs and vacation stays, and opens
 * the one you pick. Arrow keys move, Enter opens, Escape closes.
 */
export default function AdminSearch() {
  const { data } = useAdmin();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const uid = useId();
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    // Platform is only known in the browser, after the first paint.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function show() {
    const d = dialogRef.current;
    if (!d || d.open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setActive(0);
    d.showModal();
    lockPageScroll();
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function hide() {
    const d = dialogRef.current;
    if (d?.open) d.close();
  }

  // Runs for every way the dialog closes: Escape, a click outside, a choice.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onClose = () => {
      setOpen(false);
      unlockPageScroll();
      returnFocus.current?.focus?.();
    };
    const onOpen = () => setOpen(true);
    d.addEventListener("close", onClose);
    // `showModal` has no event of its own; watch the attribute instead.
    const obs = new MutationObserver(() => d.open && onOpen());
    obs.observe(d, { attributes: true, attributeFilter: ["open"] });
    return () => {
      d.removeEventListener("close", onClose);
      obs.disconnect();
      if (d.open) d.close();
    };
  }, []);

  const results = useMemo<Result[]>(() => {
    const q = norm(query.trim());
    const has = (...fields: (string | null | undefined)[]) => fields.some((f) => f && norm(f).includes(q));
    const pages: Result[] = adminNav
      .filter((n) => !q || has(n.label, n.short))
      .map((n) => ({ id: `page-${n.href}`, group: "Pages", title: n.label, href: n.href, icon: n.icon }));
    if (!q || !data) return pages.slice(0, q ? GROUP_LIMIT : adminNav.length);

    const students: Result[] = data.students
      .filter((s) => has(s.fullName, s.studentId, s.email, s.booking?.roomId))
      .slice(0, GROUP_LIMIT)
      .map((s) => ({
        id: `stu-${s.id}`,
        group: "Students",
        title: s.fullName,
        detail: [s.studentId, s.booking ? `Room ${s.booking.roomId}` : "No room yet"].join(", "),
        href: `/admin/students/${encodeURIComponent(s.id)}`,
        icon: User,
      }));
    const rooms: Result[] = data.rooms
      .filter((r) => has(r.id, `room ${r.id}`, `block ${r.block}`, ...r.beds.map((b) => b.occupant?.name)))
      .slice(0, GROUP_LIMIT)
      .map((r) => {
        const free = r.beds.filter((b) => b.state === "free").length;
        return {
          id: `room-${r.id}`,
          group: "Rooms",
          title: `Room ${r.id}`,
          detail: `Block ${r.block}, ${free === 0 ? "full" : `${free} free ${free === 1 ? "bed" : "beds"}`}`,
          href: "/admin/rooms",
          icon: BedDouble,
        };
      });
    const repairs: Result[] = data.requests
      .filter((r) => has(r.id, r.title, r.student.name, r.roomId))
      .slice(0, GROUP_LIMIT)
      .map((r) => ({
        id: `req-${r.id}`,
        group: "Repairs",
        title: r.title,
        detail: `${r.id}${r.roomId ? `, Room ${r.roomId}` : ""}`,
        href: `/admin/requests/${encodeURIComponent(r.id)}`,
        icon: Wrench,
      }));
    const stays: Result[] = data.vacationStays
      .filter((v) => has(v.id, v.student.name))
      .slice(0, GROUP_LIMIT)
      .map((v) => ({
        id: `vac-${v.id}`,
        group: "Vacation stays",
        title: v.student.name,
        detail: `${v.id}, Room ${v.roomId}`,
        href: "/admin/vacation",
        icon: Palmtree,
      }));
    return [...pages, ...students, ...rooms, ...repairs, ...stays];
  }, [query, data]);

  const current = Math.min(active, Math.max(results.length - 1, 0));

  function choose(r: Result | undefined) {
    if (!r) return;
    hide();
    router.push(r.href);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = results.length;
      if (!n) return;
      const next = (current + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
      setActive(next);
      document.getElementById(`${uid}-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(results[current]);
    }
  }

  let lastGroup = "";

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label="Search"
        aria-keyshortcuts="Meta+K Control+K"
        className="flex h-9 items-center gap-2 rounded-xl text-sm text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 max-sm:w-9 max-sm:justify-center sm:w-56 lg:w-64 sm:border sm:border-neutral-200 sm:bg-white sm:px-3 sm:hover:bg-white sm:hover:border-neutral-300"
      >
        <Search size={16} aria-hidden="true" />
        <span className="hidden min-w-0 flex-1 truncate whitespace-nowrap text-left sm:block">Search students, rooms…</span>
        <kbd className="hidden shrink-0 rounded-md border border-neutral-200 bg-neutral-50 px-1.5 font-geist text-[11px] font-medium text-neutral-500 sm:block">
          {isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Search the hall office"
        onClick={(e) => e.target === dialogRef.current && hide()}
        className="mx-auto mt-[12vh] w-[min(92vw,560px)] overflow-hidden rounded-2xl bg-white p-0 font-geist text-neutral-950 shadow-[0_0_0_1px_rgb(23_23_23/0.06),0_24px_60px_-20px_rgb(0_0_0/0.35)]"
      >
        {open && (
          <div onKeyDown={onKeyDown}>
            <div className="flex items-center gap-3 border-b border-neutral-100 px-4">
              <Search size={18} className="shrink-0 text-neutral-400" aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                role="combobox"
                aria-expanded="true"
                aria-controls={`${uid}-list`}
                aria-activedescendant={results.length ? `${uid}-${current}` : undefined}
                aria-autocomplete="list"
                placeholder="Search students, rooms, repairs or pages"
                className="h-14 w-full bg-transparent text-[15px] outline-none placeholder:text-neutral-400"
              />
              <kbd className="hidden shrink-0 rounded-md border border-neutral-200 px-1.5 text-[11px] text-neutral-500 sm:block">Esc</kbd>
            </div>

            <div id={`${uid}-list`} role="listbox" aria-label="Results" className="max-h-[min(60vh,420px)] overflow-y-auto overscroll-contain p-2">
              {results.length === 0 ? (
                <p className="px-3 py-10 text-center text-sm text-neutral-500">
                  Nothing matches &ldquo;{query.trim()}&rdquo;. Try a name, student ID or room number.
                </p>
              ) : (
                results.map((r, i) => {
                  const heading = r.group !== lastGroup ? r.group : null;
                  lastGroup = r.group;
                  const Icon = r.icon;
                  const on = i === current;
                  return (
                    <div key={r.id}>
                      {heading && (
                        <p role="presentation" className="px-3 pb-1.5 pt-3 text-xs font-medium text-neutral-500 first:pt-1">
                          {heading}
                        </p>
                      )}
                      <div
                        id={`${uid}-${i}`}
                        role="option"
                        aria-selected={on}
                        onMouseMove={() => active !== i && setActive(i)}
                        onClick={() => choose(r)}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ${on ? "bg-ocean/[0.07]" : ""}`}
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${on ? "bg-white text-ocean shadow-[0_0_0_1px_rgb(54_116_181/0.15)]" : "bg-neutral-100 text-neutral-500"}`}
                        >
                          <Icon size={16} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{r.title}</span>
                          {r.detail && <span className="block truncate text-xs text-neutral-500">{r.detail}</span>}
                        </span>
                        {on && <CornerDownLeft size={14} className="shrink-0 text-neutral-400" aria-hidden="true" />}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="hidden items-center gap-4 border-t border-neutral-100 px-4 py-2.5 text-xs text-neutral-500 sm:flex">
              <span>
                <kbd className="font-geist">↑</kbd> <kbd className="font-geist">↓</kbd> to move
              </span>
              <span>
                <kbd className="font-geist">Enter</kbd> to open
              </span>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
