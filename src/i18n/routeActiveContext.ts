import { createContext, useContext } from 'react'

export const RouteActiveContext = createContext(true)

export function useRouteActive(): boolean {
  return useContext(RouteActiveContext)
}
