import { orderbooks, users, type CreateOrderInput, type OPEN_ORDER, type ORDERS, type POSITION, type USER } from "../store/exchange-store";
import { calculateLiquidationPrice } from "./prices";

export function get_user(userId: number): USER | undefined {
    for(const user of users) {
        if(user.userId === userId) {
            return user;
        }
    }
    return undefined;
}

export function get_user_asset_position(positions: POSITION[], symbol: string): POSITION | undefined {
    for(const position of positions) {
        if(position.market === symbol){
            return position;
        }
    }
    return undefined;
}

export function upsert_user_position(type: "LONG" | "SHORT", qty: number, margin: number, positions: POSITION[], price: number, symbol: string ) {
    const user_asset_position = get_user_asset_position(positions, symbol);
    if(user_asset_position) {
        //TODO: update user asset position
    }

    positions?.push({
        market: symbol,
        type,
        qty,
        margin,
        liquidationPrice: calculateLiquidationPrice(price, margin, qty,type)!,
        pnL: 0,
        averagePrice: price,
    });
}

export function get_user_current_order(openOrders: OPEN_ORDER[], userId: string): OPEN_ORDER | undefined {

    

    return undefined;   
}