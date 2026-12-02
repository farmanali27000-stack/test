import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { useAuth } from '../hooks/useAuth.js'
import { WishlistContext } from './wishlistContext.js'

export default function WishlistProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id ?? null

  // The saved list is stored together with the user it belongs to
  const [loaded, setLoaded] = useState({ userId: null, designs: [], error: '' })

  // Whenever someone logs in (or a different user logs in), load their wishlist
  useEffect(() => {
    if (!userId) return undefined
    let cancelled = false

    api('/wishlist')
      .then((data) => {
        if (!cancelled) setLoaded({ userId, designs: data.designs, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setLoaded({ userId, designs: [], error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  // A list that belongs to someone else (or nobody) counts as empty
  const isCurrent = userId !== null && loaded.userId === userId
  const designs = isCurrent ? loaded.designs : []
  const loading = userId !== null && !isCurrent
  const error = isCurrent ? loaded.error : ''

  const isSaved = (designId) => designs.some((design) => design._id === designId)

  // Saves the design if it is not saved yet, removes it if it is.
  // The list changes only after the server has confirmed, so the screen never lies.
  async function toggle(design) {
    const saved = isSaved(design._id)

    try {
      await api(`/wishlist/${design._id}`, { method: saved ? 'DELETE' : 'POST' })
    } catch (err) {
      // Removing something that is already gone is fine
      if (!(saved && err.status === 404)) throw err
    }

    setLoaded((previous) => {
      const base = previous.userId === userId ? previous.designs : []
      const others = base.filter((item) => item._id !== design._id)
      return { userId, designs: saved ? others : [design, ...others], error: '' }
    })
  }

  return (
    <WishlistContext.Provider value={{ designs, loading, error, isSaved, toggle }}>
      {children}
    </WishlistContext.Provider>
  )
}
