const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const User = require("../models/User");
const validator = require("validator");
const auth = require("../middleware/auth");
const router = express.Router();
// Registro de usuario
router.post("/register", async (req, res) => {
    try {
        const {name, email, password} = req.body;
        if(!validator.isEmail(email)) {
            return res.status(400).json({error: "Email inválido"});
        }
        if(!validator.isLength(password, {min: 6})) {
            return res.status(400).json({error: "La contraseña debe tener al menos 6 caracteres"})
        }
        const existingUser = await User.findOne({email});
        if(existingUser) {
            return res.status(400).json({error: "Ya existe un usuario con este correo"})
        }

        const hashedPassword = await bcrypt.hash(password, 10); //hash encripta una contraseña 

        const user = new User({name, email, password: hashedPassword});

        await user.save();//guardar usuario en la base de datos

        res.status(201).json({message: "Usuario registrado con éxito"})
        
    } catch (error) {
        console.error(error);
        res.status(400).json({error: error.message})
    }
});

//Ruta login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if(!user) return res.status(404).jason({error: "Usuario no encontrado"});

        //Metodo para comparar la contraseña de la base de datos con la ingresada

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch) return res. status(401).json({error: "Credenciales inválidas"});

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });

        res.status(200).json({token});
    } catch (error) {
        console.log(error)
        res.status(400).json({ error: error.message })
    }
})
//ruta para verificar el token

module.exports = router;