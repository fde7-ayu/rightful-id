"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { buttonCls, iconButtonCls } from "./ui";
import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon, MoreVerticalIcon, XIcon } from "./icons";

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

export type ToastKind = "ok" | "err";
type ToastItem = { id: number; kind: ToastKind; text: string };

const ToastContext = createContext<{ show: (kind: ToastKind, text: string) => void } | null>(null);

/** Shows short results ("Profile updated.") as dark toasts in the corner.
 *  Polite live region for success, assertive for errors. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setItems((list) => list.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (kind: ToastKind, text: string) => {
      const id = nextId.current++;
      setItems((list) => [...list.slice(-2), { id, kind, text }]);
      window.setTimeout(() => dismiss(id), kind === "err" ? 7000 : 4500);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-3 bottom-3 z-[70] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[360px]"
      >
        {items.map((t) => (
          <div
            key={t.id}
            role={t.kind === "err" ? "alert" : "status"}
            className="rid-toast pointer-events-auto flex items-start gap-3 rounded-xl bg-toast px-4 py-3 text-sm text-on-toast shadow-high"
          >
            {t.kind === "ok" ? (
              <CheckCircleIcon className="mt-px h-[18px] w-[18px] shrink-0 text-toast-ok" />
            ) : (
              <AlertCircleIcon className="mt-px h-[18px] w-[18px] shrink-0 text-toast-err" />
            )}
            <p className="min-w-0 flex-1 font-medium leading-5">{t.text}</p>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss"
              className="-mr-1 shrink-0 rounded-md p-0.5 opacity-70 transition-opacity hover:opacity-100"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Returns a toast(kind, text) function. Outside the provider it does nothing. */
export function useToast(): (kind: ToastKind, text: string) => void {
  const ctx = useContext(ToastContext);
  return ctx?.show ?? noop;
}

function noop() {}

/* ------------------------------------------------------------------ */
/* Dialog                                                              */
/* ------------------------------------------------------------------ */

/**
 * Centred modal on a dimmed overlay (native <dialog>: focus is trapped and
 * Escape closes it, except while busy). Danger tone shows a red warning chip
 * and a red confirm button.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  children,
  confirmLabel,
  busyLabel,
  cancelLabel = "Cancel",
  tone = "default",
  busy = false,
  confirmDisabled = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  confirmLabel: string;
  busyLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
  busy?: boolean;
  confirmDisabled?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(e) => {
        // Click on the backdrop (the dialog element itself) closes it.
        if (e.target === e.currentTarget && !busy) onClose();
      }}
      className="rid-dialog m-auto w-[calc(100%-2rem)] max-w-[440px] rounded-2xl border border-line bg-popover p-0 text-fg shadow-high"
    >
      {open && (
        <div className="p-5 sm:p-6">
          <div className="flex items-start gap-3">
            {tone === "danger" && (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger-muted text-danger-fg">
                <AlertTriangleIcon className="h-5 w-5" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-base font-semibold tracking-tight text-fg">
                {title}
              </h2>
              {description && (
                <div id={descId} className="mt-1 text-sm leading-relaxed text-fg-muted">
                  {description}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              aria-label="Close"
              className="-mr-1 -mt-1 rounded-lg p-1.5 text-fg-muted transition-colors hover:bg-hover hover:text-fg disabled:opacity-50"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
          {children && <div className="mt-4">{children}</div>}
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" className={buttonCls.secondary} onClick={onClose} disabled={busy}>
              {cancelLabel}
            </button>
            <button
              type="button"
              className={tone === "danger" ? buttonCls.dangerSolid : buttonCls.primary}
              onClick={onConfirm}
              disabled={busy || confirmDisabled}
            >
              {busy ? (busyLabel ?? "Working…") : confirmLabel}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Row menu (kebab)                                                    */
/* ------------------------------------------------------------------ */

export type RowMenuItem = {
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  onSelect: () => void;
};

/** Kebab button that opens a small menu of row actions. Escape or a click
 *  outside closes it; focus returns to the button. */
export function RowMenu({ label, items }: { label: string; items: RowMenuItem[] }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const first = wrap.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not([disabled])');
    first?.focus();
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function onMenuKey(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const list = Array.from(
      wrap.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])') ?? [],
    );
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    const next = e.key === "ArrowDown" ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
    list[next]?.focus();
  }

  return (
    <div ref={wrap} className="relative inline-flex">
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((v) => !v)}
        className={iconButtonCls}
      >
        <MoreVerticalIcon className="h-4 w-4" />
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          onKeyDown={onMenuKey}
          className="rid-toast absolute right-0 top-full z-30 mt-1.5 min-w-[180px] rounded-xl border border-line bg-popover p-1 shadow-med"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                item.danger ? "text-danger-fg hover:bg-danger-muted" : "text-fg hover:bg-hover"
              }`}
            >
              {item.icon && <span className="shrink-0 [&>svg]:h-4 [&>svg]:w-4">{item.icon}</span>}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
