import express from "express";
import authRouter from "./routes/auth-routes";
import exchangeRouter from "./routes/exchange-routes";

const app = express();
app.use(express.json());
const PORT = 3000;

app.use(authRouter);
app.use(exchangeRouter);


app.listen(PORT, () => {
    console.log(`server is listening on port ${PORT}`)
});

app.post("/onramp", (req, res) => { })
app.post("/order", (req, res) => {

})
app.delete("/order", (req, res) => { })
app.get("/equity/available", (req, res) => { })
app.get("/positions/open/:marketId", (req, res) => { });
app.get("/positions/closed/:marketId", (req, res) => { });
app.get("/orders/open/:marketId", (req, res) => { })
app.get("/orders/:marketId", (req, res) => { })
app.get("/fills", (req, res) => { });

async function liqudationChecks(asset: string, price: number) {

}


async function onPriceUpdateFromBinance(asset: string, price: number) {
    liqudationChecks(asset, price);
}
