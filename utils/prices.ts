export function calculateLiquidationPrice(price: number, margin: number, qty: number, side: string) {
    if(side === "LONG") {
        return ((price * qty) - margin) / qty;
    }
    if(side === "SHORT") {
        return ((price * qty) + margin) / qty;
    }
}