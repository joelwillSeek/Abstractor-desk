import { AppearanceSection } from './AppearanceSection'
import { SecuritySection } from './SecuritySection'
import { ShortcutsSection } from './ShortcutsSection'
import { SyncSection } from './SyncSection'
import { UpdatesSection } from './UpdatesSection'

export const SettingsPage = () => (
  <>
    <AppearanceSection />
    <SecuritySection />
    <SyncSection />
    <UpdatesSection />
    <ShortcutsSection />
  </>
)
