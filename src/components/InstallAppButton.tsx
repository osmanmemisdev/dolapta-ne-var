import { useEffect, useState } from 'react'
import Icon from './Icon'

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

export default function InstallAppButton() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
    }
    const onInstalled = () => setInstallPrompt(null)

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (!installPrompt) return null

  const installApp = async () => {
    const prompt = installPrompt
    await prompt.prompt()
    await prompt.userChoice
    setInstallPrompt(null)
  }

  return (
    <button className="install-app-button" type="button" aria-label="Uygulamayı yükle" title="Uygulamayı yükle" onClick={() => { void installApp() }}>
      <Icon name="install" size={18} />
    </button>
  )
}
