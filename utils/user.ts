import { orderbooks, users, type CreateOrderInput, type OPEN_ORDER, type ORDERS, type POSITION, type USER } from "../store/exchange-store";
import { calculateLiquidationPrice } from "./prices";

export function get_user(userId: number): USER | undefined {
    for (const user of users) {
        if (user.userId === userId) {
            return user;
        }
    }
    return undefined;
}

export function get_user_asset_position(positions: POSITION[], symbol: string): POSITION | undefined {
    for (const position of positions) {
        if (position.market === symbol) {
            return position;
        }
    }
    return undefined;
}

export function upsert_user_position(type: "LONG" | "SHORT", qty: number, margin: number, positions: POSITION[], price: number, symbol: string) {
    const user_asset_position = get_user_asset_position(positions, symbol);
    if (user_asset_position) {
        //TODO: update user asset position
    }

    positions?.push({
        market: symbol,
        type,
        qty,
        margin,
        liquidationPrice: calculateLiquidationPrice(price, margin, qty, type)!,
        pnL: 0,
        averagePrice: price,
    });
}

export function upsert_user_order(userId: number, status: string, orderId: number) {
    const user = get_user(userId)!;
    const user_orders = user.orders;
    let exists: ORDERS | undefined = undefined;
    for (const order of user_orders) {
        if (order.orderId === orderId) {
            exists = order;
        }
    }
    if (exists) {
        exists.status = status;
        return
    }

    
}

export function crate_user_order(data: CreateOrderInput, status: string, orderId: number){
    const user = get_user(data.userId)!;
    const user_orders = user.orders;
    user_orders.push({
        orderId,
        market: data.symbol,
        type: data.type,
        qty: data.qty,
        margin: data.margin,
        orderType: data.orderType,
        price: data.price,
        status,
    });
}