import type { Request, Response } from "express";
import { handleLimitOrder, handleMarketOrder, updateOrderBook } from "../service/create-order";
import { orderbooks, type CreateOrderInput } from "../store/exchange-store";

export function createOrder(req: Request, res: Response) {
    const data: CreateOrderInput = req.body;
    //TODO: check have enough usd
    if (data.side === "buy") {
        if (data.orderType === "limit") {
            const remaining_qty = handleLimitOrder(data);
            if (remaining_qty !== 0) {
                data.qty = remaining_qty;
                updateOrderBook(data);
            }
            console.log("orderbook after the user order: ", orderbooks);
        }
        if (data.type === "market") {
            const remaining_qty = handleMarketOrder(data);
            data.qty = remaining_qty;
            updateOrderBook(data);
        }
    }

    if (data.side === "sell") {
        if (data.orderType === "limit") {
            const remaining_qty = handleLimitOrder(data);
            if (remaining_qty !== 0) {
                data.qty = remaining_qty;
                updateOrderBook(data);
            }
            console.log("orderbook after the user order: ", orderbooks);
        }
        if (data.type === "market") {
            const remaining_qty = handleMarketOrder(data);
            data.qty = remaining_qty;
            updateOrderBook(data);
        }
    }

    res.json({
        success: true,
    });

}