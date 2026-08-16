import { CheckGlyph } from '../ui/display'

/** Round check toggle used for tasks and habits across the app. */
export function TaskCheckBox({ checked, onChange, label }: {
  checked: boolean
  onChange: () => void
  label: string
}) {
  return (
    <button
      type="button"
      className="df-checkbox"
      style={{ width: 20, height: 20, flexShrink: 0, background: 'transparent' }}
      onClick={(e) => {
        e.stopPropagation()
        onChange()
      }}
      aria-label={label}
      aria-pressed={checked}
    >
      <span
        className={`df-checkbox__box ${checked ? 'df-checkbox--checked' : ''}`}
        style={checked ? { background: 'var(--color-success)', borderColor: 'var(--color-success)' } : undefined}
        aria-hidden
      >
        {checked && <CheckGlyph />}
      </span>
    </button>
  )
}
