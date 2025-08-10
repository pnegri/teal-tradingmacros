// Navigation History Hook
// Tracks visited symbol:account pairs and provides back navigation

// Create persistent storage atom for history outside the hook

interface Window {
  hotkey_storage?: any; // or specify a more precise type if known
}

// Create persistent storage atom for history outside the hook
if (window.hotkey_storage == null) {
  window.hotkey_storage = api.jotai.createStorageAtom('hotkeys', []);
}

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();
  
  const [rawHotkeys, setHotkey] = api.jotai.useAtom<string[]>(window.hotkey_storage);
  
  // Create current entry
  const currentEntry = `${activeSymbol}:${activeAccount}`;
  
  // Return callback that navigates back through history
  return () => {
    // Skip current entry and go to previous one
    const slotNumber = 1;

    var hotkeys = rawHotkeys
    const updatedHotkeys = [...hotkeys];
    updatedHotkeys[slotNumber] = currentEntry;
    console.log(updatedHotkeys);

    api.toast.success(`Bookmarking ${activeSymbol} on ${activeAccount} at ${slotNumber}`);
    
    setHotkey(updatedHotkeys)
  };
}