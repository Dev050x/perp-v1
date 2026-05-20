import type { Request, Response } from "express";
import { handleLimitOrder, handleMarketOrder, updateOrderBook } from "../service/create-order";
import { get_order_id, orderbooks, users, type CreateOrderInput } from "../store/exchange-store";
import { crate_user_order } from "../utils/user";

export function createOrder(req: Request, res: Response) {
    const data: CreateOrderInput = req.body;
    const orderId = get_order_id();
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
                updateOrderBook(data);
                crate_user_order(data, status, orderId);
            }
        }
        if (data.orderType === "market") {
            const remaining_qty = handleMarketOrder(data);
            const status = (data.qty === remaining_qty ? "open" : "partiallyFilled");
            crate_user_order(data, status, orderId);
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
                updateOrderBook(data);
                crate_user_order(data, status, orderId);
            }
        }
        if (data.orderType === "market") {
            const remaining_qty = handleMarketOrder(data);
            const status = (data.qty === remaining_qty ? "open" : "partiallyFilled");
            crate_user_order(data, status, orderId);
        }
    }

    res.json({
        success: true,
        orderbooks: orderbooks,
        users: users,
    });

}