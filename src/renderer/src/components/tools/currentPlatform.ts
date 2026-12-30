import { toPlatform } from '../../../../shared/platform'

export const currentPlatform = toPlatform(window.api.window.os)
