import { evaluar, formatear } from "./calculo.js";

const expresion = document.querySelector("#expresion");
const resultado = document.querySelector("#resultado");
const botones = document.querySelectorAll(".boton");
const listaHistorial = document.querySelector("#historial");
const nombre = "Ailyn Janeth";
const apellido = "Martinez Badillo";
const matricula = "13750";

console.log(nombre + " " + apellido);

const ultimosDigitos = matricula.slice(-4);
const nombreCompleto = nombre + " " + apellido;

let operacion = "";
let historial = [];

function mostrarResultado(mensaje) {
    resultado.textContent = mensaje;
}

function agregarOperacion(valor) {
    operacion += valor;
    expresion.textContent = operacion || "0";
    mostrarResultado("0");
}


// borrar el ultimo digito
function borrarEntrada() {
    operacion = operacion.slice(0, -1);
    expresion.textContent = operacion || "0";
    mostrarResultado("0");
}

function limpiarEntrada() {
    const coincidencia = operacion.match(/(\d+\.?\d*|\.\d+)$/);

    if (coincidencia) {
        operacion = operacion.slice(0, -coincidencia[0].length);
    } else {
        operacion = "";
    }
    expresion.textContent = operacion || "0";
    mostrarResultado("0");
}

function limpiarPantalla() {
    operacion = "";
    expresion.textContent = "0";
    mostrarResultado("0");
    historial = [];
    mostrarHistorial();
}

function guardarHistorial(operacionRealizada, respuestaFinal) {
    historial.unshift({
        operacion: operacionRealizada,
        respuesta: respuestaFinal
    });
    historial = historial.slice(0, 10);
    mostrarHistorial();
}

function mostrarHistorial() {
    listaHistorial.innerHTML = "";
    historial.forEach(elemento => {
        const li = document.createElement("li");
        li.textContent =
            elemento.operacion + " = " + elemento.respuesta;
        li.addEventListener("click", () => {
            operacion = elemento.operacion;
            expresion.textContent = operacion;
            mostrarResultado(elemento.respuesta);
        });
        listaHistorial.appendChild(li);
    });
}

function calcular() {

    if (!operacion) {
        mostrarResultado("Expresión inválida");
        return;
    }

    if (operacion === ultimosDigitos) {
        mostrarResultado(nombreCompleto);
        return;
    }

    try {

        // llamar al archivo calculo.js
        const respuesta = evaluar(operacion);
        const resultadoFinal = formatear(respuesta);
        mostrarResultado(resultadoFinal);
        guardarHistorial(operacion, resultadoFinal);
    } catch (error) {
        mostrarResultado(error.message);
    }
}


// control de los botones
botones.forEach(boton => {
    boton.addEventListener("click", () => {
        const valor = boton.dataset.valor;

        if (boton.id === "c") {
            limpiarEntrada();
            return;
        }

        if (boton.id === "ac") {
            limpiarPantalla();
            return;
        }

        if (boton.id === "borrar") {
            borrarEntrada();
            return;
        }

        if (boton.id === "igual") {
            calcular();
            return;
        }

        if (valor !== undefined) {
            agregarOperacion(valor);
        }
    });
});
