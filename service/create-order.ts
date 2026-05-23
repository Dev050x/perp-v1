import { get_order_id, orderbooks, users, type Bid, type CreateOrderInput } from "../store/exchange-store";
import { get_user, upsert_user_order, upsert_user_position } from "../utils/user";

export function handleLimitOrder(data: CreateOrderInput): number {

    const asset_orderbook = orderbooks[data.symbol]!;
    let qty = data.qty;
    console.log(typeof qty);
    console.log(typeof data.margin);
    console.log(typeof data.qty);

    if (data.type === "LONG") {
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
                    if (order.qty >= qty) {
                        upsert_user_position("LONG", qty, (qty * data.margin) / qty , user.positions, price, data.symbol, user.userId);
                        upsert_user_position("SHORT", qty, (qty * order.margin)/ order.qty , counter_party.positions, price, data.symbol, order.userId);
                        order.margin -= (qty * order.margin)  / qty;
                        order.qty -= qty;
                        order.qty === 0 ? availableOrders.splice(0, 1) : null;
                        order.qty === 0 ? null : order.filledQty += qty;
                        const status = order.qty === 0 ? "filled" : "partiallyFilled";
                        upsert_user_order(order.userId, status, order.orderId);
                        //TODO: need to think about margin to update here for order
                        ask.availableQty -= qty;
                        qty = 0;
                        break;

                    } else {
                        //take out entire order from the orders
                        upsert_user_position("LONG", order.qty, (order.qty* data.margin) / qty, user.positions, price, data.symbol, user.userId);
                        upsert_user_position("SHORT", order.qty, (order.qty* order.margin) / order.qty, counter_party.positions, price, data.symbol, order.userId);
                        qty -= availableQty;
                        ask.availableQty -= availableQty;
                        ask.openOrders.splice(0, 1);
                        //need to update couterparty order status to filled
                        upsert_user_order(order.userId, "filled", order.orderId);
                    }
                }

            } else {
                break;
            }
        }


        return qty;
    }

    if (data.type === "SHORT") {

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
                    if (order.qty >= qty) {
                        //TODO: also need to update other order thing(maybee)
                        upsert_user_position("SHORT", qty, (qty * data.margin) / qty , user.positions, price, data.symbol, user.userId);
                        upsert_user_position("LONG", qty, (qty * order.margin) / order.qty , counter_party.positions, price, data.symbol, order.userId);
                        order.margin =  ((qty * order.margin)  / order.qty);
                        order.qty -= qty;
                        bid.availableQty -= qty;
                        const status = order.qty === 0 ? "filled" : "partiallyFilled";
                        upsert_user_order(order.userId, status, order.orderId);
                        (order.qty === 0 ? orders.splice(0, 1) : null);
                        qty = 0;
                        break;
                    } else {
                        upsert_user_position("SHORT", order.qty, (order.qty * data.margin) / qty, user.positions, price, data.symbol, user.userId);
                        upsert_user_position("LONG", order.qty, (order.qty * order.margin) / order.qty, counter_party.positions, price, data.symbol, order.userId);
                        qty -= availableQty;
                        bid.availableQty -= availableQty;
                        orders.splice(0, 1);
                        upsert_user_order(order.userId, "filled", order.orderId);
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

    if (data.type === "LONG") {

        const asks = asset_orderbook.asks!;
        const prices: number[] = [];
        for (const [price, _] of Object.entries(asks)) {
            prices.push(parseInt(price));
        }
        prices.sort((a, b) => a - b);

        for (const price of prices) {
            if (qty === 0) {
                break;
            }
            let availableQty = asks[price]!.availableQty;
            const orders = asks[price]!.openOrders;

            for (const order of orders) {
                if (asks[price]!.availableQty === 0) {
                    break;
                }
                const user = get_user(data.userId)!;
                const counter_party = get_user(order.userId)!;


                if (order.qty >= qty) {
                    console.log("earlier margin: ", )
                    upsert_user_position("LONG", qty, (qty * data.margin) / qty, user.positions, price, data.symbol, user.userId);
                    upsert_user_position("SHORT", qty, (qty * order.margin) / order.qty, counter_party.positions, price, data.symbol, order.userId);
                    order.margin =  ((qty * order.margin)  / order.qty);
                    const status = order.qty === 0 ? "filled" : "partiallyFilled";
                    upsert_user_order(order.userId, status, order.orderId);
                    order.qty -= qty;
                    asks[price]!.availableQty -= qty;
                    qty = 0;
                    order.qty === 0 ? orders.splice(0, 1) : null;
                    break;
                } else {
                    upsert_user_position("LONG", order.qty, (order.qty * data.margin) / qty, user.positions, price, data.symbol, user.userId);
                    upsert_user_position("SHORT", order.qty, (order.qty * order.margin) / order.qty, counter_party.positions, price, data.symbol, order.userId);
                    qty -= order.qty;
                    asks[price]!.availableQty -= order.qty;
                    orders.splice(0, 1);
                    upsert_user_order(order.userId, "filled", order.orderId);
                }
            }
        }
    }

    if (data.type === "SHORT") {
        console.log("short market order received");
        const bids = asset_orderbook.bids!;
        const prices: number[] = [];
        for (const [price, _] of Object.entries(bids)) {
            prices.push(parseInt(price));
        }
        prices.sort((a, b) => (b - a));

        for (const price of prices) {
            const availableQty = bids[price]!.availableQty;
            const openOrders = bids[price]!.openOrders;
            console.log("available qty: ", availableQty);
            console.log("open orders: ", openOrders);
            if (bids[price]!.availableQty === 0) {
                break;
            }

            for (const order of openOrders) {

                const user = get_user(data.userId)!;
                const counter_party = get_user(order.userId)!;


                if (order.qty >= qty) {
                    upsert_user_position("SHORT", qty, (qty * data.margin) / qty , user.positions, price, data.symbol, user.userId);
                    upsert_user_position("LONG", qty, (qty * order.margin) / order.qty, counter_party.positions, price, data.symbol, order.userId);
                    order.margin =  ((qty * order.margin)  / order.qty);
                    order.qty -= qty;
                    //TODO: need to update orders history
                    bids[price]!.availableQty -= qty;
                    qty = 0;
                    order.qty === 0 ? openOrders.splice(0, 1) : null;
                    break;
                } else {
                    upsert_user_position("SHORT", order.qty, (order.qty * data.margin) / qty, user.positions, price, data.symbol, user.userId);
                    upsert_user_position("LONG", order.qty, ( order.qty * order.margin) / order.qty, counter_party.positions, price, data.symbol, order.userId);
                    qty -= order.qty;
                    bids[price]!.availableQty -= order.qty;
                    openOrders.splice(0, 1);
                    upsert_user_order(order.userId, "filled", order.orderId);
                }
            }
        }
    }

    return qty;

}

export function updateOrderBook(data: CreateOrderInput) {
    const asset_orderbook = orderbooks[data.symbol]!;

    if (data.type === "LONG") {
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

    if (data.type === "SHORT") {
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