
// ===============================
// APP PRESTAMOS - SINGLE FILE
// Node.js + Express
// ===============================

const express = require("express");
const path = require("path");

const app = express();

// ===============================
// CONFIG
// ===============================
const PORT = process.env.PORT || 3000;

// ===============================
// MIDDLEWARE
// ===============================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===============================
// BASE DE DATOS EN MEMORIA
// ===============================
let prestamos = [];

// ===============================
// FUNCION CALCULAR PRESTAMO
// ===============================
function calcularPrestamo(monto, interes, meses) {
  const tasa = interes / 100 / 12;
  const pago =
    (monto * tasa) / (1 - Math.pow(1 + tasa, -meses));

  return {
    pagoMensual: pago.toFixed(2),
    totalPagar: (pago * meses).toFixed(2),
    interesTotal: (pago * meses - monto).toFixed(2),
  };
}

// ===============================
// FRONTEND SIMPLE
// ===============================
app.get("/", (req, res) => {
  res.send(`
    <html>
    <head>
      <title>App Prestamos</title>
      <style>
        body {
          font-family: Arial;
          background:#111;
          color:white;
          text-align:center;
          padding:40px;
        }
        input, button {
          padding:10px;
          margin:10px;
          width:200px;
          border-radius:8px;
          border:none;
        }
        button {
          background:#00ff99;
          font-weight:bold;
          cursor:pointer;
        }
        .card {
          background:#222;
          padding:20px;
          margin:20px auto;
          width:300px;
          border-radius:12px;
        }
      </style>
    </head>

    <body>

      <h1>Calculadora de Prestamos</h1>

      <div class="card">
        <input id="monto" placeholder="Monto" type="number"/>
        <br/>
        <input id="interes" placeholder="Interes % anual" type="number"/>
        <br/>
        <input id="meses" placeholder="Meses" type="number"/>
        <br/>
        <button onclick="calcular()">Calcular</button>
      </div>

      <div id="resultado"></div>

      <script>
        async function calcular() {
          const monto = document.getElementById("monto").value;
          const interes = document.getElementById("interes").value;
          const meses = document.getElementById("meses").value;

          const res = await fetch("/calcular", {
            method:"POST",
            headers:{ "Content-Type":"application/json" },
            body: JSON.stringify({ monto, interes, meses })
          });

          const data = await res.json();

          document.getElementById("resultado").innerHTML =
          \`
            <div class="card">
              <h3>Resultado</h3>
              Pago Mensual: $\${data.pagoMensual}<br/>
              Total Pagar: $\${data.totalPagar}<br/>
              Interes Total: $\${data.interesTotal}
            </div>
          \`;
        }
      </script>

    </body>
    </html>
  `);
});

// ===============================
// API CALCULAR
// ===============================
app.post("/calcular", (req, res) => {
  const { monto, interes, meses } = req.body;

  const resultado = calcularPrestamo(
    Number(monto),
    Number(interes),
    Number(meses)
  );

  prestamos.push({
    fecha: new Date(),
    monto,
    interes,
    meses,
    resultado
  });

  res.json(resultado);
});

// ===============================
// API LISTAR PRESTAMOS
// ===============================
app.get("/prestamos", (req, res) => {
  res.json(prestamos);
});

// ===============================
// START SERVER
// ===============================
app.listen(PORT, () => {
  console.log("Servidor corriendo en puerto " + PORT);
});
