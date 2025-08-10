// Smart scan navigation

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount } = api.hooks;
  const [currentSymbol,setCurrentSymbol] = useActiveSymbol();
  const [currentAccount] = useActiveAccount();

  // Return the callback function that will be executed when the hotkey is pressed
  return async () => {
    const markets = api.exchange.getMarkets(currentAccount);
    const tickers = api.exchange.getTickers(currentAccount);
    const filteredSortedTickers = tickers
    // Filter: symbol ends with 'USDT' AND quoteVolume > 25MM
    .filter(ticker =>
      ticker.symbol.endsWith('USDT') &&
      ticker.quoteVolume > 25_000_000
    )

    // Sort: absolute percentage change DESC
    .sort((a, b) =>
      Math.abs(b.percentage) - Math.abs(a.percentage)
    );
    const symbols = filteredSortedTickers.map(t => t.symbol);
    const currentIndex = symbols.indexOf(currentSymbol);

    if (currentIndex === -1) {
      api.toast.error("Cannot find current symbol.")
      return;
    }

    // Calculate next and previous with cycling
    const nextIndex = (currentIndex + 1) % symbols.length;
    const prevIndex = (currentIndex - 1 + symbols.length) % symbols.length;

    // const nextSymbol = symbols[nextIndex];
    const previousSymbol = symbols[prevIndex];

    setCurrentSymbol(previousSymbol);
  }
}