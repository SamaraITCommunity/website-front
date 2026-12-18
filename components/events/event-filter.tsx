import * as Select from '@radix-ui/react-select'
import styles from './events.module.css'

type EventFilterProps = {
  triggerClassName?: string
  descriptions?: Record<string, string>
  placeholderOnly?: boolean
  invalid?: boolean
  required?: boolean
  label: string
  allLabel: string
  value: string
  onChange: (value: string) => void
  options: readonly (readonly [value: string, label: string])[]
}

const all = '__all'

export function EventFilter({ label, allLabel, value, onChange, options, triggerClassName, descriptions, placeholderOnly = false, invalid, required }: EventFilterProps) {
  return (
    <Select.Root required={required} value={value || (placeholderOnly ? '' : all)} onValueChange={next => onChange(next === all ? '' : next)}>
      <Select.Trigger className={triggerClassName ?? styles.filterTrigger} aria-label={label} aria-invalid={invalid} data-filtered={value !== ''}>
        <Select.Value placeholder={allLabel} />
        <Select.Icon className={styles.filterChevron}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content className={styles.filterMenu} position="popper" sideOffset={6} align="start">
          <Select.Viewport className={styles.filterViewport}>
            {(placeholderOnly ? options : [[all, allLabel], ...options] as const).map(([id, title]) => (
              <Select.Item key={id} value={id} className={styles.filterItem}>
                <span className={styles.filterOptionText}>
                  <Select.ItemText>{title}</Select.ItemText>
                  {descriptions?.[id] && <small>{descriptions[id]}</small>}
                </span>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  )
}
