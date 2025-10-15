const express = require("express");
const app = express();
const Indexroutes = require("./routes");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", Indexroutes);

module.exports = app;
