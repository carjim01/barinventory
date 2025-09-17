// Variables globales
let carrito = [];
let totalVenta = 0;
let currentUser = null;
let productos = [];
let clientes = [];
let api_base_url = "http://localhost:5000"; // Cambiar según sea necesario

// Inicialización
document.addEventListener('DOMContentLoaded', function () {
    checkAuth();
    initTiltEffects();
    setupEventListeners();

    // Verificar vencimientos cada 5 minutos
    setInterval(verificarVencimientos, 300000);

    // Verificar al iniciar (después de un breve delay)
    setTimeout(verificarVencimientos, 2000);
});

// Verificar autenticación
function checkAuth() {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('user');

    if (!token || !user) {
        window.location.href = "login.html";
        return;
    }

    try {
        currentUser = JSON.parse(user);
        updateUserUI();
        loadSystemStats();
    } catch (e) {
        console.error("Error parsing user data:", e);
        window.location.href = "login.html";
    }
}

// Actualizar UI con datos del usuario
function updateUserUI() {
    document.getElementById('user-name').textContent = currentUser.nombre;
    document.getElementById('user-role').textContent = currentUser.rol === 'admin' ? 'Administrador' : 'Empleado';
    document.getElementById('user-avatar').textContent = currentUser.nombre.charAt(0).toUpperCase();

    if (currentUser.rol !== 'admin') {
        document.querySelectorAll('.admin-only').forEach(el => {
            el.style.display = 'none';
        });
    }
}

// Inicializar efectos de tilt
function initTiltEffects() {
    VanillaTilt.init(document.querySelectorAll(".card-3d"), {
        max: 15,
        speed: 400,
        glare: true,
        "max-glare": 0.2,
    });
}

// Configurar event listeners
function setupEventListeners() {
    // Formulario de cliente
    document.getElementById("add-client-form").addEventListener("submit", function (event) {
        event.preventDefault();
        registrarCliente();
    });

    // Formulario de edición de cliente
    document.getElementById("edit-client-form").addEventListener("submit", function (event) {
        event.preventDefault();
        actualizarCliente();
    });

    // Formulario de producto
    document.getElementById('edit-product-form').addEventListener('submit', async function (event) {
        event.preventDefault();
        const id = document.getElementById('edit-product-id').value;
        const idProducto = document.getElementById('edit-product-id_producto').value;
        const nombre = document.getElementById('edit-product-name').value;
        const categoria = document.getElementById('edit-product-category').value;
        const precio = parseFloat(document.getElementById('edit-product-price').value);
        const stock = parseInt(document.getElementById('edit-product-stock').value);
        const fechaVencimiento = document.getElementById('edit-product-vencimiento').value;

        // Validar datos
        if (!nombre || !categoria || isNaN(precio) || isNaN(stock)) {
            showNotification('Por favor, complete todos los campos con valores válidos', 'error');
            return;
        }

        try {
            const response = await fetch(`${api_base_url}/actualizar/${id}`, {
                method: 'PUT',
                headers: getAuthHeader(),
                body: JSON.stringify({
                    nombre: nombre,
                    categoria: categoria,
                    precio: precio,
                    cantidad: stock,
                    fecha_vencimiento: fechaVencimiento || null
                })
            });

            const data = await response.json();
            if (data.success) {
                cerrarModal('editProductModal');
                // Recargar la lista de productos
                cargarProductos();
                showNotification('Producto actualizado correctamente', 'success');
            } else {
                showNotification('Error al actualizar el producto: ' + data.message, 'error');
            }
        } catch (error) {
            console.error('Error actualizando producto:', error);
            showNotification('Error al actualizar el producto', 'error');
        }
    });
    // Cerrar modales al hacer clic fuera
    window.onclick = function (event) {
        const modalCliente = document.getElementById("modal-editar-cliente");
        if (event.target === modalCliente) {
            modalCliente.classList.remove("mostrar");
        }

        const modalProducto = document.getElementById("modal-producto");
        if (event.target === modalProducto) {
            modalProducto.classList.remove("mostrar");
        }
    };

    // Cerrar modales con ESC
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            document.getElementById("modal-editar-cliente").classList.remove("mostrar");
            document.getElementById("modal-producto").classList.remove("mostrar");
        }
    });

    // Cerrar modal de producto
    document.querySelector(".close-btn-producto").onclick = function () {
        document.getElementById("modal-producto").classList.remove("mostrar");
    };

    // Cerrar modal de cliente
    document.querySelector(".close-btn-cliente").onclick = function () {
        document.getElementById("modal-editar-cliente").classList.remove("mostrar");
    };
}

//// Cargar estadísticas del sistema (solo si está autenticado)
function loadSystemStats() {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    fetch(`${api_base_url}/reportes/estadisticas_generales`, {
        headers: getAuthHeader()
    })
        .then(response => {
            if (response.status === 401) {
                logout();
                return;
            }
            return response.json();
        })
        .then(data => {
            if (data && data.success) {
                const stats = data.estadisticas;
                document.getElementById('status-productos').textContent = `Productos: ${stats.total_productos}`;
                document.getElementById('status-ventas').textContent = `Ventas hoy: $${stats.ventas_mes_actual.toFixed(2)}`;
                document.getElementById('status-bajo-stock').textContent = `Bajo stock: ${stats.bajo_stock}`;
            }
        })
        .catch(error => {
            console.error("Error cargando estadísticas:", error);
        });
}

// Mostrar sección
function mostrarSeccion(id) {
    document.querySelectorAll('.seccion').forEach(seccion => {
        seccion.classList.add('oculto');
    });
    document.getElementById(id).classList.remove('oculto');

    // Cargar datos según la sección
    switch (id) {
        case 'inventario':
            cargarProductos();
            break;
        case 'clientes':
            cargarClientes();
            break;
        case 'reportes':
            cargarReportes();
            break;
        case 'facturacion':
            cargarClientes(); // Cargar clientes para el select
            resetCarritoUI();
            break;
    }
}

window.mostrarSeccion = mostrarSeccion;

// Obtener headers de autenticación
function getAuthHeader() {
    const token = localStorage.getItem('authToken');
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };
}

//// Cargar productos (usar ruta pública)
function cargarProductos() {
    fetch(`${api_base_url}/`)
        .then(response => response.json())
        .then(data => {
            if (data && data.success) {
                productos = data.productos;
                renderProductos(productos);
            } else {
                console.error("Error cargando productos:", data?.message);
            }
        })
        .catch(error => {
            console.error("Error cargando productos:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se pudieron cargar los productos'
            });
        });
}

// Renderizar productos
function renderProductos(productos) {
    const container = document.getElementById("product-table-body");
    container.innerHTML = "";

    productos.forEach(producto => {
        const card = document.createElement("div");
        card.className = "producto-inventario";
        card.innerHTML = `
    <h3>${producto.nombre}</h3>
    <span class="categoria">${producto.categoria}</span>
    <div class="precio">$${producto.precio.toFixed(2)}</div>
    <div class="stock ${producto.stock < 10 ? 'bajo' : ''}">
        Stock: ${producto.stock} unidades
    </div>
    <div class="fecha-vencimiento">
        Vence: ${producto.fecha_vencimiento ? new Date(producto.fecha_vencimiento).toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'No especificada'}
    </div>
`;
        container.appendChild(card);
    });
}

// Abrir modal para editar producto
window.abrirModalEditarProducto = function (id, nombre, categoria, precio, stock, fechaVencimiento) {
    document.getElementById("modal-producto-title").textContent = "Editar Producto";
    document.getElementById("producto-id").value = id;
    document.getElementById("producto-nombre").value = nombre;
    document.getElementById("producto-categoria").value = categoria;
    document.getElementById("producto-precio").value = precio;
    document.getElementById("producto-stock").value = stock;
    document.getElementById("producto-fecha-vencimiento").value = fechaVencimiento || '';

    document.getElementById("modal-producto").classList.add("mostrar");
}

// Función para actualizar producto
function actualizarProducto(id, nombre, categoria, precio, stock, fechaVencimiento) {
    fetch(`${api_base_url}/actualizar/${id}`, {
        method: "PUT",
        headers: getAuthHeader(),
        body: JSON.stringify({
            nombre: nombre,
            categoria: categoria,
            precio: precio,
            cantidad: stock,
            fecha_vencimiento: fechaVencimiento || null
        })
    })
        .then(response => {
            if (response.status === 401) {
                logout();
                return;
            }
            return response.json();
        })
        .then(data => {
            if (!data) return;

            if (data.success) {
                document.getElementById("modal-producto").classList.remove("mostrar");
                document.getElementById("producto-form").reset();
                cargarProductos();
                Swal.fire({
                    icon: 'success',
                    title: '¡Actualizado!',
                    text: 'El producto ha sido actualizado correctamente',
                    timer: 1500,
                    showConfirmButton: false
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: data.mensaje || 'Error al actualizar producto'
                });
            }
        })
        .catch(error => {
            console.error("Error actualizando producto:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Ocurrió un error al actualizar el producto'
            });
        });
}

// Función para registrar nuevo producto
function registrarProducto(nombre, categoria, precio, stock, fechaVencimiento) {
    fetch(`${api_base_url}/registrar`, {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify({
            id_producto: Date.now().toString(), // Generar ID único basado en timestamp
            nombre: nombre,
            categoria: categoria,
            precio: precio,
            cantidad: stock,
            fecha_vencimiento: fechaVencimiento || null
        })
    })
        .then(response => {
            if (response.status === 401) {
                logout();
                return;
            }
            return response.json();
        })
        .then(data => {
            if (!data) return;

            if (data.success) {
                document.getElementById("modal-producto").classList.remove("mostrar");
                document.getElementById("producto-form").reset();
                cargarProductos();
                Swal.fire({
                    icon: 'success',
                    title: '¡Registrado!',
                    text: 'El producto ha sido registrado correctamente',
                    timer: 1500,
                    showConfirmButton: false
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: data.mensaje || 'Error al registrar producto'
                });
            }
        })
        .catch(error => {
            console.error("Error registrando producto:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Ocurrió un error al registrar el producto'
            });
        });
}

// Función para abrir modal de nuevo producto
window.abrirModalProducto = function () {
    document.getElementById("modal-producto-title").textContent = "Añadir Producto";
    document.getElementById("producto-id").value = "";
    document.getElementById("producto-form").reset(); // Limpiar todos los campos, incluyendo fecha de vencimiento
    document.getElementById("modal-producto").classList.add("mostrar");
}

// Eliminar producto
window.eliminarProducto = function (id) {
    Swal.fire({
        title: '¿Eliminar producto?',
        text: "Esta acción no se puede deshacer",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            fetch(`${api_base_url}/eliminar/${id}`, {
                method: "DELETE",
                headers: getAuthHeader()
            })
                .then(response => {
                    if (response.status === 401) {
                        logout();
                        return;
                    }
                    return response.json();
                })
                .then(data => {
                    if (!data) return;

                    if (data.success) {
                        cargarProductos();
                        Swal.fire({
                            title: '¡Eliminado!',
                            text: 'El producto ha sido eliminado.',
                            icon: 'success',
                            timer: 1500,
                            showConfirmButton: false
                        });
                    } else {
                        Swal.fire({
                            title: 'Error',
                            text: data.mensaje,
                            icon: 'error'
                        });
                    }
                })
                .catch(error => {
                    console.error("Error eliminando producto:", error);
                    Swal.fire({
                        title: 'Error',
                        text: 'Ocurrió un error al eliminar el producto',
                        icon: 'error'
                    });
                });
        }
    });
}

// Cargar clientes
function cargarClientes() {
    fetch(`${api_base_url}/clientes`, {
        headers: getAuthHeader()
    })
        .then(response => {
            if (response.status === 401) {
                logout();
                return;
            }
            return response.json();
        })
        .then(data => {
            if (!data) return;

            clientes = data.clientes;
            renderClientes(clientes);
            actualizarSelectClientes(clientes);
        })
        .catch(error => {
            console.error("Error cargando clientes:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se pudieron cargar los clientes'
            });
        });
}

// Actualizar select de clientes
function actualizarSelectClientes(clientes) {
    const select = document.getElementById("select-cliente");
    select.innerHTML = '<option value="">Consumidor Final</option>';

    clientes.forEach(cliente => {
        const option = document.createElement("option");
        option.value = cliente.id;
        option.textContent = `${cliente.nombre} - ${cliente.cedula || 'Sin cédula'}`;
        select.appendChild(option);
    });
}

// Renderizar clientes
function renderClientes(clientes) {
    const container = document.getElementById("client-table-body");
    container.innerHTML = "";

    clientes.forEach(cliente => {
        const item = document.createElement("div");
        item.className = "cliente-item";
        item.innerHTML = `
            <div class="cliente-info-item">
                <div class="cliente-nombre">${cliente.nombre}</div>
                <div class="cliente-cedula">Cédula: ${cliente.cedula || 'No registrada'}</div>
                <div class="cliente-contacto">${cliente.contacto}</div>
            </div>
            <div class="cliente-fecha">${cliente.fecha_registro}</div>
            <div class="cliente-acciones">
                <button class="btn-editar" onclick="abrirModalEditarCliente(${cliente.id}, '${cliente.nombre.replace(/'/g, "\\'")}', '${cliente.contacto.replace(/'/g, "\\'")}', '${cliente.cedula ? cliente.cedula.replace(/'/g, "\\'") : ''}')">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn-eliminar" onclick="eliminarCliente(${cliente.id})">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </div>
        `;
        container.appendChild(item);
    });
}

// Registrar cliente
function registrarCliente() {
    const nombre = document.getElementById("client-name").value;
    const cedula = document.getElementById("client-cedula").value;
    const contacto = document.getElementById("client-contact").value;

    if (!cedula) {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'La cédula es obligatoria'
        });
        return;
    }

    fetch(`${api_base_url}/registrar_cliente`, {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify({ nombre, contacto, cedula })
    })
        .then(response => {
            if (response.status === 401) {
                logout();
                return;
            }
            return response.json();
        })
        .then(data => {
            if (!data) return;

            if (data.success) {
                document.getElementById("add-client-form").reset();
                cargarClientes();
                Swal.fire({
                    icon: 'success',
                    title: '¡Cliente registrado!',
                    text: 'El cliente ha sido registrado correctamente',
                    timer: 1500,
                    showConfirmButton: false
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: data.mensaje || 'Error al registrar cliente'
                });
            }
        })
        .catch(error => {
            console.error("Error al registrar cliente:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Ocurrió un error al registrar el cliente'
            });
        });
}

// Abrir modal para editar cliente
window.abrirModalEditarCliente = function (id, nombre, contacto, cedula) {
    document.getElementById("edit-client-id").value = id;
    document.getElementById("edit-client-name").value = nombre;
    document.getElementById("edit-client-contact").value = contacto;
    document.getElementById("edit-client-cedula").value = cedula || '';

    document.getElementById("modal-editar-cliente").classList.add("mostrar");
}

// Actualizar cliente
function actualizarCliente() {
    const id = document.getElementById("edit-client-id").value;
    const nombre = document.getElementById("edit-client-name").value;
    const contacto = document.getElementById("edit-client-contact").value;
    const cedula = document.getElementById("edit-client-cedula").value;

    if (!cedula) {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'La cédula es obligatoria'
        });
        return;
    }

    fetch(`${api_base_url}/actualizar_cliente/${id}`, {
        method: "PUT",
        headers: getAuthHeader(),
        body: JSON.stringify({ nombre, contacto, cedula })
    })
        .then(response => {
            if (response.status === 401) {
                logout();
                return;
            }
            return response.json();
        })
        .then(data => {
            if (!data) return;

            if (data.success) {
                document.getElementById("modal-editar-cliente").classList.remove("mostrar");
                cargarClientes();
                Swal.fire({
                    icon: 'success',
                    title: '¡Actualizado!',
                    text: 'El cliente ha sido actualizado correctamente',
                    timer: 1500,
                    showConfirmButton: false
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: data.mensaje || 'Error al actualizar cliente'
                });
            }
        })
        .catch(error => {
            console.error("Error actualizando cliente:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Ocurrió un error al actualizar el cliente'
            });
        });
}

// Eliminar cliente
window.eliminarCliente = function (id) {
    Swal.fire({
        title: '¿Eliminar cliente?',
        text: "Esta acción no se puede deshacer",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            fetch(`${api_base_url}/eliminar_cliente/${id}`, {
                method: "DELETE",
                headers: getAuthHeader()
            })
                .then(response => {
                    if (response.status === 401) {
                        logout();
                        return;
                    }
                    return response.json();
                })
                .then(data => {
                    if (!data) return;

                    if (data.success) {
                        cargarClientes();
                        Swal.fire({
                            title: '¡Eliminado!',
                            text: 'El cliente ha sido eliminado.',
                            icon: 'success',
                            timer: 1500,
                            showConfirmButton: false
                        });
                    } else {
                        Swal.fire({
                            title: 'Error',
                            text: data.mensaje,
                            icon: 'error'
                        });
                    }
                })
                .catch(error => {
                    console.error("Error eliminando cliente:", error);
                    Swal.fire({
                        title: 'Error',
                        text: 'Ocurrió un error al eliminar el cliente',
                        icon: 'error'
                    });
                });
        }
    });
}

// Cargar reportes
function cargarReportes() {
    // Mostrar indicador de carga
    document.getElementById("sales-history-body").innerHTML = '<div class="loading">Cargando reportes...</div>';

    Promise.all([
        cargarHistorialVentas(),
        cargarGraficos()
    ]).catch(error => {
        console.error("Error cargando reportes:", error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudieron cargar los reportes. Intente nuevamente.'
        });
    });
}

// Cargar gráficos
function cargarGraficos() {
    return new Promise((resolve, reject) => {
        const token = localStorage.getItem('authToken');
        if (!token) {
            reject(new Error("No autenticado"));
            return;
        }

        fetch(`${api_base_url}/reportes/datos_graficos`, {
            headers: getAuthHeader()
        })
            .then(response => {
                if (response.status === 401) {
                    logout();
                    reject(new Error("No autorizado"));
                    return;
                }
                return response.json();
            })
            .then(data => {
                if (!data) {
                    reject(new Error("No se recibieron datos"));
                    return;
                }

                if (data.success) {
                    // Paleta de colores mejorada
                    const colores = ['#4361ee', '#3f37c9', '#4cc9f0', '#4895ef', '#560bad', '#b5179e', '#f72585', '#7209b7'];

                    // 1. Gráfico de Ventas - Barras verticales
                    new Chart(document.getElementById('ventasChart'), {
                        type: 'bar',
                        data: {
                            labels: data.ventas_recientes.fechas,
                            datasets: [{
                                label: 'Ventas $',
                                data: data.ventas_recientes.totales,
                                backgroundColor: '#4361ee',
                                borderColor: '#3f37c9',
                                borderWidth: 1
                            }]
                        },
                        options: {
                            responsive: true,
                            plugins: {
                                legend: {
                                    display: false
                                }
                            },
                            scales: {
                                y: {
                                    beginAtZero: true,
                                    grid: {
                                        color: 'rgba(0, 0, 0, 0.05)'
                                    }
                                },
                                x: {
                                    grid: {
                                        display: false
                                    }
                                }
                            }
                        }
                    });

                    // 2. Stock por categoría - Barras horizontales
                    new Chart(document.getElementById('stockChart'), {
                        type: 'bar',
                        data: {
                            labels: data.stock_categorias.categorias,
                            datasets: [{
                                label: 'Stock',
                                data: data.stock_categorias.cantidades,
                                backgroundColor: colores,
                                borderWidth: 0
                            }]
                        },
                        options: {
                            indexAxis: 'y',
                            responsive: true,
                            plugins: {
                                legend: {
                                    display: false
                                }
                            },
                            scales: {
                                x: {
                                    beginAtZero: true,
                                    grid: {
                                        color: 'rgba(0, 0, 0, 0.05)'
                                    }
                                },
                                y: {
                                    grid: {
                                        display: false
                                    }
                                }
                            }
                        }
                    });

                    // 3. Productos más vendidos - Barras verticales
                    new Chart(document.getElementById('topProductosChart'), {
                        type: 'bar',
                        data: {
                            labels: data.top_productos.nombres,
                            datasets: [{
                                label: 'Vendidos',
                                data: data.top_productos.cantidades,
                                backgroundColor: '#4cc9f0',
                                borderWidth: 0
                            }]
                        },
                        options: {
                            responsive: true,
                            plugins: {
                                legend: {
                                    display: false
                                }
                            },
                            scales: {
                                y: {
                                    beginAtZero: true,
                                    grid: {
                                        color: 'rgba(0, 0, 0, 0.05)'
                                    }
                                },
                                x: {
                                    grid: {
                                        display: false
                                    }
                                }
                            }
                        }
                    });

                    // 4. Bajo stock - Gráfico de radar
                    new Chart(document.getElementById('bajoStockChart'), {
                        type: 'radar',
                        data: {
                            labels: data.bajo_stock.productos,
                            datasets: [{
                                label: 'Stock Actual',
                                data: data.bajo_stock.stock,
                                backgroundColor: 'rgba(239, 35, 60, 0.2)',
                                borderColor: '#ef233c',
                                pointBackgroundColor: '#ef233c',
                                pointBorderColor: '#fff',
                                pointHoverBackgroundColor: '#fff',
                                pointHoverBorderColor: '#ef233c'
                            }]
                        },
                        options: {
                            responsive: true,
                            scales: {
                                r: {
                                    beginAtZero: true,
                                    min: 0,
                                    max: Math.max(...data.bajo_stock.stock) + 5,
                                    ticks: {
                                        stepSize: 2
                                    }
                                }
                            },
                            plugins: {
                                legend: {
                                    display: false
                                }
                            }
                        }
                    });

                    resolve();
                } else {
                    reject(new Error(data.mensaje || "Error en los datos"));
                }
            })
            .catch(error => {
                console.error("Error cargando gráficos:", error);
                reject(error);
            });
    });
}

// Cargar historial de ventas
function cargarHistorialVentas() {
    return new Promise((resolve, reject) => {
        fetch(`${api_base_url}/reportes/historial_ventas`, {
            headers: getAuthHeader()
        })
            .then(response => {
                if (response.status === 401) {
                    logout();
                    reject(new Error("No autorizado"));
                    return;
                }
                return response.json();
            })
            .then(data => {
                if (!data) {
                    reject(new Error("No se recibieron datos"));
                    return;
                }

                if (data.success) {
                    const container = document.getElementById("sales-history-body");
                    container.innerHTML = "";

                    if (data.ventas && data.ventas.length > 0) {
                        data.ventas.forEach(venta => {
                            const item = document.createElement("div");
                            item.className = "venta-item";
                            item.innerHTML = `
                                <div class="venta-id">#${venta.id}</div>
                                <div>${venta.fecha}</div>
                                <div>${venta.cliente || 'Consumidor Final'}</div>
                                <div>${venta.vendedor}</div>
                                <div class="venta-total">$${venta.total.toFixed(2)}</div>
                            `;
                            container.appendChild(item);
                        });
                    } else {
                        container.innerHTML = '<div class="no-data">No hay ventas registradas</div>';
                    }
                    resolve();
                } else {
                    reject(new Error(data.mensaje || "Error en los datos"));
                }
            })
            .catch(error => {
                console.error("Error cargando historial de ventas:", error);
                reject(error);
            });
    });
}

// Buscar producto para facturación
window.buscarProducto = function () {
    const nombre = document.getElementById("buscar-producto").value;
    if (nombre.trim() === "") {
        Swal.fire({
            icon: 'warning',
            title: 'Campo vacío',
            text: 'Ingrese un nombre de producto'
        });
        return;
    }

    fetch(`${api_base_url}/buscar_producto/${encodeURIComponent(nombre)}`, {
        headers: getAuthHeader()
    })
        .then(response => {
            if (response.status === 401) {
                logout();
                return;
            }
            return response.json();
        })
        .then(data => {
            if (!data) return;

            const resultados = document.getElementById("resultados-busqueda");
            resultados.innerHTML = "";

            if (data.productos.length === 0) {
                resultados.innerHTML = "<p class='no-resultados'>No se encontraron productos</p>";
                return;
            }

            data.productos.forEach(producto => {
                const card = document.createElement("div");
                card.className = "producto-card";
                card.innerHTML = `
                    <div class="producto-imagen" style="background-color: ${getRandomColor()}">
                        ${producto.nombre.charAt(0)}
                    </div>
                    <div class="producto-info">
                        <h4>${producto.nombre}</h4>
                        <p>$${producto.precio.toFixed(2)}</p>
                        <p>Vence: ${producto.fecha_vencimiento || 'No especificada'}</p>
                        <div class="producto-acciones">
                            <input type="number" id="cantidad-${producto.id}" min="1" max="${producto.stock}" value="1">
                            <button onclick="agregarAlCarrito(${producto.id}, '${producto.nombre.replace(/'/g, "\\'")}', ${producto.precio})">
                                <i class="fas fa-cart-plus"></i>
                            </button>
                        </div>
                    </div>
                `;
                resultados.appendChild(card);
            });
        })
        .catch(error => {
            console.error("Error buscando productos:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Ocurrió un error al buscar productos'
            });
        });
};

// Generar color aleatorio para las imágenes de producto
function getRandomColor() {
    const colors = [
        '#4361ee', '#3f37c9', '#4cc9f0', '#4895ef',
        '#560bad', '#b5179e', '#f72585', '#7209b7'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Agregar producto al carrito
window.agregarAlCarrito = function (id, nombre, precio) {
    const cantidadInput = document.getElementById(`cantidad-${id}`);
    const cantidad = parseInt(cantidadInput.value);

    if (isNaN(cantidad) || cantidad <= 0) {
        Swal.fire({
            icon: 'error',
            title: 'Cantidad inválida',
            text: 'Ingrese una cantidad válida'
        });
        return;
    }

    const productoExistente = carrito.find(item => item.id === id);

    if (productoExistente) {
        productoExistente.cantidad += cantidad;
    } else {
        carrito.push({
            id,
            nombre,
            precio,
            cantidad
        });
    }

    actualizarCarrito();
    document.getElementById("buscar-producto").value = "";
    document.getElementById("resultados-busqueda").innerHTML = "";

    // Mostrar notificación
    Swal.fire({
        position: 'top-end',
        icon: 'success',
        title: 'Producto agregado',
        showConfirmButton: false,
        timer: 1000
    });
};

// Actualizar carrito
function actualizarCarrito() {
    const container = document.getElementById("carrito-items");
    container.innerHTML = "";
    totalVenta = 0;

    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        totalVenta += subtotal;

        const itemElement = document.createElement("div");
        itemElement.className = "carrito-item";
        itemElement.innerHTML = `
            <div class="carrito-item-info">
                <div class="carrito-item-nombre">${item.nombre}</div>
                <div class="carrito-item-detalle">
                    <span class="carrito-item-precio">$${item.precio.toFixed(2)} c/u</span>
                    <span class="carrito-item-cantidad">${item.cantidad} unidades</span>
                </div>
            </div>
            <div class="carrito-item-subtotal">$${subtotal.toFixed(2)}</div>
            <div class="carrito-item-eliminar" onclick="eliminarDelCarrito(${item.id})">
                <i class="fas fa-times"></i>
            </div>
        `;
        container.appendChild(itemElement);
    });

    document.getElementById("Total").textContent = `$${totalVenta.toFixed(2)}`;
}

// Eliminar producto del carrito
window.eliminarDelCarrito = function (id) {
    carrito = carrito.filter(item => item.id !== id);
    actualizarCarrito();
};

// Resetear UI del carrito
function resetCarritoUI() {
    carrito = [];
    totalVenta = 0;
    document.getElementById("carrito-items").innerHTML = "";
    document.getElementById("Total").textContent = "$0.00";
    document.getElementById("buscar-producto").value = "";
    document.getElementById("resultados-busqueda").innerHTML = "";
    document.getElementById("select-cliente").value = "";
}

// Finalizar venta
window.finalizarVenta = function (event) {
    try {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
        }

        if (carrito.length === 0) {
            Swal.fire({
                icon: 'warning',
                title: 'Carrito vacío',
                text: 'No hay productos en el carrito'
            });
            return;
        }

        const selectCliente = document.getElementById("select-cliente");
        const clienteId = selectCliente.value;
        let clienteNombre = "Consumidor Final";

        if (clienteId && clienteId !== "") {
            const clienteSeleccionado = clientes.find(cliente => cliente.id == clienteId);
            if (clienteSeleccionado) {
                clienteNombre = clienteSeleccionado.nombre;
            }
        }

        const detalles = carrito.map(item => ({
            id_producto: item.id,
            cantidad: item.cantidad,
            precio_unitario: item.precio
        }));

        fetch(`${api_base_url}/registrar_venta`, {
            method: "POST",
            headers: getAuthHeader(),
            body: JSON.stringify({
                total: totalVenta,
                cliente_id: clienteId || null,
                detalles: detalles
            })
        })
            .then(response => {
                if (response.status === 401) {
                    logout();
                    return;
                }
                return response.json();
            })
            .then(data => {
                if (!data) return;

                if (data.success) {
                    mostrarOpcionesPostVenta(data.id_venta);
                    resetCarritoUI();
                    cargarProductos();
                    loadSystemStats();

                    Swal.fire({
                        icon: 'success',
                        title: '¡Venta exitosa!',
                        text: `Venta registrada con ID #${data.id_venta}`,
                        showConfirmButton: true
                    });
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: data.mensaje || 'Error al registrar la venta'
                    });
                }
            })
            .catch(error => {
                console.error("Error registrando venta:", error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Ocurrió un error al registrar la venta'
                });
            });
    } catch (e) {
        console.error("Error en finalizarVenta:", e);
        Swal.fire({
            icon: 'error',
            title: 'Error crítico',
            text: 'Ocurrió un error inesperado al procesar la venta'
        });
    }
};

// Mostrar opciones post venta
function mostrarOpcionesPostVenta(ventaId) {
    const opcionesAnteriores = document.querySelector(".opciones-venta");
    if (opcionesAnteriores) {
        opcionesAnteriores.remove();
    }

    const opcionesHTML = `
        <div class="opciones-venta">
            <h3>Venta registrada exitosamente! N° ${ventaId}</h3>
            <div class="botones-venta">
                <a href="http://localhost:5000/facturas/${ventaId}.pdf" 
                   download="factura_${ventaId}.pdf" 
                   class="btn-descargar">
                    <i class="fas fa-file-pdf"></i> Descargar Factura
                </a>
                <button onclick="mostrarFormularioWhatsApp(${ventaId})" class="btn-whatsapp">
                    <i class="fab fa-whatsapp"></i> Enviar por WhatsApp
                </button>
                <button onclick="nuevaVenta()" class="btn-nueva">
                    <i class="fas fa-plus"></i> Nueva Venta
                </button>
            </div>
            <div id="whatsapp-form-container" class="whatsapp-form-container">
                <div class="whatsapp-form">
                    <h4>Enviar factura por WhatsApp</h4>
                    <input type="text" id="telefono" placeholder="Número (ej: 1123456789)" class="telefono-input">
                    <div class="whatsapp-botones">
                        <button onclick="enviarWhatsApp(${ventaId})" class="btn-enviar">
                            <i class="fas fa-paper-plane"></i> Enviar
                        </button>
                        <button onclick="ocultarFormularioWhatsApp()" class="btn-cancelar">
                            Cancelar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById("facturacion").insertAdjacentHTML('beforeend', opcionesHTML);
}

window.mostrarFormularioWhatsApp = function (ventaId) {
    document.getElementById("whatsapp-form-container").style.display = "block";
};

window.ocultarFormularioWhatsApp = function () {
    document.getElementById("whatsapp-form-container").style.display = "none";
    document.getElementById("telefono").value = "";
};

window.enviarWhatsApp = function (ventaId) {
    const telefono = document.getElementById("telefono").value;

    if (!telefono || !/^\d{6,15}$/.test(telefono)) {
        Swal.fire({
            icon: 'error',
            title: 'Número inválido',
            text: 'Ingrese un número de WhatsApp válido (solo números, sin espacios ni caracteres especiales)'
        });
        return;
    }

    fetch(`${api_base_url}/enviar_whatsapp`, {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify({
            venta_id: ventaId,
            telefono: telefono
        })
    })
        .then(response => {
            if (response.status === 401) {
                logout();
                return;
            }
            return response.json();
        })
        .then(data => {
            if (!data) return;

            if (data.success) {
                document.getElementById("whatsapp-form-container").style.display = "none";
                document.getElementById("telefono").value = "";
                Swal.fire({
                    icon: 'success',
                    title: '¡Enviado!',
                    text: 'La factura ha sido enviada por WhatsApp',
                    timer: 1500,
                    showConfirmButton: false
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: data.mensaje || 'Error al enviar por WhatsApp'
                });
            }
        })
        .catch(error => {
            console.error("Error enviando WhatsApp:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Ocurrió un error al enviar por WhatsApp'
            });
        });
};

window.nuevaVenta = function () {
    document.querySelector(".opciones-venta").remove();
    resetCarritoUI();
};

// Cerrar sesión
window.logout = function () {
    Swal.fire({
        title: '¿Cerrar sesión?',
        text: "¿Estás seguro de que deseas salir del sistema?",
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, cerrar sesión',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            window.location.href = "login.html";
        }
    });
};

function verificarVencimientos() {
    fetch(`${api_base_url}/alertas`, {
        headers: getAuthHeader()
    })
        .then(response => {
            if (response.status === 401) {
                logout();
                return;
            }
            return response.json();
        })
        .then(data => {
            if (!data) return;

            if (data.success) {
                mostrarAlertas(data.bajo_stock, data.por_vencer);
            }
        })
        .catch(error => {
            console.error("Error verificando alertas:", error);
        });
}

function cargarAlertas() {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    fetch(`${api_base_url}/alertas`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    })
        .then(response => {
            if (response.status === 401) {
                return;
            }
            return response.json();
        })
        .then(data => {
            if (data && data.success) {
                mostrarAlertas(data.bajo_stock, data.por_vencer);
            }
        })
        .catch(error => {
            console.error("Error cargando alertas:", error);
        });
}

function mostrarAlertas(bajoStock, porVencer) {
    if ((bajoStock && bajoStock.length > 0) || (porVencer && porVencer.length > 0)) {
        Swal.fire({
            icon: 'warning',
            title: 'Alertas del Sistema',
            html: `
                <div style="text-align: left; font-family: Arial, sans-serif;">
                    ${bajoStock && bajoStock.length > 0 ? `
                    <div style="margin-bottom: 20px;">
                        <h3 style="color: #ff6b6b; font-size: 18px; display: flex; align-items: center;">
                            <i class="fas fa-exclamation-triangle" style="margin-right: 8px;"></i>
                            Productos con Bajo Stock (${bajoStock.length})
                        </h3>
                        <ul style="list-style: none; padding: 0;">
                            ${bajoStock.map(p => `
                                <li style="padding: 8px 0; border-bottom: 1px solid #eee; display: flex; align-items: center;">
                                    <i class="fas fa-box" style="color: #ff6b6b; margin-right: 8px;"></i>
                                    ${p.nombre} <span style="color: #666; margin-left: 10px;">(${p.cantidad} unidades)</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                    ` : ''}
                    ${porVencer && porVencer.length > 0 ? `
                    <div>
                        <h3 style="color: #ffa500; font-size: 18px; display: flex; align-items: center;">
                            <i class="fas fa-calendar-times" style="margin-right: 8px;"></i>
                            Productos por Vencer (${porVencer.length})
                        </h3>
                        <ul style="list-style: none; padding: 0;">
                            ${porVencer.map(p => `
                                <li style="padding: 8px 0; border-bottom: 1px solid #eee; display: flex; align-items: center;">
                                    <i class="fas fa-clock" style="color: #ffa500; margin-right: 8px;"></i>
                                    ${p.nombre} <span style="color: #666; margin-left: 10px;">(Vence: ${p.fecha_vencimiento})</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                    ` : ''}
                </div>
            `,
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#3085d6',
            background: 'rgba(26, 26, 46, 0.95)',
            color: '#ffffff',
            width: '700px',
            padding: '20px',
            customClass: {
                popup: 'custom-swal-popup',
                title: 'custom-swal-title',
                content: 'custom-swal-content',
                confirmButton: 'custom-swal-button'
            }
        });
    }
}

// Iniciar carga de alertas después del login
setTimeout(cargarAlertas, 3000);

// Mostrar sección inicial
mostrarSeccion('inicio');
