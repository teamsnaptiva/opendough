import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useApp } from '../app/AppContext';
import { parseAndValidate, toInputString, type RangeRule } from '../domain/numbers';
import { StorageError } from '../storage/repo';
import { Icon, type IconName } from './Icon';

// ---------------------------------------------------------------- buttons

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export function Button({
  variant = 'secondary',
  size,
  icon,
  block,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: 'sm' | 'lg'; icon?: IconName; block?: boolean }) {
  const cls = ['btn', `btn-${variant}`, size ? `btn-${size}` : '', block ? 'btn-block' : '', className ?? ''].filter(Boolean).join(' ');
  return (
    <button type="button" className={cls} {...rest}>
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 20} />}
      {children}
    </button>
  );
}

export function IconButton({
  icon,
  label,
  variant = 'ghost',
  size,
  className,
  pressed,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; variant?: BtnVariant; size?: 'sm'; pressed?: boolean }) {
  return (
    <button
      type="button"
      className={['btn', `btn-${variant}`, 'btn-icon', size ? `btn-${size}` : '', className ?? ''].filter(Boolean).join(' ')}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      {...rest}
    >
      <Icon name={icon} size={size === 'sm' ? 16 : 20} className={pressed && icon === 'star' ? 'filled' : undefined} />
    </button>
  );
}

/** Action-bar button: icon only on phones (with its accessible name), icon and text from tablet width up. */
export function ActionButton({
  icon,
  label,
  variant = 'secondary',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; variant?: BtnVariant }) {
  return (
    <button type="button" className={`btn btn-${variant} action-btn`} aria-label={label} title={label} {...rest}>
      <Icon name={icon} />
      <span className="action-label" aria-hidden="true">
        {label}
      </span>
    </button>
  );
}

// ---------------------------------------------------------------- fields

export function Field({
  label,
  hint,
  error,
  children,
  id,
}: {
  label: ReactNode;
  hint?: ReactNode;
  error?: string | null;
  children: (ids: { id: string; describedBy: string | undefined; invalid: boolean }) => ReactNode;
  id?: string;
}) {
  const auto = useId();
  const fid = id ?? auto;
  const hintId = hint ? `${fid}-hint` : undefined;
  const errId = error ? `${fid}-err` : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field">
      <label htmlFor={fid}>{label}</label>
      {children({ id: fid, describedBy, invalid: Boolean(error) })}
      {hint && (
        <span className="hint" id={hintId}>
          {hint}
        </span>
      )}
      {error && (
        <span className="error" id={errId} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  error,
  required,
  maxLength = 200,
  type = 'text',
  autoFocus,
  inputMode,
}: {
  label: ReactNode;
  value: string;
  onChange: (v: string) => void;
  hint?: ReactNode;
  error?: string | null;
  required?: boolean;
  maxLength?: number;
  type?: 'text' | 'search' | 'datetime-local' | 'date' | 'url';
  autoFocus?: boolean;
  inputMode?: 'text' | 'search';
}) {
  return (
    <Field label={label} hint={hint} error={error}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          className="input"
          type={type}
          value={value}
          required={required}
          maxLength={type === 'text' || type === 'search' ? maxLength : undefined}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.value)}
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus={autoFocus}
          inputMode={inputMode}
        />
      )}
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  hint,
  maxLength = 5000,
  rows = 3,
}: {
  label: ReactNode;
  value: string;
  onChange: (v: string) => void;
  hint?: ReactNode;
  maxLength?: number;
  rows?: number;
}) {
  return (
    <Field label={label} hint={hint}>
      {({ id, describedBy }) => (
        <textarea
          id={id}
          className="textarea"
          value={value}
          rows={rows}
          maxLength={maxLength}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Field>
  );
}

export function SelectField<T extends string>({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: ReactNode;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; disabled?: boolean }[];
  hint?: ReactNode;
}) {
  return (
    <Field label={label} hint={hint}>
      {({ id, describedBy }) => (
        <select id={id} className="select" value={value} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value as T)}>
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

/**
 * Locale-aware number input. Keeps the raw text while typing (so "0," is allowed), accepts the Turkish
 * decimal comma, and calls onCommit only with a valid number. An invalid value is shown with its error and
 * is never passed on.
 */
export function NumberField({
  label,
  value,
  onCommit,
  rule,
  hint,
  suffix,
  allowEmpty,
  onEmpty,
  maxFraction = 4,
  stepper,
  step = 1,
  compact,
  ariaLabel,
}: {
  label: ReactNode;
  value: number | null;
  onCommit: (v: number) => void;
  rule: RangeRule;
  hint?: ReactNode;
  suffix?: string;
  allowEmpty?: boolean;
  onEmpty?: () => void;
  maxFraction?: number;
  stepper?: boolean;
  step?: number;
  compact?: boolean;
  ariaLabel?: string;
}) {
  const { lang, t } = useApp();
  const external = value === null ? '' : toInputString(value, lang, maxFraction);
  const [raw, setRaw] = useState(external);
  const [error, setError] = useState<string | null>(null);
  const focused = useRef(false);
  const lastExternal = useRef(external);

  useEffect(() => {
    if (external !== lastExternal.current) {
      lastExternal.current = external;
      if (!focused.current) {
        setRaw(external);
        setError(null);
      }
    }
  }, [external]);

  const commit = (text: string) => {
    if (text.trim() === '' && allowEmpty) {
      setError(null);
      onEmpty?.();
      return;
    }
    const r = parseAndValidate(text, lang, rule);
    if (r.ok) {
      setError(null);
      onCommit(r.value);
    } else {
      setError(t.numberErrors[r.error]);
    }
  };

  const bump = (dir: 1 | -1) => {
    const base = value ?? 0;
    const next = Math.round((base + dir * step) * 1e6) / 1e6;
    const r = parseAndValidate(String(next), 'en', rule);
    if (r.ok) {
      setRaw(toInputString(r.value, lang, maxFraction));
      setError(null);
      onCommit(r.value);
    }
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      bump(1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      bump(-1);
    } else if (e.key === 'Enter') {
      commit(raw);
    }
  };

  const input = (id: string, describedBy: string | undefined, invalid: boolean) => (
    <input
      id={id}
      className="input num"
      type="text"
      inputMode="decimal"
      autoComplete="off"
      spellCheck={false}
      value={raw}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      aria-label={ariaLabel}
      onFocus={() => (focused.current = true)}
      onChange={(e) => {
        setRaw(e.target.value);
        const r = parseAndValidate(e.target.value, lang, rule);
        if (r.ok) {
          setError(null);
          onCommit(r.value);
        } else if (e.target.value.trim() === '') {
          setError(null);
          if (allowEmpty) onEmpty?.();
        } else {
          setError(t.numberErrors[r.error]);
        }
      }}
      onBlur={() => {
        focused.current = false;
        commit(raw);
      }}
      onKeyDown={onKey}
    />
  );

  return (
    <Field label={label} hint={compact ? undefined : hint} error={error}>
      {({ id, describedBy, invalid }) =>
        stepper ? (
          <div className="input-group">
            <button type="button" className="step-btn" aria-label={`${t.recipe.decrease}`} onClick={() => bump(-1)}>
              <Icon name="minus" />
            </button>
            {input(id, describedBy, invalid)}
            <button type="button" className="step-btn" aria-label={`${t.recipe.increase}`} onClick={() => bump(1)}>
              <Icon name="plus" />
            </button>
          </div>
        ) : suffix ? (
          <div className="suffix-wrap">
            {input(id, describedBy, invalid)}
            <span className="suffix" aria-hidden="true">
              {suffix}
            </span>
          </div>
        ) : (
          input(id, describedBy, invalid)
        )
      }
    </Field>
  );
}

export function Check({ label, checked, onChange, hint }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; hint?: ReactNode }) {
  const id = useId();
  return (
    <div>
      <label className="check" htmlFor={id}>
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span>{label}</span>
      </label>
      {hint && <p className="tiny muted">{hint}</p>}
    </div>
  );
}

export function Segmented<T extends string>({
  legend,
  value,
  onChange,
  options,
  block,
  hideLegend,
}: {
  legend: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode; disabled?: boolean; title?: string }[];
  block?: boolean;
  hideLegend?: boolean;
}) {
  const name = useId();
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
      <legend className={hideLegend ? 'sr-only' : 'field-label'} style={hideLegend ? undefined : { marginBottom: 6 }}>
        {legend}
      </legend>
      <div className={`segmented${block ? ' block' : ''}`}>
        {options.map((o) => (
          <label key={o.value} title={o.title}>
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              disabled={o.disabled}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Horizontally scrollable table container that keyboard users can focus and scroll. */
export function TableWrap({ children, label }: { children: ReactNode; label?: string }) {
  const { t } = useApp();
  return (
    <div className="table-wrap" role="region" aria-label={label ?? t.common.scrollTable} tabIndex={0}>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------- tabs

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  idBase,
}: {
  tabs: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  idBase: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    let n = i;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = tabs.length - 1;
    else return;
    e.preventDefault();
    onChange(tabs[n]!.value);
    refs.current[n]?.focus();
  };
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map((tb, i) => (
        <button
          key={tb.value}
          ref={(el) => {
            refs.current[i] = el;
          }}
          role="tab"
          type="button"
          id={`${idBase}-tab-${tb.value}`}
          aria-selected={value === tb.value}
          aria-controls={`${idBase}-panel-${tb.value}`}
          tabIndex={value === tb.value ? 0 : -1}
          onClick={() => onChange(tb.value)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {tb.label}
        </button>
      ))}
    </div>
  );
}

export function TabPanel({ idBase, value, children }: { idBase: string; value: string; children: ReactNode }) {
  return (
    <div role="tabpanel" id={`${idBase}-panel-${value}`} aria-labelledby={`${idBase}-tab-${value}`} className="stack" style={{ paddingTop: 16 }}>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------- dialog

export function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useApp();
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
    } else if (!open && d.open) {
      if (typeof d.close === 'function') d.close();
      else d.removeAttribute('open');
    }
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      style={wide ? { width: 'min(760px, calc(100vw - 24px))' } : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {open && (
        <div className="dialog-inner">
          <div className="dialog-head">
            <h2 id={titleId}>{title}</h2>
            <IconButton icon="x" label={t.common.close} onClick={onClose} />
          </div>
          <div className="dialog-body stack">{children}</div>
          {footer && <div className="dialog-foot">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

// ---------------------------------------------------------------- confirm + toast

interface ConfirmOpts {
  title?: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}

interface Toast {
  id: number;
  text: string;
  kind: 'info' | 'error';
  action?: { label: string; run: () => void };
}

interface FeedbackCtx {
  confirm: (o: ConfirmOpts) => Promise<boolean>;
  toast: (text: string, opts?: { kind?: 'info' | 'error'; action?: Toast['action'] }) => void;
  /** shows the right message for a failed save; the caller keeps its form state */
  storageFailed: (e: unknown) => void;
}

const FeedbackContext = createContext<FeedbackCtx | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const { t } = useApp();
  const [pending, setPending] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);

  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => setPending({ ...o, resolve })), []);
  const toast = useCallback((text: string, opts?: { kind?: 'info' | 'error'; action?: Toast['action'] }) => {
    const id = ++seq.current;
    setToasts((l) => [...l.slice(-2), { id, text, kind: opts?.kind ?? 'info', action: opts?.action }]);
    window.setTimeout(() => setToasts((l) => l.filter((x) => x.id !== id)), opts?.action ? 8000 : 4500);
  }, []);
  const storageFailed = useCallback(
    (e: unknown) => {
      const kind = e instanceof StorageError ? e.kind : 'unknown';
      toast(t.storageErrors[kind], { kind: 'error' });
    },
    [t, toast],
  );

  const close = (v: boolean) => {
    pending?.resolve(v);
    setPending(null);
  };

  return (
    <FeedbackContext.Provider value={{ confirm, toast, storageFailed }}>
      {children}
      <Dialog
        open={pending !== null}
        onClose={() => close(false)}
        title={pending?.title ?? t.common.confirm}
        footer={
          <>
            <Button onClick={() => close(false)}>{t.common.cancel}</Button>
            <Button variant={pending?.danger ? 'danger' : 'primary'} onClick={() => close(true)}>
              {pending?.confirmLabel ?? t.common.confirm}
            </Button>
          </>
        }
      >
        <p>{pending?.message}</p>
      </Dialog>
      <div className="toasts" aria-live="polite" aria-atomic="false">
        {toasts.map((x) => (
          <div key={x.id} className={`toast${x.kind === 'error' ? ' error' : ''}`} role={x.kind === 'error' ? 'alert' : 'status'}>
            <span style={{ flex: 1 }}>{x.text}</span>
            {x.action && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  x.action!.run();
                  setToasts((l) => l.filter((y) => y.id !== x.id));
                }}
              >
                {x.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </FeedbackContext.Provider>
  );
}

export function useFeedback(): FeedbackCtx {
  const c = useContext(FeedbackContext);
  if (!c) throw new Error('useFeedback outside FeedbackProvider');
  return c;
}

// ---------------------------------------------------------------- misc

export function Notice({ kind = 'info', children, icon }: { kind?: 'info' | 'warn' | 'danger' | 'ok'; children: ReactNode; icon?: IconName }) {
  const name: IconName = icon ?? (kind === 'warn' || kind === 'danger' ? 'warning' : kind === 'ok' ? 'check' : 'info');
  return (
    <div className={`notice ${kind === 'info' ? '' : kind}`} role={kind === 'danger' ? 'alert' : undefined}>
      <Icon name={name} />
      <div style={{ minWidth: 0 }}>{children}</div>
    </div>
  );
}

export function Empty({ icon, children, action }: { icon: IconName; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <Icon name={icon} size={36} />
      <p style={{ maxWidth: 46 + 'ch' }}>{children}</p>
      {action}
    </div>
  );
}

export function PageHead({ title, lead, actions }: { title: string; lead?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="page-head">
      <div className="row-between">
        <h1>{title}</h1>
        {actions && <div className="row">{actions}</div>}
      </div>
      {lead && <p className="lead">{lead}</p>}
    </header>
  );
}

export function Disclosure({ title, children, open }: { title: ReactNode; children: ReactNode; open?: boolean }) {
  return (
    <details className="disclosure" open={open}>
      <summary>{title}</summary>
      <div className="disclosure-body">{children}</div>
    </details>
  );
}
