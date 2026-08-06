require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3333;

app.listen(PORT, () => {
  console.log(`API da Plataforma E-learning rodando em http://localhost:${PORT}`);
});
