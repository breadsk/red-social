const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

//Registrar un nuevo usuario
const register = async(req,res) => {
    try {
        
        const { username , email , password , profile } = req.body;

        //Verificar si usuario existe
        const existingUser = await User.findOne({
            $or: [{ email }, {username}]
        });
        if(existingUser){
            return res.status(400).json({
                success:false,
                message:'El email o nombre de usuario ya están registrados'
            });
        }

        // Crear usuario (el middlewate pre('save') hasheará la contraseña)
        const user = new User({
            username,
            email,
            password_hash:password,//El moddleware lo convertirá a hash
            profile
        });

        await user.save();

        //Generar token JWT
        const token = jwt.sign(
            {id:user._id,username:user.username},
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        //Respuesta sin password
        const userResponse = user.toJSON();
        delete userResponse.password_hash;

        res.status(201).json({
            success:true,
            data:userResponse,
            token
        });

    }catch(error){
        res.status(500).json({
            success:false,
            message:'Error al registrar usuario',
            error:error.message
        })
    }
}

const login = async(req,res) => {
    try{

        const { identifier , password } = req.body;

        //Buscar por email o username
        const user = await User.findOne({
            $or:[{email:identifier},{ username:identifier }]
        }).select('+password_hash');//Incluir el hash

        if(!user){
            return res.status(401).json({
                success:false,
                message:'Credenciales inválidas'
            });
        }

        //Verificar contraseña
        const isMatch = await bcrypt.compare(password,user.password_hash);
        if(!isMatch){
            return res.status(401).json({
                success:false,
                message:'Credenciales inválidas'
            });
        }

        //Actualizar última vez visto
        user.last_seen = Date.now();
        await user.save();

        //Token 
        const token = jwt.sign(
            { id:user._id,username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );


    }catch(error){
        res.status(500).json({
            success:false,
            message:'Error al iniciar sesión',
            error:error.message
        });
    }
};

module.exports = {
    register
}