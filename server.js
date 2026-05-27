import express from "express";
import uploadRoute from "./routes/uploadRoute.js";

const app = express();

app.use("/api", uploadRoute);

app.listen(5000, () => {
    console.log("Server running on port 5000");
});
