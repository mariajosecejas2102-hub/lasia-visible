const SUPABASE_URL = "https://ypovngdlwuabynjxmblz.supabase.co";
const SUPABASE_KEY = "sb_publishable_r7V5bvHZhyt8VQVlnj9p4A_Cbt0NlB4";

const formulario = document.getElementById("sorteoForm");
const nombre = document.getElementById("nombre");
const codigo = document.getElementById("codigo");
const destino = document.getElementById("destino");
const boton = document.getElementById("confirmar");
const mensaje = document.getElementById("mensaje");


// Impedir que alguien se seleccione a sí mismo.

nombre.addEventListener("change", function () {

    for (const opcion of destino.options) {

        opcion.disabled =
            opcion.value !== "" &&
            opcion.value === nombre.value;
    }

    if (destino.value === nombre.value) {
        destino.value = "";
    }
});


// Mostrar mensajes al participante.

function mostrarMensaje(texto, error = false) {

    mensaje.textContent = texto;
    mensaje.style.color = error ? "#862F46" : "#405238";
}


// Enviar la asignación original a Supabase.

formulario.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (nombre.value === destino.value) {

        mostrarMensaje(
            "No puedes seleccionarte a ti misma.",
            true
        );

        return;
    }

    boton.disabled = true;
    boton.textContent = "Loading...";
    mensaje.textContent = "";

    try {

        const respuesta = await fetch(
            SUPABASE_URL.replace(/\/$/, "") +
            "/rest/v1/rpc/registrar_asignacion",
            {
                method: "POST",

                headers: {
                    "apikey": SUPABASE_KEY,
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    p_nombre: nombre.value,
                    p_codigo: codigo.value.trim(),
                    p_destino: destino.value
                })
            }
        );

        if (!respuesta.ok) {
            throw new Error("Error de conexión");
        }

        const resultado = await respuesta.json();

        switch (resultado) {

            case "registrado":

                formulario.hidden = true;

                mostrarMensaje(
                    "★ Mission saved! Tu asignación está guardada. " +
                    "Recibirás un correo cuando termine el sorteo."
                );

                break;


            case "sorteo_completado":

                formulario.hidden = true;

                mostrarMensaje(
                    "★ Game completed! El sorteo ha terminado. " +
                    "Los resultados se enviarán por correo."
                );

                break;


            case "acceso_incorrecto":

                mostrarMensaje(
                    "Código incorrecto. Try again!",
                    true
                );

                break;


            case "ya_registrado":

                formulario.hidden = true;

                mostrarMensaje(
                    "Tu misión ya está guardada. " +
                    "No necesitas hacer nada más."
                );

                break;


            case "destino_invalido":

                mostrarMensaje(
                    "Asignación no válida. Comprueba tu selección.",
                    true
                );

                break;


            case "no_necesario":

                mostrarMensaje(
                    "No necesitas registrar ninguna asignación."
                );

                break;


            default:

                mostrarMensaje(
                    "Ha ocurrido un error inesperado.",
                    true
                );
        }

    } catch (error) {

        mostrarMensaje(
            "Connection failed! Inténtalo de nuevo.",
            true
        );

    } finally {

        codigo.value = "";
        boton.disabled = false;
        boton.textContent = "Confirm mission";
    }
});

