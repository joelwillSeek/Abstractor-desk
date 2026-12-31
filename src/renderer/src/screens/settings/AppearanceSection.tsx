import { ACCENTS, THEMES, type StartPage } from '../../../../shared/types'
import { Card } from '../../components/ui/Card'
import { Checkbox } from '../../components/ui/Checkbox'
import { PanelHeader } from '../../components/ui/PanelHeader'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { SelectField } from '../../components/ui/SelectField'
import { useSettings } from '../../queries/settings'

const PAGE_LABELS: Record<StartPage, string> = {
  'quick-launch': 'Quick Launch',
  'auto-run': 'Auto Run',
  mcp: 'MCP Server',
  drive: 'Google Drive',
  settings: 'Settings'
}

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)
const options = <T extends string>(values: readonly T[]) =>
  values.map((value) => ({ value, label: value === 'slate' ? 'Blue' : capitalize(value) }))

export const AppearanceSection = () => {
  const { settings, update } = useSettings()

  return (
    <Card>
      <PanelHeader title="Appearance" description="Theme and personalization." />
      <div className="flex flex-col items-start gap-4 p-4">
        <span className="text-label-sm text-on-surface-variant">Theme</span>
        <SegmentedControl
          label="Theme"
          value={settings.theme}
          onChange={(theme) => update({ theme })}
          options={options(THEMES)}
        />
        <span className="text-label-sm text-on-surface-variant">Accent color</span>
        <SegmentedControl
          label="Accent color"
          value={settings.accent}
          onChange={(accent) => update({ accent })}
          options={options(ACCENTS)}
        />
        <SelectField
          label="Open on"
          className="w-60"
          value={settings.startPage}
          onChange={(event) => update({ startPage: event.target.value as StartPage })}
        >
          {Object.entries(PAGE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <Checkbox
          label="Show the summary cards"
          checked={settings.showStats}
          onChange={(event) => update({ showStats: event.target.checked })}
        />
        <Checkbox
          label="Use the app's own title bar (reopens the window)"
          checked={settings.customTitleBar}
          onChange={(event) => update({ customTitleBar: event.target.checked })}
        />
        <Checkbox
          label="Animations"
          checked={settings.animations}
          onChange={(event) => update({ animations: event.target.checked })}
        />
      </div>
    </Card>
  )
}
