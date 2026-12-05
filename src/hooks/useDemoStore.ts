import { useEffect, useState, useCallback } from 'react'
import {
  ensureSeeded,
  getActivityLog,
  getStore,
  subscribeToStoreChanges,
} from '../services/documentService'
import type { ActivityEvent, DemoStore } from '../types'

export function useDemoStore() {
  const [store, setStore] = useState<DemoStore>(() => ensureSeeded())

  const refresh = useCallback(() => {
    setStore(getStore())
  }, [])

  useEffect(() => {
    return subscribeToStoreChanges(refresh)
  }, [refresh])

  return { store, refresh }
}

export function useActivityLog() {
  const [events, setEvents] = useState<ActivityEvent[]>(() => getActivityLog())

  const refresh = useCallback(() => {
    setEvents(getActivityLog())
  }, [])

  useEffect(() => {
    return subscribeToStoreChanges(refresh)
  }, [refresh])

  return { events, refresh }
}
