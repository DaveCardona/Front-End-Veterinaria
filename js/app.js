// =============================
// LOGIN
// =============================
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();


        const usuario = document.getElementById("usuario").value.trim();
        const password = document.getElementById("password").value.trim();
        const error = document.getElementById("error");

        if (!usuario || !password) {
            error.textContent = "Campos obligatorios";
            return;
        }

        if (usuario === "admin" && password === "1234") {
            localStorage.setItem("auth", "true");
            window.location.href = "dashboard.html";
        } else {
            error.textContent = "Datos incorrectos";
        }
    });


}

// =============================
// DASHBOARD
// =============================
const contenido = document.getElementById("contenido");

if (contenido) {


    if (!localStorage.getItem("auth")) {
        window.location.href = "index.html";
    }

    document.querySelectorAll(".sidebar li").forEach(item => {
        item.addEventListener("click", () => {
            const view = item.getAttribute("data-view");
            if (view) cargarVista(view);
        });
    });

    document.getElementById("logout").onclick = () => {
        localStorage.removeItem("auth");
        window.location.href = "index.html";
    };


}

// =============================
// ROUTER
// =============================
function cargarVista(vista) {
    const template = document.getElementById(`template-${vista}`);
    const clone = template.content.cloneNode(true);

    //  QUITAR SIEMPRE EL MODO HOME
    contenido.classList.remove("home-view");

    contenido.innerHTML = "";
    contenido.appendChild(clone);

    if (vista === "mascotas") initCRUD("mascotas");
    if (vista === "propietarios") initCRUD("propietarios");
    if (vista === "veterinarios") initCRUD("veterinarios");
}

// =============================
// TOAST
// =============================
function mostrarToast(mensaje, tipo = "success") {


    const toast = document.createElement("div");
    toast.className = `toast align-items-center text-bg-${tipo} border-0 position-fixed bottom-0 end-0 m-3 show`;
    toast.style.zIndex = "9999";

    toast.innerHTML = `
    <div class="d-flex">
        <div class="toast-body">${mensaje}</div>
        <button type="button" class="btn-close btn-close-white m-auto me-2"></button>
    </div>
`;

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);


}

function mostrarHome() {
    contenido.classList.add("home-view");

    contenido.innerHTML = `
        <div class="card shadow-sm p-4 text-center">
            <img src="img/logo.png" style="width:150px; margin-bottom:15px;">
            <h2 class="fw-bold">Bienvenido a VetApp 🐾</h2>
            <p class="text-muted">Gestiona tu veterinaria de forma rápida y sencilla</p>
        </div>
    `;
}

// =============================
// MODAL GLOBAL
// =============================
let modal = new bootstrap.Modal(document.getElementById("modalEditar"));
let editIndexGlobal = null;
let currentType = "";

// =============================
// CRUD GENERICO 
// =============================
function initCRUD(tipo) {


    let data = JSON.parse(localStorage.getItem(tipo)) || [];
    currentType = tipo;

    const tabla = document.getElementById(`tabla${capitalize(tipo)}`);
    const btn = contenido.querySelector("button"); // ✅ FIX

    function render() {
        tabla.innerHTML = "";

        data.forEach((item, i) => {

            const fila = document.getElementById("fila-generica").content.cloneNode(true);



            if (tipo === "mascotas") {
                fila.querySelector(".col1").textContent = item.nombre;
                fila.querySelector(".col2").textContent = item.edad;
                fila.querySelector(".col3").textContent = item.tipo;
                fila.querySelector(".col4").textContent = item.propietario;
            }

            if (tipo === "propietarios") {
                fila.querySelector(".col1").textContent = item.nombreProp;
                fila.querySelector(".col2").textContent = item.telefono;
                fila.querySelector(".col3").textContent = item.direccion;
                fila.querySelector(".col4").textContent = ""; // importante
            }

            if (tipo === "veterinarios") {
                fila.querySelector(".col1").textContent = item.nombreVet;
                fila.querySelector(".col2").textContent = item.especialidad;
                fila.querySelector(".col3").textContent = item.contacto;
                fila.querySelector(".col4").textContent = ""; // importante
            }

            // Animación suave
            const tr = fila.querySelector("tr");

            if (tr) {
                tr.style.opacity = "0";
                tr.style.transition = "0.3s";
                setTimeout(() => {
                    tr.style.opacity = "1";
                }, 50);
            }

            // ELIMINAR
            fila.querySelector(".eliminar").onclick = () => {

                if (!confirm("¿Seguro que deseas eliminar?")) return;

                data.splice(i, 1);
                localStorage.setItem(tipo, JSON.stringify(data));
                render();
                mostrarToast("Eliminado correctamente", "danger");
            };

            // EDITAR
            fila.querySelector(".editar").onclick = () => {
                abrirModalEdicion(item, i);
            };

            tabla.appendChild(fila);
        });
    }

    // =============================
    // GUARDAR
    // =============================
    btn.onclick = () => {

        const inputs = btn.closest(".card").querySelectorAll("input, select");
        let obj = {};

        // ✅ VALIDACIÓN FIX
        for (let input of inputs) {
            if (!input.value) {
                mostrarToast("Todos los campos son obligatorios", "danger");
                return;
            }
            obj[input.id] = input.value;
        }

        data.push(obj);
        localStorage.setItem(tipo, JSON.stringify(data));

        inputs.forEach(i => i.value = "");

        render();
        mostrarToast("Guardado correctamente");
    };

    render();


}

// =============================
// MODAL EDICION
// =============================
function abrirModalEdicion(item, index) {

    const modalBody = document.getElementById("modalBody");
    modalBody.innerHTML = "";

    editIndexGlobal = index;

    Object.entries(item).forEach(([key, value]) => {

        let campoHTML = "";

        //  SELECT para tipo de mascota
        if (key === "tipo") {
            campoHTML = `
                <select class="form-select mb-2" id="edit-${key}">
                    <option ${value === "" ? "selected" : ""}>Seleccione tipo</option>
                    <option ${value === "Perro" ? "selected" : ""}>Perro</option>
                    <option ${value === "Gato" ? "selected" : ""}>Gato</option>
                    <option ${value === "Ave" ? "selected" : ""}>Ave</option>
                    <option ${value === "Reptil" ? "selected" : ""}>Reptil</option>
                    <option ${value === "Roedor" ? "selected" : ""}>Roedor</option>
                </select>
            `;
        }

        //  SELECT para especialidad veterinario
        else if (key === "especialidad") {
            campoHTML = `
                <select class="form-select mb-2" id="edit-${key}">
                    <option ${value === "" ? "selected" : ""}>Seleccione especialidad</option>
                    <option ${value === "Medicina general" ? "selected" : ""}>Medicina general</option>
                    <option ${value === "Cirugía" ? "selected" : ""}>Cirugía</option>
                    <option ${value === "Dermatología" ? "selected" : ""}>Dermatología</option>
                    <option ${value === "Cardiología" ? "selected" : ""}>Cardiología</option>
                </select>
            `;
        }

        //  INPUT normal para el resto
        else {
            campoHTML = `
                <input class="form-control mb-2" id="edit-${key}" value="${value}">
            `;
        }

        modalBody.innerHTML += campoHTML;
    });

    modal.show();
}

// =============================
// GUARDAR CAMBIOS MODAL
// =============================
document.getElementById("guardarCambios").onclick = () => {

    let data = JSON.parse(localStorage.getItem(currentType)) || []; // ✅ FIX

    const inputs = document.querySelectorAll("#modalBody input, #modalBody select");

    inputs.forEach(input => {
        const key = input.id.replace("edit-", "");
        data[editIndexGlobal][key] = input.value;
    });

    localStorage.setItem(currentType, JSON.stringify(data));

    modal.hide();
    cargarVista(currentType);
    mostrarToast("Actualizado correctamente");


};

// =============================
// UTIL
// =============================
function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}
