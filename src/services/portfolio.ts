export type Position = {
  id: string
  symbol: string
  quantity: number
  totalCost: number
  openedAt: string
}

export function markPosition(quantity: number, totalCost: number, price: number) {
  const marketValue = quantity * price
  const unrealized = marketValue - totalCost
  const returnPct = totalCost === 0 ? null : (unrealized / totalCost) * 100
  return { marketValue, unrealized, returnPct, averageCost: quantity === 0 ? null : totalCost / quantity }
}

export function buyCost(quantity: number, price: number, fee: number) {
  return quantity * price + fee
}
