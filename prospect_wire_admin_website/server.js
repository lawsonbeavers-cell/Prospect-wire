const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
require("dotenv").config();

const web = require("./src/routes/web");
const pub = require("./src/routes/public");

const app = express();
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));
app.use("/assets", express.static(path.join(__dirname, "public")));
app.use("/", web);
app.use("/", pub);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Prospect Wire admin website running on ${port}`));
