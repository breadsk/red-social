const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Validacion de email
const validateEmail = (email) => {
    const re = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    return re.test(email);
};

const UserSchema = new Schema({
    username: {
        type:String,
        required:[true,'El nombre de usuario es obligatorio'],
        unique:true,
        trim:true,
        minlength:[3,'El nombre de usuario debe tener al menos 3 caracteres'],
        maxlength:[30,'El nombre de usuario no puede exceder los 30 caracteres']
    },
    email:{
        type:String,
        required:[true,'El correo electronico es obligatorio'],
    }
})