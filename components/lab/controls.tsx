'use client';

import { useId, type ReactNode } from 'react';

export function Panel({ title = 'Controls', children, foot }: { title?: string; children: ReactNode; foot?: ReactNode }) {
  return (
    <aside className="xp-panel" aria-label={title}>
      <p className="mono xp-panel__title">{title}</p>
      <div className="xp-panel__body">{children}</div>
      {foot && <div className="xp-panel__foot">{foot}</div>}
    </aside>
  );
}

/** Single-choice segmented control: aria-pressed buttons inside a labelled group. */
export function Seg<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; disabled?: boolean }[];
  onChange: (v: T) => void;
  disabled?: boolean;
}) {
  return (
    <div className="xp-field">
      <span className="mono xp-field__label" aria-hidden="true">
        {label}
      </span>
      <div className="seg xp-seg" role="group" aria-label={label}>
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={value === o.value} disabled={disabled || o.disabled} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  format = (v) => v.toFixed(2),
  disabled,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  disabled?: boolean;
}) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="xp-field xp-slider">
      <label className="mono xp-field__label" htmlFor={id}>
        <span>{label}</span>
        <output htmlFor={id} className="xp-slider__out">
          {format(value)}
        </output>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={format(value)}
        style={{ ['--pct' as string]: `${pct}%` }}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  );
}

export function Toggle({ label, checked, onChange, hint, disabled }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string; disabled?: boolean }) {
  const id = useId();
  return (
    <div className="xp-toggle">
      <input id={id} type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <label htmlFor={id}>
        <span className="xp-toggle__track" aria-hidden="true" />
        <span className="xp-toggle__text">
          {label}
          {hint && <small>{hint}</small>}
        </span>
      </label>
    </div>
  );
}

export function Btn({ children, onClick, pressed, disabled, label }: { children: ReactNode; onClick: () => void; pressed?: boolean; disabled?: boolean; label?: string }) {
  return (
    <button type="button" className="ctl" onClick={onClick} aria-pressed={pressed} disabled={disabled} aria-label={label}>
      {children}
    </button>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <div className="xp-row">{children}</div>;
}
