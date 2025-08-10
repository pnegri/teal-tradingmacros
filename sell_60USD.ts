// Limit Buy at Bid Hook
// This places a limit buy order at the current best bid price

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();
  
  // Get market data using the hook
  const market = api.hooks.useMarket(activeSymbol, activeAccount);
  const ticker = api.hooks.useTicker(activeSymbol, activeAccount);
  const exchangeName = api.utils.getExchangeNameFromAccountName(activeAccount);

  return async () => {
    if (!ticker) {
      api.toast.error('No ticker data available');
      return;
    }

    const notionalSize = 100; // Default size in USD
    const nativeSize = api.utils.convertNotionalToNative(notionalSize, activeSymbol, activeAccount);
    
    // Use getNearTouchPrice to get the best bid price for a buy order
    const price = api.utils.getNearTouchPrice(
      api.constants.OrderSide.Buy,
      ticker,
      market,
      exchangeName
    );
    
    if (!price || price <= 0) {
      api.toast.error('Unable to determine bid price');
      return;
    }
    
    // Place limit buy at near touch price (bid)
    const result = await api.orders.placeLimitOrder(
      activeSymbol, 
      activeAccount, 
      api.constants.OrderSide.Sell,
      {
        amount: nativeSize,
        price: price,
        timeInForce: api.constants.OrderTimeInForce.GoodTillCancel // Maker only order
      }
    );
    
    if (result.success) {
      const decimals = market?.precision?.price || 2;
      api.toast.success(`Limit buy placed at $${price.toFixed(decimals)}`);
    } else {
      api.toast.error(result.error || 'Failed to place order');
    }
  };
}