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
        unique:true,
        trim:true,
        lowercase:true,
        validate: [validateEmail,'Por favor, ingrese un correo electrónico válido']
    },
    password_hash:{
        type:String,
        required:[true,'La contraseña es obligatoria']
    },
    profile:{
        name: {
            type:String,
            required:[true,'El nombre es obligatorio'],
            trim:true,
            maxlength:[50,'El nombre no puede exceder los 50 caracteres']
        },
        lastname:{
            type:String,
            required:[true,'El apellido es obligatirio'],
            trim:true,
            maxlength:[50,'El apellido no puede exceder los 50 caracteres']
        },
        bio:{
            type:String,
            default:'',
            maxlength:[500,'La biografia no puede exceder los 500 caracteres']
        },
        birthdate: {
            type: Date,
            validate: {
                validator: function(date) {
                    //Validar que la fecha no sea en el futuro
                    return date < new Date();
                },
                message:'La fecha de nacimiento no puede ser en el futuro'
            }
        },
        gender:{
            type: String,
            enum:['male','female','other','prefer_not_to_say'],
            default:'prefer_not_to_say'
        },
        location: {
            city:{
                type:String,
                default:'',
                maxlength:[100,'La ciudad no puede exceder los 100 caracteres']
            },
            country:{
                type:String,
                default:'',
                maxlength:[100,'La pais no puede exceder los 100 caracteres']
            }
        },
        profile_picture:{
            type:String,
            default:''
        }    
    },
    stats:{
        post_count:{
            type:Number,
            default:0,
            min:0
        },
        friends_count:{
            type:Number,
            default:0,
            min:0
        },
        followers_count:{
            type:Number,
            default:0,
            min:0
        },
        following_count:{
            type:Number,
            default:0,
            min:0
        }
    },
    settings:{
        privacy:{
            type:String,
            enum:['public','private','friends'],
            default:'public'
        },
        notifications:{
            email:{
                type:Boolean,
                default:true
            },
            push:{
                type:Boolean,
                default:true
            }
        }
    },
    is_active:{
        type: Boolean,
        default:true
    },
    last_seen:{
        type:Date,
        defauylt: Date.now
    }
},{
    timestamps: true // Agrega createdAt y updateAt automaticamente
});

//Indices adicionales ( si es necesario ) - ya tenemos índices únicos en username y email
//Podemos agregar indices para busquedas por nombre y apellido si es frecuente
UserSchema.index({ 'profile.name':1,'profile.lastname':1 });

//Método para obtener el nombre completo
UserSchema.virtual('profile.fullname').get(function(){
    return `${this.profile.name} ${this.profile.lastname}`;
});

//Asegurarse de que los campos virtuals se incluyan en lss respuestas JSON
UserSchema.set('toJSON',{ virtuals:true });
UserSchema.set('toObject',{ virtuals:true });

//Pre-save middleware para actualizar last_seen al modoficar ( opcional, pero tal vez no queremos esto)
//Si quieres que se actualice last_seen solo en login, lo manejas en el controlador

const User = mongoose.model('User',UserSchema);

module.exports = User;