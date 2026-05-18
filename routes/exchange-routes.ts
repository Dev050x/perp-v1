import { Router } from "express";
import { createOrder } from "../controllers/exchange-controllers";

const exchangeRouter = Router();
exchangeRouter.post("/order", createOrder);

export default exchangeRouter;