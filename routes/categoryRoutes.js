const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Category = require("../models/Category");

//Crear una nueva categoria
router.post("/new", auth, async (req, res) => {
  try {
    const { name } = req.body;

    const category = new Category({
      name,
      user: req.user.id,
    });

    await category.save();
    res.status(200).json(category);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error.message });
  }

});

// Listar las categorias
router.get("/", auth, async (req, res) => {
    try {
        //Aqui pide las cateforias de el usuario especifico del que esta haciendo la peticion
        const categories = await Category.find({ user: req.user.id });
        res.json(categories);
    } catch (error) {
        console.log(error);
        res.status(500).json({error: "Error al obtener las categorias"});
    }
})

// Actualizar una categoria por su ID
router.put("/:id", auth, async (req, res) => {

  try {
    const { name } = req.body;
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { name },
      { new: true, runValidators: true }
    );
    if (!category)
      return res.status(404).json({ error: "Categoría no encontrada" });
    res.json(category);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al actualizar la categoría" });
  }
});

module.exports = router;