export function calculateLiquidationPrice(price: number, margin: number, qty: number, side: string):number {
    price = Number(price);
    qty = Number(qty);
    margin = Number(margin);
    if(side === "LONG") {
        return ((price * qty) - margin) / qty;
    }
    else{
        return ((price * qty) + margin) / qty;
    }
}