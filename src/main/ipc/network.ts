import { TO_SYSTEM } from '../../shared/ipc'
import type { NetworkLog } from '../services/network/networkLog'
import type { Handle } from './handle'

export const registerNetworkHandlers = (handle: Handle, log: NetworkLog) => {
  handle(TO_SYSTEM.networkList, () => log.list())
  handle(TO_SYSTEM.networkClear, () => log.clear())
}
