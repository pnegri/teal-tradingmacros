function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount, usePositions } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();
  const positions = usePositions({ account: activeAccount, symbol: activeSymbol });

  return async () => {
    const position = positions.find(p => p.symbol === activeSymbol && p.contracts !== 0);

    if (!position) {
      api.toast.info('No active position');
      return;
    }
    
    // api.toast.info(position.unrealizedPnl.toFixed(2));
    // api.toast.info(position.entryPrice.toFixed(2));
    // api.toast.info(position.contracts.toFixed(2));
    // Stop loss order (at zero)
    // Exchange Error: "tpSize" and "takeProfit" or "slSize" and "stopLoss" need to input in pairs and must set at least one pair when tpslMode is Partial.
    const closeSide = position.side === api.constants.PositionSide.Long 
        ? api.constants.OrderSide.Sell 
        : api.constants.OrderSide.Buy;

    if (!position.ticker) return;

    const profitRange = position.side === api.constants.PositionSide.Long 
    ? 1 + 0.0025
    : 1 - 0.0025;

    const result = await api.orders.placeLimitOrder(position.symbol, position.account, closeSide, {
      amount: position.contracts,
      price: position.entryPrice * profitRange,
      reduceOnly: true
    });
  };
}