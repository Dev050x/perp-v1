import { get_order_id, orderbooks, users, type Bid, type CreateOrderInput } from "../store/exchange-store";
import { calculateLiquidationPrice } from "../utils/prices";
import { get_user, get_user_asset_position, get_user_current_order, upsert_user_position } from "../utils/user";

export function handleLimitOrder(data: CreateOrderInput): number {

    const asset_orderbook = orderbooks[data.symbol]!;
    let qty = data.qty;

    if (data.side === "buy") {
        const asks = asset_orderbook.asks!;
        const asks_price: number[] = [];
        for (const [price, _] of Object.entries(asks)) {
            asks_price.push(Number(price));
        }
        asks_price.sort((a, b) => a - b);

        for (const price of asks_price) {
            if (qty === 0) {
                break;
            }
            if (price <= data.price) {
                const ask = asks[price]!;
                let availableQty = ask.availableQty;
                const availableOrders = ask.openOrders;
                const i = 0;
                for (const order of availableOrders) {
                    if (availableQty === 0 || qty === 0) {
                        break;
                    }
                    const user = get_user(data.userId)!;
                    const counter_party = get_user(order.userId)!;
                    upsert_user_position("LONG", order.qty, data.margin, user.positions, price, data.symbol);
                    upsert_user_position("SHORT", order.qty, order.margin, counter_party.positions, price, data.symbol);
                    if (order.qty >= qty) {
                        //TODO: also need to update other order thing(maybee)
                        order.qty -= qty;
                        order.qty === 0 ? availableOrders.splice(0, 1) : null;
                        ask.availableQty -= qty;
                        qty = 0;
                        break;

                    } else {
                        //take out entire order from the orders
                        qty -= availableQty;
                        ask.availableQty -= availableQty;
                        ask.openOrders.splice(0, 1);
                    }
                }

            } else {
                break;
            }
        }


        return qty;
    }

    if (data.side === "sell") {

        const bids = asset_orderbook.bids;
        const bid_price: number[] = [];
        for (const [price, _] of Object.entries(bids)) {
            bid_price.push(parseInt(price));
        };
        bid_price.sort((a, b) => b - a);

        for (const price of bid_price) {
            if (price >= data.price) {
                const bid = bids[price]!;
                const availableQty = bid.availableQty;
                const orders = bid.openOrders;
                for (const order of orders) {
                    const user = get_user(data.userId)!;
                    const counter_party = get_user(order.userId)!;
                    console.log("counterparty: ", counter_party);
                    upsert_user_position("SHORT", order.qty, data.margin, user.positions, price, data.symbol);
                    upsert_user_position("LONG", order.qty, order.margin, counter_party.positions, price, data.symbol);
                    if (order.qty >= qty) {
                        //TODO: also need to update other order thing(maybee)
                        order.qty -= qty;
                        bid.availableQty -= qty;
                        (order.qty === 0 ? orders.splice(0, 1) : null);
                        qty = 0;
                        break;
                    } else {
                        qty -= availableQty;
                        bid.availableQty -= availableQty;
                        orders.splice(0, 1);
                    }
                }
            } else {
                break;
            }
        }


    }

    return qty;
}

export function handleMarketOrder(data: CreateOrderInput): number {
    const asset_orderbook = orderbooks[data.symbol]!;
    let qty = data.qty!;

    if (data.orderType === "LONG") {
        


    }

    if (data.orderType === "SHORT") {

    }

    return 0;

}

export function updateOrderBook(data: CreateOrderInput) {
    const asset_orderbook = orderbooks[data.symbol]!;

    if (data.side === "buy") {
        const bids = asset_orderbook.bids!;
        const price = data.price;

        (bids[price] ??= {
            availableQty: 0,
            openOrders: []
        })
        const bid = bids[data.price]!;
        bid.availableQty += data.qty;
        bid.openOrders.push({
            userId: data.userId,
            qty: data.qty,
            filledQty: 0,
            orderId: get_order_id(),
            margin: data.margin,
            createdAt: new Date(),
        });
    }

    if (data.side === "sell") {
        const asks = asset_orderbook.asks!;
        const price = data.price;
        asks[price] ??= {
            availableQty: 0,
            openOrders: []
        };
        asks[price].availableQty += data.qty;
        asks[price].openOrders.push({
            userId: data.userId,
            qty: data.qty,
            filledQty: 0,
            orderId: get_order_id(),
            margin: data.margin,
            createdAt: new Date()
        })
    }

}