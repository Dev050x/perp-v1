import { getOrCreateLongHeap, getOrCreateShortHeap, liqduidationReserve, set } from "../store/exchange-store";
import { get_user } from "./user";

export async function liqudationChecks(asset: string, price: number) {
    const longHeap = getOrCreateLongHeap(asset)!;
    const shortHeap = getOrCreateShortHeap(asset)!;

    if(longHeap.front()) {
        while(longHeap.front() && longHeap.front()!.liqPrice <= price){
            console.log("liquidating the longs...");

            const liqPrice = longHeap.front()!.liqPrice;
            const userId = longHeap.front()!.userId;

            if(set.has(`${userId}-${liqPrice}-${Symbol}-${"LONG"}`)){
                longHeap.dequeue();
                continue;
            }

            const positions = get_user(userId)!.positions;
            const posIndex = positions.findIndex((p) => p.market === asset);
            const position = positions[posIndex]!;
            liqduidationReserve.amount += position!.margin;   
            liqduidationReserve.users.push({
                userId,
                liquidatedMargin: position.margin
            });
            positions.splice(posIndex,1);
            console.log("user after liquidation...", get_user(userId));
            longHeap.dequeue();
        }
    }

    if(shortHeap.front()) {
        while(shortHeap.front() && shortHeap.front()!.liqPrice >= price) {
            console.log("we're currently liquidating for shorts......");
            const liqPrice = shortHeap.front()?.liqPrice;
            const userId = shortHeap.front()?.userId!;

            if(set.has(`${userId}-${liqPrice}-${Symbol}-${"SHORT"}`)){
                shortHeap.dequeue();
                continue;
            }

            const positions = get_user(userId)!.positions;
            const posIndex = positions.findIndex((p) => p.market === asset);
            const position = positions[posIndex]!;
            liqduidationReserve.amount += position.margin;
            liqduidationReserve.users.push({
                userId, 
                liquidatedMargin: position.margin
            });
            positions.splice(posIndex, 1);
            console.log("user after liquidation...", get_user(userId));
            shortHeap.dequeue();
        }
    }

}