import { AnimatePresence, motion } from 'motion/react'
import { CADENCES, type Cadence } from '../../../../shared/types'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { SelectField } from '../../components/ui/SelectField'
import { TextField } from '../../components/ui/TextField'
import type { ToolFields } from './useToolForm'

const CADENCE_LABELS: Record<Cadence, string> = {
  daily: 'Every day',
  weekdays: 'Weekdays (Mon–Fri)',
  hourly: 'Every hour, at these minutes',
  once: 'Once, next time it is this time'
}

type Props = {
  fields: Pick<ToolFields, 'trigger' | 'time' | 'cadence'>
  onChange: (patch: Partial<ToolFields>) => void
}

export const ScheduleCard = ({ fields, onChange }: Props) => (
  <div className="flex flex-col gap-3 rounded-md border border-outline-variant bg-muted p-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-col gap-1">
        <span className="text-title-sm">Auto-Run &amp; Schedule</span>
        <span className="text-body-sm text-on-surface-variant">
          Schedules run while Abstractor is open or in the tray.
        </span>
      </div>
      <SegmentedControl
        label="Auto-run trigger"
        value={fields.trigger}
        onChange={(trigger) => onChange({ trigger })}
        options={[
          { value: 'off', label: 'Manual only', icon: 'touch_app' },
          { value: 'launch', label: 'On app launch', icon: 'bolt' },
          { value: 'schedule', label: 'Scheduled time', icon: 'schedule' }
        ]}
      />
    </div>
    <AnimatePresence initial={false}>
      {fields.trigger === 'schedule' && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden"
        >
          <div className="grid grid-cols-1 gap-3 border-t border-outline-variant pt-2 sm:grid-cols-2">
            <TextField
              label="Run at Time"
              type="time"
              mono
              required
              value={fields.time}
              onChange={(event) => onChange({ time: event.target.value })}
            />
            <SelectField
              label="Repeat"
              value={fields.cadence}
              onChange={(event) => onChange({ cadence: event.target.value as Cadence })}
            >
              {CADENCES.map((cadence) => (
                <option key={cadence} value={cadence}>
                  {CADENCE_LABELS[cadence]}
                </option>
              ))}
            </SelectField>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
)
