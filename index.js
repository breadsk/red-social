const express = require('express');
const cors = require('cors');

const app = express();

const port = process.env.PORT || 3000;

//Configuracion CORS


//Middlewares
//app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended:true }));

app.listen(port, () => {
  console.log(`Servidor escuchando en el puerto ${port}`);
});
