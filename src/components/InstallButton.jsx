import { useEffect, useState } from 'react'
export default function InstallButton() {
  const [deferred, setDeferred] = useState(null)
  const [isAndroid, setIsAndroid] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  useEffect(() => {
    setIsAndroid(/Android/i.test(navigator.userAgent))
    const handler = (e) => { e.preventDefault(); setDeferred(e) }
    window.addEventListener('beforeinstallprompt', handler)
    if (window.matchMedia('(display-mode: standalone)').matches) setIsInstalled(true)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])
  if (!isAndroid) return null
  if (isInstalled) return <p style={{ background: '#dcfce7', padding: 12, borderRadius: 8, textAlign: 'center', fontWeight: 700 }}>âœ… Cutz App Installed</p>
  async function install() {
    if (deferred) {
      deferred.prompt()
      const { outcome } = await deferred.userChoice
      if (outcome === 'accepted') setDeferred(null)
    } else {
      alert('Open Chrome menu (â‹®) â†’ Install app / Add to Home screen')
    }
  }
  return <button onClick={install} style={{ width: '100%', padding: '14px', background: '#111827', color: 'white', border: 'none', borderRadius: 10, fontWeight: 800, cursor: 'pointer', marginBottom: 16, fontSize: 15 }}>ðŸ“² Install Cutz App</button>
}

