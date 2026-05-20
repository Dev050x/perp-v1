export interface USER {
    userId: number;
    username: string;
    password: number;
    collateral: {
        available: number;
        locked: number;
    };
    positions: POSITION[];
    orders: ORDERS[];
}


export const users: USER[] = [{
    userId: 1,
    username: "harkirat",
    password: 123123,
    collateral: {
        available: 2000,
        locked: 1000
    },
    positions: [            //open posiition 
        { market: "SOL", type: "LONG", qty: 10, margin: 500, liquidationPrice: 40, averagePrice: 90, pnL: 100 },
        { market: "ETH", type: "SHORT", qty: 1, margin: 500, liquidationPrice: 2400, averagePrice: 1900, pnL: -100 }
    ],
    orders: [               //order history
        { orderId: 1, market: "SOL", type: "LONG", qty: 10, margin: 500, orderType: "limit", price: 90, status: "filled" },
        { orderId: 2, market: "ETH", type: "SHORT", qty: 10, margin: 500, orderType: "limit", price: 1900, status: "filled" },
        { orderId: 3, market: "BTC", type: "LONG", qty: 10, margin: 500, orderType: "limit", price: 1900, status: "cancelled" },
    ]
}, {
    userId: 2,
    username: "raman",
    password: 123123,
    collateral: {
        available: 2000,
        locked: 2000
    },
    positions: [
        { market: "SOL", type: "SHORT", qty: 10, margin: 1000, liquidationPrice: 1900, pnL: 200, averagePrice: 90 },
        { market: "ETH", type: "LONG", qty: 1, margin: 1000, liquidationPrice: 900, pnL: -100, averagePrice: 1900 }
    ],
    orders: [
        { orderId: 10, market: "SOL", type: "SHORT", qty: 10, margin: 500, orderType: "market", price: 90, status: "filled" },
        { orderId: 11, market: "ETH", type: "LONG", qty: 10, margin: 500, orderType: "market", price: 1900, status: "filled" },
        { orderId: 12, market: "ZEC", type: "LONG", qty: 10, margin: 500, orderType: "limit", price: 1900, status: "open" },
    ]
}, {
    userId: 3,
    username: "divpatel",
    password: 123123,
    collateral: {
        available: 100,
        locked: 0
    },
    positions: [],
    orders: [],
},
{
    userId: 4,
    username: "princy",
    password: 123123,
    collateral: {
        available: 100,
        locked: 0
    },
    positions: [],
    orders: [],
},
{
    userId: 5,
    username: "arish",
    password: 123123,
    collateral: {
        available: 100,
        locked: 0
    },
    positions: [],
    orders: [],
}
];

export interface POSITION {
    market: string;
    type: string;
    qty: number;
    margin: number;
    liquidationPrice: number;
    pnL: number;
    averagePrice: number;
}

export interface ORDERS {
    orderId: number;
    market: string;
    type: string;
    qty: number;
    margin: number;
    orderType: string;
    price: number;
    status: string;
}

export interface OPEN_ORDER {
    userId: number;
    qty: number;
    filledQty: number;
    orderId: number;
    createdAt: Date
}

export type Bid = {
    availableQty: number,
    openOrders: { userId: number, qty: number, filledQty: number, orderId: number, margin: number, createdAt: Date }[]
}

type Orderbook = {
    bids: Record<number, Bid>,
    asks: Record<number, Bid>,
    lastTradedPrice: number,
    indexPrice: number
}


type Orderbooks = Record<string, Orderbook>

export const orderbooks: Orderbooks = {
     sol: { bids: {}, asks: {}, lastTradedPrice: 90, indexPrice: 90.01 },
     eth: { bids: {}, asks: {}, lastTradedPrice: 1900, indexPrice: 1899.9 }
}

const fills = [{
    maker: 1,
    taker: 2,
    market: "SOL",
    qty: 10,
    price: 90,
    long: 1,
    short: 2
}, {
    maker: 1,
    taker: 2,
    market: "ETH",
    qty: 1,
    price: 1900,
    long: 2,
    short: 1
}];


export interface CreateOrderInput {
    type: string;       //LONG/SHORT
    orderType: string;  //limit/market
    symbol: string;
    price: number;
    margin: number;
    qty: number;
    userId: number;
}


let orderId = 11;
export function get_order_id(): number {
    return orderId += 1;
}