import type { Request, Response } from "express";

export function createOrder(req: Request, res: Response) {
    res.json({
        success: true,
    });
}