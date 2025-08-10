// Stop at 1% of position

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

    const closeSide = position.side === api.constants.PositionSide.Long 
        ? api.constants.OrderSide.Sell 
        : api.constants.OrderSide.Buy;

    const stopRange = position.side === api.constants.PositionSide.Long 
        ? 1 - 0.01
        : 1 + 0.01;

    const result = await api.orders.placeStopLossOrder(position.symbol, position.account, closeSide, {
      amount: position.contracts,
      price: position.entryPrice * stopRange,
      triggerType: "mark_price"
    });
  };
}