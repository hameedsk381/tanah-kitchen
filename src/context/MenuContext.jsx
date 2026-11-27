import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react'
import { getAuthHeaders } from '../utils/apiAuth'

const MenuContext = createContext(null)

/** Legacy keys — removed on mount so stale client caches cannot override the server. */
const LEGACY_STORAGE_KEYS = [
  'tanah_kitchen_custom_menu_v1',
  'tanah_kitchen_custom_menu_v2',
  'tanah_kitchen_menu_v1',
  'tanah_kitchen_menu_v2',
  'tanah_kitchen_menu_master_v3',
  'tanah_kitchen_menu_master_v4',
  'tanah_kitchen_custom_bento_v2',
  'tanah_kitchen_custom_gallery_v2'
]

function sanitizeMenuItems(items) {
  if (!Array.isArray(items)) return []
  const seenIds = new Set()
  const seenNames = new Set()
  const clean = []

  for (const item of items) {
    if (!item || !item.name) continue
    const nameKey = item.name.trim().toLowerCase()
    const idKey = item.id || `dish-${clean.length + 1}`

    if (seenNames.has(nameKey) || seenIds.has(idKey)) continue

    seenNames.add(nameKey)
    seenIds.add(idKey)
    clean.push(item)
  }

  return clean
}

async function ensureOk(res, fallback) {
  if (res.ok) return
  let message = fallback
  try {
    const body = await res.json()
    if (body && body.error) message = body.error
  } catch {
    // non-JSON error body
  }
  if (res.status === 401) {
    window.dispatchEvent(new Event('tanah:auth-expired'))
    message = 'Your admin session has expired. Please sign in again.'
  }
  throw new Error(message)
}

function clearLegacyStorage() {
  try {
    LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key))
  } catch {
    // ignore
  }
}

export function MenuProvider({ children }) {
  const [contentErrors, setContentErrors] = useState({})
  const [isServerConnected, setIsServerConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Bundled JSON is only the initial placeholder until the first server fetch completes.
  const [menuData, setMenuData] = useState({ categories: [], items: [] })
  const [bentoItems, setBentoItems] = useState([])
  const [galleryData, setGalleryData] = useState({ categories: [], items: [] })

  const refreshFromServer = useCallback(async () => {
    setIsLoading(true)
    const errors = {}

    try {
      const [menuRes, bentoRes, galleryRes] = await Promise.allSettled([
        fetch('/api/menu'),
        fetch('/api/bento'),
        fetch('/api/gallery')
      ].map(async (request) => {
        const response = await request
        if (!response.ok) throw new Error('Content unavailable')
        return response.json()
      }))

      if (menuRes.status === 'fulfilled') {
        const serverMenu = menuRes.value
        setMenuData({
          categories: serverMenu.categories || [],
          items: sanitizeMenuItems(serverMenu.items),
          config: serverMenu.config || {}
        })

      }

      if (bentoRes.status === 'fulfilled') {
        const serverBento = bentoRes.value
        if (Array.isArray(serverBento)) {
          setBentoItems(serverBento)

        }
      }

      if (galleryRes.status === 'fulfilled') {
        const serverGallery = galleryRes.value
        setGalleryData({
          categories: serverGallery.categories || [],
          items: Array.isArray(serverGallery.items) ? serverGallery.items : []
        })

      }

      if (menuRes.status === 'rejected') errors.menu = true
      if (bentoRes.status === 'rejected') errors.bento = true
      if (galleryRes.status === 'rejected') errors.gallery = true
      setContentErrors(errors)
      setIsServerConnected(Object.keys(errors).length === 0)
    } catch (err) {
      console.warn('Server fetch warning:', err)
      setContentErrors({ menu: true, bento: true, gallery: true })
      setIsServerConnected(false)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    clearLegacyStorage()
    let cancelled = false
    queueMicrotask(() => {
      if (!cancelled) refreshFromServer()
    })
    return () => { cancelled = true }
  }, [refreshFromServer])

  const [syncError, setSyncError] = useState(null)

  const handleSyncError = useCallback((err) => {
    console.error('Server sync failed:', err)
    setSyncError(err.message || 'Server sync failed. Please check your connection and try again.')
    setIsServerConnected(false)
    refreshFromServer() // Revert optimistic update
  }, [refreshFromServer])

  // Menu Methods with Server Sync
  const updateItem = useCallback((id, updatedFields) => {
    setMenuData((prev) => {
      const updated = {
        ...prev,
        items: prev.items.map((item) =>
          item.id === id ? { ...item, ...updatedFields } : item
        )
      }
      return updated
    })
    fetch(`/api/menu/item/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updatedFields)
    })
    .then(async res => {
      await ensureOk(res, 'Failed to update dish')
      setSyncError(null)
    })
    .catch(handleSyncError)
  }, [handleSyncError])

  const addItem = useCallback((newItem) => {
    const itemWithId = {
      ...newItem,
      id: newItem.id || `dish-${Date.now()}`
    }
    setMenuData((prev) => {
      const updated = {
        ...prev,
        items: [itemWithId, ...prev.items]
      }
      return updated
    })
    fetch('/api/menu/item', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(itemWithId)
    })
    .then(async res => {
      await ensureOk(res, 'Failed to add dish')
      setSyncError(null)
    })
    .catch(handleSyncError)
  }, [handleSyncError])

  const deleteItem = useCallback((id) => {
    setMenuData((prev) => {
      const updated = {
        ...prev,
        items: prev.items.filter((item) => item.id !== id)
      }
      return updated
    })
    fetch(`/api/menu/item/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getAuthHeaders({ json: false })
    })
    .then(async res => {
      await ensureOk(res, 'Failed to delete dish')
      setSyncError(null)
    })
    .catch(handleSyncError)
  }, [handleSyncError])

  // Bento Methods with Server Sync
  const updateBentoSlot = useCallback((slotIndex, updatedFields) => {
    setBentoItems((prev) => {
      const updated = prev.map((item, idx) =>
        idx === slotIndex ? { ...item, ...updatedFields } : item
      )
      return updated
    })
    fetch(`/api/bento/slot/${slotIndex}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updatedFields)
    })
    .then(async res => {
      await ensureOk(res, 'Failed to update Bento slot')
      setSyncError(null)
    })
    .catch(handleSyncError)
  }, [handleSyncError])

  const resetBento = useCallback(async () => {
    try {
      const res = await fetch('/api/bento/reset', { method: 'POST', headers: getAuthHeaders({ json: false }) })
      if (!res.ok) throw new Error('Failed to reset Bento grid')
      setSyncError(null)
      await refreshFromServer()
    } catch (e) {
      handleSyncError(e)
    }
  }, [refreshFromServer, handleSyncError])

  // Gallery Methods with Server Sync
  const addGalleryItem = useCallback((newItem) => {
    const itemWithId = {
      ...newItem,
      id: newItem.id || `gallery-${Date.now()}`
    }
    setGalleryData((prev) => {
      const updated = {
        ...prev,
        items: [itemWithId, ...prev.items]
      }
      return updated
    })
    fetch('/api/gallery/item', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(itemWithId)
    })
    .then(async res => {
      await ensureOk(res, 'Failed to add gallery photo')
      setSyncError(null)
    })
    .catch(handleSyncError)
  }, [handleSyncError])

  const updateGalleryItem = useCallback((id, updatedFields) => {
    setGalleryData((prev) => {
      const updated = {
        ...prev,
        items: prev.items.map((item) =>
          item.id === id ? { ...item, ...updatedFields } : item
        )
      }
      return updated
    })
    fetch(`/api/gallery/item/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updatedFields)
    })
    .then(async res => {
      await ensureOk(res, 'Failed to update gallery photo')
      setSyncError(null)
    })
    .catch(handleSyncError)
  }, [handleSyncError])

  const deleteGalleryItem = useCallback((id) => {
    setGalleryData((prev) => {
      const updated = {
        ...prev,
        items: prev.items.filter((item) => item.id !== id)
      }
      return updated
    })
    fetch(`/api/gallery/item/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getAuthHeaders({ json: false })
    })
    .then(async res => {
      await ensureOk(res, 'Failed to delete gallery photo')
      setSyncError(null)
    })
    .catch(handleSyncError)
  }, [handleSyncError])

  const updateGalleryItemCategory = useCallback((id, newCategory) => {
    updateGalleryItem(id, { category: newCategory })
  }, [updateGalleryItem])

  const resetGallery = useCallback(async () => {
    try {
      const res = await fetch('/api/gallery/reset', { method: 'POST', headers: getAuthHeaders({ json: false }) })
      if (!res.ok) throw new Error('Failed to reset gallery')
      setSyncError(null)
      await refreshFromServer()
    } catch (e) {
      handleSyncError(e)
    }
  }, [refreshFromServer, handleSyncError])

  const contextValue = useMemo(
    () => ({
      isServerConnected,
      contentErrors,
      isLoading,
      syncError,
      refreshFromServer,
      categories: menuData.categories || [],
      items: menuData.items || [],
      menuConfig: menuData.config || {},
      updateItem,
      addItem,
      deleteItem,
      
      
      rawMenuData: menuData,
      bentoItems,
      updateBentoSlot,
      resetBento,
      
      galleryCategories: galleryData.categories || [],
      galleryItems: galleryData.items || [],
      addGalleryItem,
      updateGalleryItem,
      deleteGalleryItem,
      updateGalleryItemCategory,
      resetGallery,
      
      
    }),
    [
      isServerConnected,
      contentErrors,
      isLoading,
      syncError,
      refreshFromServer,
      menuData,
      updateItem,
      addItem,
      deleteItem,
      
      
      bentoItems,
      updateBentoSlot,
      resetBento,
      
      galleryData,
      addGalleryItem,
      updateGalleryItem,
      deleteGalleryItem,
      updateGalleryItemCategory,
      resetGallery,
      
      
    ]
  )

  return <MenuContext.Provider value={contextValue}>{children}</MenuContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useMenu() {
  const context = useContext(MenuContext)
  if (!context) {
    throw new Error('useMenu must be used within a MenuProvider')
  }
  return context
}
