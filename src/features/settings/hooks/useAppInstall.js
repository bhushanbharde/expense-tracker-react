import { useState } from 'react';

export function useAppInstall({ installPrompt }) {
  const [showInstructions, setShowInstructions] = useState(false);
  const [installing, setInstalling] = useState(false);

  async function handleInstall() {
    if (!installPrompt) {
      setShowInstructions(true);
      return;
    }

    setInstalling(true);
    try {
      await installPrompt.prompt();
      const result = await installPrompt.userChoice;
      if (result.outcome === 'dismissed') setShowInstructions(false);
    } catch (error) {
      console.error('[PWA] Installation failed:', error);
    } finally {
      setInstalling(false);
    }
  }

  return {
    showInstructions,
    installing,
    handleInstall,
    dismissInstructions: () => setShowInstructions(false)
  };
}
