import { WebSocket } from "ws";
import { orderbooks } from "../store/exchange-store";
import { liqudationChecks } from "./liquidation";

export async function onPriceUpdateFromBinance(): Promise<void> {
    const assets:string[] = [];

    for(const ticker of Object.keys(orderbooks)){
        assets.push(ticker);
    }

    for (const asset of assets) {
        const wss = new WebSocket(`wss://stream.binance.com:9443/ws/${asset}usdt@avgPrice@1000ms`);

        wss.on("open", () => {
            console.log(`connections estalished with the binance for ${asset}`);
        })

        wss.on("error", (error) => {
            console.log(`there is some error in websocket for ${asset} `, error);
        })

        wss.on("message", (data) => {
            const msg = JSON.parse(data.toString());
            // console.log(`message is coming from the binanace ${asset}`, msg);
            const idxPrice = msg.w;
            const market = msg.s as string;
            const symbol = market.replace(/usdt$/i, "").toLowerCase();
            liqudationChecks(symbol, idxPrice);
        })
    }

}