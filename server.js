const express = require("express");
const app = express();
require("dotenv").config({ path: "./config/.env" });
const connectDB = require("./config/db");

const path = require("path");
const cors = require("cors");

const allowedOrigins = ["http://localhost:5173"];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.use("/uploads", express.static(path.join(__dirname, "client/uploads/")));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("hello");
});

connectDB().then(() => {
  app.use("/api/user", require("./routes/user.route"));
  const PORT = process.env.PORT;
  app.listen(PORT, () => {
    console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
  });
});
