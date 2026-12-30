import { PLATFORM_META } from '../../../../shared/platform'
import { PLATFORMS, type Platform } from '../../../../shared/types'
import { Card } from '../../components/ui/Card'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { useUiStore } from '../../stores/ui'

export const PlatformFilter = ({ count, platform }: { count: number; platform: Platform }) => {
  const filter = useUiStore((state) => state.platformFilter)
  const setFilter = useUiStore((state) => state.setPlatformFilter)

  return (
    <Card className="flex flex-wrap items-center justify-between gap-3 px-4 py-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-label-sm text-on-surface-variant">Platform</span>
        <SegmentedControl
          label="Filter commands by platform"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All' },
            ...PLATFORMS.map((value) => ({ value, ...PLATFORM_META[value] }))
          ]}
        />
      </div>
      <span className="text-body-sm text-on-surface-variant">
        Showing {count} {count === 1 ? 'tool' : 'tools'} · {PLATFORM_META[platform].label} commands
      </span>
    </Card>
  )
}
