import type { Request, Response } from "express";
import { handleLimitOrder, handleMarketOrder, updateOrderBook } from "../service/create-order";
import { orderbooks, users, type CreateOrderInput } from "../store/exchange-store";

export function createOrder(req: Request, res: Response) {
    const data: CreateOrderInput = req.body;
    //TODO: check have enough usd
    if (data.type === "LONG") {
        if (data.orderType === "limit") {
            if (data.price === undefined || data.price === null) {
                return res.json({
                    success: false,
                })
            }
            const remaining_qty = handleLimitOrder(data);
            if (remaining_qty !== 0) {
                const status = (data.qty === remaining_qty ? "open" : "partiallyFilled");
                data.qty = remaining_qty;
                updateOrderBook(data, status);
            }
        }
        if (data.orderType === "market") {
            handleMarketOrder(data);
        }
    }

    if (data.type === "SHORT") {
        if (data.orderType === "limit") {
            if (data.price === undefined || data.price === null) {
                return res.json({
                    success: false,
                })
            }
            const remaining_qty = handleLimitOrder(data);
            if (remaining_qty !== 0) {
                const status = (data.qty === remaining_qty ? "open" : "partiallyFilled");
                data.qty = remaining_qty;
                updateOrderBook(data, status);
            }
        }
        if (data.orderType === "market") {
            console.log("received the sell market order");
            handleMarketOrder(data);
        }
    }

    res.json({
        success: true,
        orderbooks: orderbooks,
        users: users,
    });

}