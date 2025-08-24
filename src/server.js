import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.config.js";

dotenv.config({ path: "./src/.env" });

const port = process.env.PORT || 7000;

connectDB()
.then(() => {
    app.listen(port, (req, res) => {
        console.log(`Server is listening at http://localhost:${port}`);
    });
})
.catch((err) => {
    console.error("MONGODB connection error", err);
});