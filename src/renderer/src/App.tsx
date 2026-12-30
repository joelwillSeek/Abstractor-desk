import { AnimatePresence, MotionGlobalConfig } from 'motion/react'
import { useEffect } from 'react'
import { TitleBar } from './components/layout/TitleBar'
import { Toast } from './components/ui/Toast'
import { useLock } from './queries/lock'
import { useSettings } from './queries/settings'
import { LockScreen } from './screens/lock/LockScreen'
import { useToastStore } from './stores/toast'
import { Workspace } from './Workspace'

export const App = () => {
  const { state: lock } = useLock()
  const { accent, animations } = useSettings().settings
  const toast = useToastStore((state) => state.toast)
  const clearToast = useToastStore((state) => state.clear)

  // theme.css picks the accent colors from this attribute.
  useEffect(() => {
    document.documentElement.dataset.accent = accent
  }, [accent])

  // Motion has its own switch; theme.css handles the CSS animations.
  useEffect(() => {
    MotionGlobalConfig.skipAnimations = !animations
    document.documentElement.dataset.motion = animations ? 'on' : 'off'
  }, [animations])

  return (
    <div className="flex h-screen flex-col">
      {lock?.locked && (
        <>
          <TitleBar />
          <LockScreen />
        </>
      )}
      {lock && !lock.locked && <Workspace />}
      <AnimatePresence>
        {toast && <Toast key={toast.id} {...toast} onDone={clearToast} />}
      </AnimatePresence>
    </div>
  )
}
