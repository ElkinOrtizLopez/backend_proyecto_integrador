require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middleware global
app.use(cors());
app.use(express.json());

// Conexión a la base de datos
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Conexión exitosa a MongoDB"))
  .catch((error) => console.error("Error conectando a MongoDB:", error));

// Rutas
app.get("/", (req, res) => {
  res.send("Servidor funcionando correctamente");
});

//Rutas de autenticación
app.use("/auth", require("./routes/authRoutes"));
// Rutas de categorias
app.use("/categories", require("./routes/categoryRoutes"));
//Ruta de gastos
app.use("/expenses", require("./routes/expenseRoutes"));
// Inicia el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`Servidor corriendo en http://localhost:${PORT}/`)
);
