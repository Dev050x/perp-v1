import { getOrCreateLongHeap, getOrCreateShortHeap, set, shortHeap, users, type CreateOrderInput, type OPEN_ORDER, type ORDERS, type POSITION, type USER } from "../store/exchange-store";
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

export function upsert_user_position(type: "LONG" | "SHORT", qty: number, margin: number, positions: POSITION[], price: number, symbol: string, userId: number) {
    const user_asset_position = get_user_asset_position(positions, symbol);
    //TODO: check entire if
    if (user_asset_position) {
        if (user_asset_position.type === type) {
            //need to ignore
            console.log("user position before new same position added: ", user_asset_position);
            const new_average_price = (((user_asset_position.averagePrice * user_asset_position.qty) + (qty * price)) / (qty + user_asset_position.qty));
            const new_liquidation_price = calculateLiquidationPrice(new_average_price, user_asset_position.margin + margin, user_asset_position.qty + qty, type)!;
            user_asset_position.qty += qty;
            user_asset_position.margin += margin;
            user_asset_position.liquidationPrice = new_liquidation_price,
                user_asset_position.averagePrice = new_average_price;

            set.add(`${userId}-${user_asset_position.liquidationPrice}-${symbol}-${user_asset_position.type}`);
            const heap = type === "LONG" ? getOrCreateLongHeap(symbol) : getOrCreateShortHeap(symbol);
            heap.enqueue({ liqPrice: new_liquidation_price, userId });
            console.log("user position after new same position added: ", user_asset_position);

        } else {
            //TODO: need to update user balance
            const released_margin = user_asset_position.margin * (qty / user_asset_position.qty);
            if (user_asset_position.qty < qty) {
                set.add(`${userId}-${user_asset_position.liquidationPrice}-${symbol}`);
                user_asset_position.market = type;
                // margin will decrease(release margin directly go to the user balance)
                user_asset_position.margin -= released_margin;
                user_asset_position.qty = qty - user_asset_position.qty;
                user_asset_position.liquidationPrice = calculateLiquidationPrice(user_asset_position.averagePrice, user_asset_position.margin, user_asset_position.qty, user_asset_position.market)!;
                set.add(`${userId}-${user_asset_position.liquidationPrice}-${symbol}-${user_asset_position.type}`);
                const heap = user_asset_position.type === "LONG" ? getOrCreateLongHeap(symbol) : getOrCreateShortHeap(symbol);
                heap.enqueue({ liqPrice: user_asset_position.liquidationPrice, userId });
                console.log("user position after new same position added: ", user_asset_position);
                // TODO: pnl
            } else {
                const index = user_asset_position.qty === qty ? (positions.findIndex(position => position.market === type)) : -1;
                set.add(`${userId}-${user_asset_position.liquidationPrice}-${symbol}`);
                if (index !== -1) {
                    positions.splice(index, 1);
                    return;
                }
                user_asset_position.qty -= qty;
                user_asset_position.margin -= released_margin;
                user_asset_position.liquidationPrice = calculateLiquidationPrice(user_asset_position.averagePrice, user_asset_position.margin, user_asset_position.qty, user_asset_position.market)!;
                set.add(`${userId}-${user_asset_position.liquidationPrice}-${symbol}-${type}`);
                const heap = user_asset_position.type === "LONG" ? getOrCreateLongHeap(symbol) : getOrCreateShortHeap(symbol);
                heap.enqueue({ liqPrice: user_asset_position.liquidationPrice, userId });
                console.log("user position after new same position added: ", user_asset_position);
            }
        }

        return;
    }
    console.log("value getting by position function: ", price, margin, qty, type);
    const liqPrice = calculateLiquidationPrice(price, margin, qty, type)!;
    positions?.push({
        market: symbol,
        type,
        qty,
        margin,
        liquidationPrice: liqPrice,
        pnL: 0,
        averagePrice: price,
    });
    const heap = type === "LONG" ? getOrCreateLongHeap(symbol) : getOrCreateShortHeap(symbol);
    heap.enqueue({ liqPrice: liqPrice, userId: userId });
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

export function crate_user_order(data: CreateOrderInput, status: string, orderId: number) {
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