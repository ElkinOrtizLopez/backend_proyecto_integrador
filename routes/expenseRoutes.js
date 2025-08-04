const express = require("express");
const Expense = require("../models/Expense");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/new", auth, async (req, res) => {
    try {
        const { title, amount, date, category } = req.body;

        const expense = new Expense({
            title,
            amount,
            date,
            category,
            user: req.user.id,
        });

        await expense.save();
        //Convertir la fecha a un formato local antes de enviar la respuesta
        const responseExpense = {
            ...expense.toObject(),
            date: new Date(expense.date).toLocaleString("es-CO", { timeZone: "America/Bogota" }),
        }

        res.status(201).json(responseExpense);
    } catch (error) {
        console.log(error);
        res.status(400).json({ error: error.message });
    }
})

//rutada de listar gastos
router.get("/", auth, async (req, res) => {
    try {
        const expenses = await Expense.find({ user: req.user.id }).populate({
            path: "category",
            select: "name"
        });
        res.status(201).json(expenses);
    } catch (error) {
        console.error(error);
        res.status(400).json({ error: error.message });
    }
})
//Actualizar gasto
router.put("/:id", auth, async (req, res) => {
    try {
        const { title, amount, date, category } = req.body;

        const expense = await Expense.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id },
            { title, amount, date, category },
            { new: true, runValidators: true }
        );

        if (!expense) {
            return res.status(404).json({ error: "Gasto no encontrado o no autorizado." });
        }

        const responseExpense = {
            ...expense.toObject(),
            date: new Date(expense.date).toLocaleString("es-CO", { timeZone: "America/Bogota" }),
        }

        res.status(201).json(responseExpense);
    } catch (error) {
        console.error(error);
        res.status(400).json({ error: error.message });
    }
});

//Eliminar gasto
router.delete("/delete/:id", auth, async(req,res) =>{
    try {
        const deleteExpense = await Expense.findOneAndDelete(
            { _id: req.params.id, user: req.user.id }
        );

        if(!deleteExpense) {
            return res.status(404).json({error: "Gasto no encontado."});
        }
        res.json({ message: "Gasto eliminado correctamente."});
    } catch (error) {
        console.error(error);
        res.status(400).json({ error: error.message });
    }
})
module.exports = router;