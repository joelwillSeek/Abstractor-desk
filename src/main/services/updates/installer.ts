// Downloads a release and installs it over this app. electron-updater does its own requests and
// reads the release the Build workflow made, for the repository named in package.json.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { app } from 'electron'
import { autoUpdater } from 'electron-updater'

/** macOS is left out: it only accepts updates to apps signed with an Apple certificate. */
const canReplaceItself = () => {
  if (!app.isPackaged) return false
  if (process.platform === 'win32') return true
  if (process.platform !== 'linux') return false
  if (process.env['APPIMAGE']) return true
  try {
    return readFileSync(join(process.resourcesPath, 'package-type'), 'utf8').trim() === 'deb'
  } catch {
    return false
  }
}

export const createInstaller = () => ({
  supported: canReplaceItself(),

  /** Restarts into `version`. Rejects when it could not be downloaded or installed. */
  async install(version: string, onProgress: (percent: number) => void) {
    // Nothing happens unless the user asks.
    autoUpdater.autoDownload = false
    autoUpdater.autoInstallOnAppQuit = false

    let failure: Error | null = null
    const onError = (error: Error) => {
      failure = error
    }
    const onDownload = ({ percent }: { percent: number }) => onProgress(Math.round(percent))
    autoUpdater.on('error', onError)
    autoUpdater.on('download-progress', onDownload)
    try {
      const found = await autoUpdater.checkForUpdates()
      if (found?.updateInfo.version !== version) {
        throw new Error('The release changed. Check again.')
      }
      await autoUpdater.downloadUpdate()
      // An AppImage starts the new copy while this one is still closing.
      app.releaseSingleInstanceLock()
      autoUpdater.quitAndInstall()
      // A refused password, for one, is only reported through the event.
      if (failure) {
        app.requestSingleInstanceLock()
        throw failure
      }
    } finally {
      autoUpdater.off('error', onError)
      autoUpdater.off('download-progress', onDownload)
    }
  }
})

export type Installer = ReturnType<typeof createInstaller>
