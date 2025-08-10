// Navigation History Hook
// Tracks visited symbol:account pairs and provides back navigation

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
  
  var atomStorage = window.hotkey_storage;
  const [hotkeys, setHotkey] = api.jotai.useAtom<string[]>(atomStorage);
  
  // Return callback that navigates back through history
  return () => {
    
    // Parse the entry
    const slotNumber = 1
    if (!hotkeys[slotNumber]) {
      api.toast.warning('No symbol stored here.');
      return;
    }

    const [symbol, account] = hotkeys[slotNumber].split(':');
    
    if (!symbol || !account) {
      api.toast.error('Invalid symbol hotkey format');
      return;
    }
    
    api.utils.setActiveSymbol(symbol, account);
  };
}