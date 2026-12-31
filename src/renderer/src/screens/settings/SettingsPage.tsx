import { AppearanceSection } from './AppearanceSection'
import { SecuritySection } from './SecuritySection'
import { ShortcutsSection } from './ShortcutsSection'
import { SyncSection } from './SyncSection'

export const SettingsPage = () => (
  <>
    <AppearanceSection />
    <SecuritySection />
    <SyncSection />
    <ShortcutsSection />
  </>
)
