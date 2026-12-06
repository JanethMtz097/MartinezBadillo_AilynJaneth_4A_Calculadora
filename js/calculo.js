function tokenizar(texto) {

    const tokens = [];

    // RECONOCER NUMEROS, FUNCIONES Y OPERADORES
    const patron = /\s+|(?:\d+\.?\d*|\.\d+)|[a-zA-Z]+|[+\-*/^()%!]/gy;

    let posicion = 0;

    while (posicion < texto.length) {
        patron.lastIndex = posicion;
        const coincidencia = patron.exec(texto);

        if (!coincidencia) {
            throw new Error("Expresión inválida");
        }
        const token = coincidencia[0];

        if (!/^\s+$/.test(token)) {
            tokens.push(token);
        }
        posicion = patron.lastIndex;
    }
    return tokens;
}

export function evaluar(texto) {

    if (!texto.trim()) {
        throw new Error("Expresión inválida");
    }
    const tokens = tokenizar(texto);

    let posicion = 0;

    function actual() {
        return tokens[posicion];
    }

    function avanzar() {
        return tokens[posicion++];
    }

    function expresionMatematica() {
        let valor = multiplicacion();
        while (actual() === "+" || actual() === "-") {
            const operador = avanzar();
            const siguienteValor = multiplicacion();

            if (operador === "+") {
                valor += siguienteValor;
            } else {
                valor -= siguienteValor;
            }
        }
        return valor;
    }

    function multiplicacion() {
        let valor = signo();
        while (actual() === "*" || actual() === "/") {
            const operador = avanzar();
            const siguienteValor = signo();

            if (operador === "*") {
                valor *= siguienteValor;
            } else {

                if (siguienteValor === 0) {
                    throw new Error("División entre cero");
                }
                valor /= siguienteValor;
            }
        }
        return valor;
    }

    function signo() {

        if (actual() === "-") {
            avanzar();
            return -signo();
        }

        if (actual() === "+") {
            avanzar();
            return signo();
        }
        return potencia();
    }

    function potencia() {
        let valor = postfijo();

        if (actual() === "^") {
            avanzar();
            const exponente = signo();
            valor = Math.pow(valor, exponente);
        }
        return valor;
    }

    function postfijo() {
        let valor = elemento();
        while (actual() === "%" || actual() === "!") {
            const operador = avanzar();
         
            if (operador === "%") {
                valor /= 100;
            } else {

                if (!Number.isInteger(valor) || valor < 0 || valor > 170) {
                    throw new Error("Fuera de dominio");
                }
                let factorial = 1;
                for (let i = 1; i <= valor; i++) {
                    factorial *= i;
                }
                valor = factorial;
            }
        }
        return valor;
    }


    // nuneros,parentesis y funciones
    function elemento() {
        const token = avanzar();

        if (token === undefined) {
            throw new Error("Expresión inválida");
        }

        // para reconocer los numeros
        if (/^(?:\d+\.?\d*|\.\d+)$/.test(token)) {
            return Number(token);
        }

        // para reconocer los parentesis
        if (token === "(") {
            const valor = expresionMatematica();

            if (actual() !== ")") {
                throw new Error("Expresión inválida");
            }
            avanzar();
            return valor;
        }

        // para reconocer funciones cientificas
        if (/^[a-zA-Z]+$/.test(token)) {
            const funciones = [
                "sin", "cos", "tan",
                "ln", "log", "sqrt",
                "asin", "acos"
            ];

            if (!funciones.includes(token)) {
                throw new Error("Expresión inválida");
            }

            if (actual() !== "(") {
                throw new Error("Expresión inválida");
            }
            avanzar();
            const numero = expresionMatematica();

            if (actual() !== ")") {
                throw new Error("Expresión inválida");
            }
            avanzar();
            return funcionCientifica(token, numero);
        }
        throw new Error("Expresión inválida");
    }

    const respuesta = expresionMatematica();

    // comprobar que no queden tokens sin utilizar
    if (posicion !== tokens.length) {
        throw new Error("Expresión inválida");
    }

    // comprobar resultado valido
    if (!Number.isFinite(respuesta)) {
        throw new Error("Fuera de dominio");
    }
    return respuesta;
}

function funcionCientifica(nombreFuncion, numero) {
    // convertir de grados a radianes
    const radianes = numero * Math.PI / 180;

    switch (nombreFuncion) {

        case "sin":
            return Math.sin(radianes);

        case "cos":
            return Math.cos(radianes);

        case "tan":
            if (Math.abs(Math.cos(radianes)) < 1e-12) {
                throw new Error("Indefinido");
            }
            return Math.tan(radianes);

        case "ln":
            if (numero <= 0) {
                throw new Error("Fuera de dominio");
            }
            return Math.log(numero);

        case "log":
            if (numero <= 0) {
                throw new Error("Fuera de dominio");
            }
            return Math.log10(numero);

        case "sqrt":
            if (numero < 0) {
                throw new Error("Fuera de dominio");
            }
            return Math.sqrt(numero);

        case "asin":
            if (numero < -1 || numero > 1) {
                throw new Error("Fuera de dominio");
            }
            return Math.asin(numero) * 180 / Math.PI;

        case "acos":
            if (numero < -1 || numero > 1) {
                throw new Error("Fuera de dominio");
            }
            return Math.acos(numero) * 180 / Math.PI;
        default:
            throw new Error("Expresión inválida");
    }
}


// resultados a 10 cifras significativas
export function formatear(numero) {

    if (!Number.isFinite(numero)) {
        throw new Error("Fuera de dominio");
    }

    if (numero === 0) {
        return "0";
    }
    return Number(numero.toPrecision(10)).toString();
}
