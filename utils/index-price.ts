import { WebSocket } from "ws";
import { orderbooks } from "../store/exchange-store";

export async function onPriceUpdateFromBinance(): Promise<void> {
    const assets:string[] = [];

    for(const ticker of Object.keys(orderbooks)){
        assets.push(ticker);
    }

    for (const asset of assets) {
        const wss = new WebSocket(`wss://stream.binance.com:9443/ws/${asset}usdt@avgPrice`);

        wss.on("open", () => {
            // console.log(`connections estalished with the binance for ${asset}`);
        })

        wss.on("error", (error) => {
            // console.log(`there is some error in websocket for ${asset} `, error);
        })

        wss.on("message", (data) => {
            // console.log(`message is coming from the binanace ${asset} `, JSON.parse(data.toString()));
        })
    }

}