// The business being worked on. People with more than one business can switch in Settings.
import { createContext, useContext } from 'react'
import type { Workspace } from '../../shared/types'

export const WorkspaceContext = createContext<{ workspace: Workspace; reload: () => void } | null>(null)

export function useWorkspace() {
  const w = useContext(WorkspaceContext)
  if (!w) throw new Error('useWorkspace outside WorkspaceContext')
  return w
}

const KEY = 'muhurat.workspace'
export const savedWorkspaceId = () => { try { return localStorage.getItem(KEY) } catch { return null } }
export const saveWorkspaceId = (id: string) => { try { localStorage.setItem(KEY, id) } catch { /* private mode */ } }
