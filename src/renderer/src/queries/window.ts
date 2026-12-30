import { useQuery } from '@tanstack/react-query'
import { keys } from './keys'

export const useMaximized = () =>
  useQuery({ queryKey: keys.maximized, queryFn: window.api.window.isMaximized }).data ?? false
