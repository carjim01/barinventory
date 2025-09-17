// Mostrar mensaje de bienvenida
function showWelcomeMessage() {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString('es-ES', { timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit' });
    const formattedDate = now.toLocaleDateString('es-ES', { timeZone: 'America/Bogota', day: '2-digit', month: '2-digit', year: 'numeric' });
    Swal.fire({
        icon: 'success',
        title: '¡Bienvenido, Administrador!',
        html: 'Hora actual: ' + formattedTime + ' - Fecha: ' + formattedDate,
        confirmButtonText: 'Continuar',
        background: 'rgba(26, 26, 46, 0.95)',
        color: 'white',
    });
}

// Función unificada para cargar alertas
function cargarAlertas() {
    fetch("http://localhost:5000/alertas", {
        headers: getAuthHeader()
    })
        .then(response => {
            if (!response.ok) {
                if (response.status === 401) {
                    showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                    setTimeout(logout, 1500);
                } else {
                    console.error('Error HTTP: ' + response.status);
                }
                return null;
            }
            return response.json();
        })
        .then(data => {
            if (data && data.success) {
                mostrarAlertas(data.bajo_stock, data.por_vencer);
            } else if (data) {
                console.error('Error en datos de alertas:', data.message);
            }
        })
        .catch(error => {
            console.error("Error cargando alertas:", error);
        });
}

// Función para mostrar alertas en la interfaz
function mostrarAlertas(bajoStock, porVencer) {
    if ((bajoStock && bajoStock.length > 0) || (porVencer && porVencer.length > 0)) {
        let mensaje = '';
        if (bajoStock && bajoStock.length > 0) {
            mensaje += '<h4>Productos con bajo stock (' + bajoStock.length + ')</h4><ul>' + bajoStock.map(p => '<li>' + p.nombre + ' - ' + p.cantidad + ' unidades</li>').join('') + '</ul>';
        }
        if (porVencer && porVencer.length > 0) {
            mensaje += '<h4>Productos por vencer (' + porVencer.length + ')</h4><ul>' + porVencer.map(p => '<li>' + p.nombre + ' - Vence: ' + p.fecha_vencimiento + '</li>').join('') + '</ul>';
        }

        Swal.fire({
            icon: 'warning',
            title: 'Alertas del Sistema',
            html: mensaje,
            confirmButtonText: 'Entendido',
            background: 'rgba(26, 26, 46, 0.95)',
            color: 'white',
            width: '600px'
        });
    }
}

// Función para cargar registro de actividades
function cargarRegistroActividades() {
    const fecha = document.getElementById('filtro-fecha')?.value || '';
    const usuario = document.getElementById('filtro-usuario')?.value || '';

    let url = 'http://localhost:5000/registro_actividades';
    if (fecha || usuario) {
        url += '?';
        if (fecha) url += 'fecha=' + fecha;
        if (usuario) url += (fecha ? '&' : '') + 'usuario=' + usuario;
    }

    fetch(url, {
        headers: getAuthHeader()
    })
        .then(response => {
            if (!response.ok) {
                if (response.status === 401) {
                    showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                    setTimeout(logout, 1500);
                }
                return null;
            }
            return response.json();
        })
        .then(data => {
            if (!data) return;

            const tabla = document.getElementById('tabla-registro');
            if (!tabla) return;

            tabla.innerHTML = '';

            if (data.success && data.actividades && data.actividades.length > 0) {
                data.actividades.forEach(actividad => {
                    const row = document.createElement('tr');
                    row.innerHTML = '<td>' + actividad.id + '</td><td>' + actividad.usuario + '</td><td>' + actividad.accion + '</td><td>' + actividad.fecha + '</td><td>' + (actividad.detalles || '') + '</td>';
                    tabla.appendChild(row);
                });
            } else {
                tabla.innerHTML = '<tr><td colspan="5" style="text-align: center;">No hay actividades registradas</td></tr>';
            }
        })
        .catch(error => {
            console.error("Error cargando registro de actividades:", error);
            showNotification('Error al cargar registro de actividades', 'error');
        });
}

// Mejorar la función de cargar reportes con manejo de errores
function cargarReportes() {
    const reportesContainer = document.querySelector('.reportes-container');
    if (!reportesContainer) return;

    const oldContent = reportesContainer.innerHTML;
    reportesContainer.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Cargando reportes...</div>';

    Promise.all([
        fetch("http://localhost:5000/reportes/ventas_totales", { headers: getAuthHeader() }),
        fetch("http://localhost:5000/reportes/productos_mas_vendidos", { headers: getAuthHeader() }),
        fetch("http://localhost:5000/reportes/estadisticas_generales", { headers: getAuthHeader() })
    ])
        .then(responses => Promise.all(responses.map(response => {
            if (!response.ok) {
                if (response.status === 401) {
                    showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                    setTimeout(logout, 1500);
                    return null;
                }
                throw new Error('HTTP ' + response.status);
            }
            return response.json();
        })))
        .then(data => {
            reportesContainer.innerHTML = oldContent;

            if (!data[0] || !data[1] || !data[2]) return;

            if (data[0].success) {
                document.getElementById('total-ventas').textContent = '$' + data[0].total.toFixed(2);
            } else {
                console.error("Error en ventas_totales:", data[0].message);
            }

            if (data[1].success) {
                const topProductsContainer = document.getElementById('top-productos');
                topProductsContainer.innerHTML = '';
                if (data[1].productos && data[1].productos.length > 0) {
                    data[1].productos.forEach((product, index) => {
                        const div = document.createElement('div');
                        div.className = 'top-product-item';
                        div.innerHTML = '<span class="product-rank">' + (index + 1) + '.</span><span class="product-name">' + product.nombre + '</span><span class="product-sales">' + product.total_vendido + ' unidades</span>';
                        topProductsContainer.appendChild(div);
                    });
                }
            } else {
                console.error("Error en productos_mas_vendidos:", data[1].message);
            }

            if (data[2].success) {
                const stats = data[2].estadisticas;
                document.querySelectorAll('.stat-item')[0].innerHTML = '<div class="stat-label">Ventas Totales</div><div class="stat-value">$' + stats.ventas_mes_actual.toFixed(2) + '</div><div class="stat-label">' + (stats.variacion_ventas >= 0 ? '+' : '') + stats.variacion_ventas.toFixed(1) + '% <i class="fas fa-arrow-' + (stats.variacion_ventas >= 0 ? 'up trend-up' : 'down trend-down') + '"></i> vs mes anterior</div>';
                // Agrega más estadísticas si están definidas en el HTML
            } else {
                console.error("Error en estadisticas_generales:", data[2].message);
            }
        })
        .catch(error => {
            console.error("Error cargando reportes:", error);
            reportesContainer.innerHTML = oldContent;
            showNotification('Error al cargar reportes. Intente nuevamente.', 'error');
        });
}

// Mejorar la función de editar producto con mejor interfaz
window.editarProducto = async function (id) {
    try {
        const response = await fetch('http://localhost:5000/buscar_producto_id/' + id, {
            headers: getAuthHeader()
        });

        if (!response.ok) {
            if (response.status === 401) {
                showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                setTimeout(logout, 1500);
            } else {
                showNotification('Error al cargar datos del producto', 'error');
            }
            return;
        }

        const data = await response.json();

        if (!data.success) {
            showNotification('Error al cargar datos del producto', 'error');
            return;
        }

        document.getElementById('edit-product-id').value = data.producto.id;
        document.getElementById('edit-product-id_producto').value = data.producto.id_producto;
        document.getElementById('edit-product-name').value = data.producto.nombre;
        document.getElementById('edit-product-category').value = data.producto.categoria;
        document.getElementById('edit-product-price').value = data.producto.precio;
        document.getElementById('edit-product-stock').value = data.producto.cantidad;
        document.getElementById('edit-product-vencimiento').value = data.producto.fecha_vencimiento || '';

        const modal = document.getElementById('editProductModal');
        modal.style.display = 'flex';
        setTimeout(() => modal.classList.add('mostrar'), 10);
    } catch (error) {
        console.error("Error cargando producto:", error);
        showNotification('Error al cargar datos del producto', 'error');
    }
};

// Cerrar modal mejorado 
window.cerrarModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('mostrar');
        setTimeout(() => modal.style.display = 'none', 300);
    }
};

// Verificar autenticación al cargar
document.addEventListener('DOMContentLoaded', async function () {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('user');

    if (!token || !user) {
        showNotification('Debes iniciar sesión primero', 'error');
        setTimeout(() => window.location.href = "login.html", 1500);
        return;
    }

    try {
        const userData = JSON.parse(user);
        if (userData.rol !== 'admin') {
            showNotification('No tienes permisos de administrador', 'error');
            setTimeout(() => window.location.href = "index.html", 1500);
            return;
        }

        showWelcomeMessage();
        crearIndicadorAlertas(); // Asumo que esta función existe para mostrar un badge de alertas
        cargarUsuarios();
        cargarInventario();
        cargarReportes();
        mostrarSeccion('inicio');

        setTimeout(cargarAlertas, 2000);
        setInterval(cargarAlertas, 300000); // Cada 5 minutos
    } catch (e) {
        console.error("Error parsing user data:", e);
        showNotification('Error al cargar datos de usuario', 'error');
        setTimeout(() => window.location.href = "login.html", 1500);
    }
});

// Mostrar/ocultar secciones
window.mostrarSeccion = function (id) {
    document.querySelectorAll('.seccion').forEach(seccion => {
        seccion.classList.add('oculto');
    });
    document.getElementById(id).classList.remove('oculto');

    if (id === 'inicio') {
        cargarGraficos();
    } else if (id === 'reportes') {
        cargarReportesCompletos();
    } else if (id === 'usuarios') {
        cargarUsuarios();
    } else if (id === 'inventario') {
        cargarInventario();
    } else if (id === 'registro') {
        cargarRegistroActividades();
    }
};

// Obtener headers de autenticación
function getAuthHeader() {
    const token = localStorage.getItem('authToken');
    return {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
    };
}

// Cargar usuarios
function cargarUsuarios() {
    const loadingRow = document.createElement('tr');
    loadingRow.innerHTML = '<td colspan="5" style="text-align: center;"><i class="fas fa-spinner fa-spin"></i> Cargando usuarios...</td>';
    document.getElementById('users-table-body').innerHTML = '';
    document.getElementById('users-table-body').appendChild(loadingRow);

    fetch("http://localhost:5000/usuarios", {
        headers: getAuthHeader()
    })
        .then(response => {
            if (!response.ok) {
                if (response.status === 401) {
                    showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                    setTimeout(logout, 1500);
                }
                return null;
            }
            return response.json();
        })
        .then(data => {
            if (!data) return;

            const usersTable = document.getElementById('users-table-body');
            usersTable.innerHTML = '';

            if (data.usuarios && data.usuarios.length > 0) {
                data.usuarios.forEach(user => {
                    const row = document.createElement('tr');
                    row.innerHTML = '<td>' + user.id + '</td><td>' + user.nombre + '</td><td>' + user.correo + '</td><td><span class="badge ' + (user.rol === 'admin' ? 'badge-primary' : 'badge-secondary') + '">' + user.rol + '</span></td><td><button class="editar" onclick="editarUsuario(' + user.id + ')"><i class="fas fa-edit"></i> Editar</button><button class="eliminar" onclick="eliminarUsuario(' + user.id + ')"><i class="fas fa-trash-alt"></i> Eliminar</button></td>';
                    usersTable.appendChild(row);
                });
            } else {
                usersTable.innerHTML = '<tr><td colspan="5" style="text-align: center;">No hay usuarios registrados</td></tr>';
            }
        })
        .catch(error => {
            console.error("Error cargando usuarios:", error);
            showNotification('Error al cargar usuarios', 'error');
        });
}

// Cargar inventario
function cargarInventario() {
    const loadingRow = document.createElement('tr');
    loadingRow.innerHTML = '<td colspan="6" style="text-align: center;"><i class="fas fa-spinner fa-spin"></i> Cargando inventario...</td>';
    document.getElementById('product-table-body').innerHTML = '';
    document.getElementById('product-table-body').appendChild(loadingRow);

    fetch("http://localhost:5000/", {
        headers: getAuthHeader()
    })
        .then(response => {
            if (!response.ok) {
                if (response.status === 401) {
                    showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                    setTimeout(logout, 1500);
                }
                return null;
            }
            return response.json();
        })
        .then(data => {
            if (!data) return;

            const productTable = document.getElementById('product-table-body');
            productTable.innerHTML = '';

            if (data.productos && data.productos.length > 0) {
                data.productos.forEach(product => {
                    const row = document.createElement('tr');
                    row.innerHTML = '<td>' + product.id + '</td><td>' + product.nombre + '</td><td>' + product.categoria + '</td><td>$' + product.precio.toFixed(2) + '</td><td class="' + (product.stock < 10 ? 'text-danger' : '') + '">' + product.stock + '</td><td>' + (product.fecha_vencimiento || 'N/A') + '</td><td><button class="editar" onclick="editarProducto(' + product.id + ')"><i class="fas fa-edit"></i> Editar</button><button class="eliminar" onclick="eliminarProducto(' + product.id + ')"><i class="fas fa-trash-alt"></i> Eliminar</button></td>';
                    productTable.appendChild(row);
                });
            } else {
                productTable.innerHTML = '<tr><td colspan="7" style="text-align: center;">No hay productos en el inventario</td></tr>';
            }
        })
        .catch(error => {
            console.error("Error cargando inventario:", error);
            showNotification('Error al cargar inventario', 'error');
        });
}

// Cargar gráficos
function cargarGraficos() {
    fetch("http://localhost:5000/reportes/datos_graficos", {
        headers: getAuthHeader()
    })
        .then(response => {
            if (!response.ok) {
                if (response.status === 401) {
                    showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                    setTimeout(logout, 1500);
                }
                return null;
            }
            return response.json();
        })
        .then(data => {
            if (!data || !data.success) {
                console.error("Datos de gráficos no disponibles o error en la respuesta");
                return;
            }

            // Destruir gráficos existentes solo si existen
            const destroyIfExists = (chartId) => {
                const chart = Chart.getChart(chartId);
                if (chart) chart.destroy();
            };

            // Verificar que los canvas existen antes de crear gráficos
            const createChartIfCanvasExists = (canvasId, config) => {
                const canvas = document.getElementById(canvasId);
                if (!canvas) {
                    console.warn('Canvas ' + canvasId + ' no encontrado');
                    return null;
                }
                return new Chart(canvas, config);
            };

            // 1. Gráfico de Ventas - Línea
            destroyIfExists('ventasChart');
            createChartIfCanvasExists('ventasChart', {
                type: 'line',
                data: {
                    labels: data.ventas_recientes.fechas,
                    datasets: [{
                        label: 'Ventas $',
                        data: data.ventas_recientes.totales,
                        borderColor: '#3498db',
                        backgroundColor: 'rgba(52, 152, 219, 0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'top' },
                        tooltip: { mode: 'index', intersect: false }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: { color: 'rgba(0, 0, 0, 0.05)' }
                        },
                        x: {
                            grid: { display: false }
                        }
                    }
                }
            });

            // 2. Stock por categoría - Doughnut
            destroyIfExists('stockChart');
            createChartIfCanvasExists('stockChart', {
                type: 'doughnut',
                data: {
                    labels: data.stock_categorias.categorias,
                    datasets: [{
                        data: data.stock_categorias.cantidades,
                        backgroundColor: ['#3498db', '#2ecc71', '#f1c40f', '#e74c3c', '#9b59b6'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'right' } },
                    cutout: '70%'
                }
            });

            // 3. Productos con bajo stock - Barras
            destroyIfExists('bajoStockChart');
            createChartIfCanvasExists('bajoStockChart', {
                type: 'bar',
                data: {
                    labels: data.bajo_stock.productos,
                    datasets: [{
                        label: 'Stock Actual',
                        data: data.bajo_stock.stock,
                        backgroundColor: '#e74c3c',
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: { color: 'rgba(0, 0, 0, 0.05)' }
                        },
                        x: {
                            grid: { display: false }
                        }
                    }
                }
            });

            // 4. Productos más vendidos - Polar Area
            destroyIfExists('ventasUsuarioChart');
            createChartIfCanvasExists('ventasUsuarioChart', {
                type: 'polarArea',
                data: {
                    labels: data.top_productos.nombres,
                    datasets: [{
                        data: data.top_productos.cantidades,
                        backgroundColor: [
                            'rgba(52, 152, 219, 0.7)',
                            'rgba(46, 204, 113, 0.7)',
                            'rgba(241, 196, 15, 0.7)',
                            'rgba(155, 89, 182, 0.7)'
                        ],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'right' } }
                }
            });

        })
        .catch(error => {
            console.error("Error cargando gráficos:", error);
            showNotification('Error al cargar gráficos', 'error');
        });
}

// Manejar el formulario de agregar usuario
document.getElementById('add-user-form').addEventListener('submit', function (e) {
    e.preventDefault();

    const nombre = document.getElementById('user-name').value;
    const correo = document.getElementById('user-email').value;
    const contrasena = document.getElementById('user-password').value;
    const rol = document.getElementById('user-role').value;

    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
    submitBtn.disabled = true;

    fetch("http://localhost:5000/registrar_usuario", {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify({ nombre, correo, contrasena, rol })
    })
        .then(response => {
            if (!response.ok) {
                if (response.status === 401) {
                    showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                    setTimeout(logout, 1500);
                }
                return null;
            }
            return response.json();
        })
        .then(data => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;

            if (!data) return;

            if (data.success) {
                this.reset();
                showNotification('Usuario registrado con éxito');
                cargarUsuarios();
            } else {
                showNotification(data.message || 'Error al registrar usuario', 'error');
            }
        })
        .catch(error => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            console.error("Error agregando usuario:", error);
            showNotification('Error al registrar usuario', 'error');
        });
});

// Manejar el formulario de agregar producto
document.getElementById('add-product-form').addEventListener('submit', function (e) {
    e.preventDefault();

    const id_producto = document.getElementById('id_producto').value;
    const nombre = document.getElementById('product-name').value;
    const categoria = document.getElementById('product-category').value;
    const precio = document.getElementById('product-price').value;
    const stock = document.getElementById('product-stock').value;
    const fecha_vencimiento = document.getElementById('product-vencimiento').value;

    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
    submitBtn.disabled = true;

    fetch("http://localhost:5000/registrar", {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify({ id_producto, nombre, categoria, precio, cantidad: stock })
    })
        .then(response => {
            if (!response.ok) {
                if (response.status === 401) {
                    showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                    setTimeout(logout, 1500);
                }
                return null;
            }
            return response.json();
        })
        .then(data => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;

            if (!data) return;

            if (data.success) {
                this.reset();
                showNotification('Producto registrado con éxito');
                cargarInventario();
            } else {
                showNotification(data.message || 'Error al registrar producto', 'error');
            }
        })
        .catch(error => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            console.error("Error agregando producto:", error);
            showNotification('Error al registrar producto', 'error');
        });
});

// Funciones para eliminar
window.eliminarUsuario = async function (id) {
    const result = await Swal.fire({
        title: '¿Eliminar usuario?',
        text: "Esta acción no se puede deshacer",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#e74c3c',
        cancelButtonColor: '#95a5a6',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
        fetch('http://localhost:5000/eliminar_usuario/' + id, {
            method: "DELETE",
            headers: getAuthHeader()
        })
            .then(response => {
                if (!response.ok) {
                    if (response.status === 401) {
                        showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                        setTimeout(logout, 1500);
                    }
                    return null;
                }
                return response.json();
            })
            .then(data => {
                if (!data) return;

                if (data.success) {
                    showNotification('Usuario eliminado con éxito');
                    cargarUsuarios();
                } else {
                    showNotification(data.message || 'Error al eliminar usuario', 'error');
                }
            })
            .catch(error => {
                console.error("Error eliminando usuario:", error);
                showNotification('Error al eliminar usuario', 'error');
            });
    }
};

window.eliminarProducto = async function (id) {
    const result = await Swal.fire({
        title: '¿Eliminar producto?',
        text: "Esta acción no se puede deshacer",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#e74c3c',
        cancelButtonColor: '#95a5a6',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
        fetch('http://localhost:5000/eliminar/' + id, {
            method: "DELETE",
            headers: getAuthHeader()
        })
            .then(response => {
                if (!response.ok) {
                    if (response.status === 401) {
                        showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                        setTimeout(logout, 1500);
                    }
                    return null;
                }
                return response.json();
            })
            .then(data => {
                if (!data) return;

                if (data.success) {
                    showNotification('Producto eliminado con éxito');
                    cargarInventario();
                } else {
                    showNotification(data.message || 'Error al eliminar producto', 'error');
                }
            })
            .catch(error => {
                console.error("Error eliminando producto:", error);
                showNotification('Error al eliminar producto', 'error');
            });
    }
};

// Funciones para editar
// Función para editar usuario (completamente implementada)
window.editarUsuario = async function (id) {
    try {
        // Obtener la lista de usuarios
        const response = await fetch("http://localhost:5000/usuarios", {
            headers: getAuthHeader()
        });

        if (!response.ok) {
            if (response.status === 401) {
                showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                setTimeout(logout, 1500);
            } else {
                showNotification('Error al cargar datos del usuario', 'error');
            }
            return;
        }

        const data = await response.json();

        if (!data.success || !data.usuarios) {
            showNotification('Error al cargar datos del usuario', 'error');
            return;
        }

        // Encontrar el usuario específico
        const usuario = data.usuarios.find(user => user.id === id);
        if (!usuario) {
            showNotification('Usuario no encontrado', 'error');
            return;
        }

        // Llenar el formulario con los datos del usuario
        document.getElementById('edit-user-id').value = usuario.id;
        document.getElementById('edit-user-name').value = usuario.nombre;
        document.getElementById('edit-user-email').value = usuario.correo;
        document.getElementById('edit-user-password').value = '';
        document.getElementById('edit-user-role').value = usuario.rol;

        // Mostrar el modal
        const modal = document.getElementById('editUserModal');
        modal.style.display = 'flex';
        setTimeout(() => modal.classList.add('mostrar'), 10);

    } catch (error) {
        console.error("Error cargando usuario:", error);
        showNotification('Error al cargar datos del usuario', 'error');
    }
};

// Manejar el formulario de edición de usuario
document.getElementById('edit-user-form').addEventListener('submit', function (e) {
    e.preventDefault();

    const id = document.getElementById('edit-user-id').value;
    const nombre = document.getElementById('edit-user-name').value;
    const correo = document.getElementById('edit-user-email').value;
    const contrasena = document.getElementById('edit-user-password').value;
    const rol = document.getElementById('edit-user-role').value;

    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
    submitBtn.disabled = true;

    // Preparar datos para enviar (solo enviar contraseña si se proporcionó)
    const datos = { nombre, correo, rol };
    if (contrasena) {
        datos.contrasena = contrasena;
    }

    fetch('http://localhost:5000/actualizar_usuario/' + id, {
        method: "PUT",
        headers: getAuthHeader(),
        body: JSON.stringify(datos)
    })
        .then(response => {
            if (!response.ok) {
                if (response.status === 401) {
                    showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                    setTimeout(logout, 1500);
                }
                return response.json().then(errorData => {
                    throw new Error(errorData.message || 'Error al actualizar usuario');
                });
            }
            return response.json();
        })
        .then(data => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;

            if (data.success) {
                showNotification('Usuario actualizado con éxito');
                cerrarModal('editUserModal');
                cargarUsuarios();
            } else {
                showNotification(data.message || 'Error al actualizar usuario', 'error');
            }
        })
        .catch(error => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            console.error("Error actualizando usuario:", error);
            showNotification(error.message || 'Error al actualizar usuario', 'error');
        });
});

// Manejar el formulario de edición
document.getElementById('edit-product-form').addEventListener('submit', function (e) {
    e.preventDefault();

    const id = document.getElementById('edit-product-id').value;
    const id_producto = document.getElementById('edit-product-id_producto').value;
    const nombre = document.getElementById('edit-product-name').value;
    const categoria = document.getElementById('edit-product-category').value;
    const precio = document.getElementById('edit-product-price').value;
    const stock = document.getElementById('edit-product-stock').value;
    const fecha_vencimiento = document.getElementById('edit-product-vencimiento').value; // Añadido

    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
    submitBtn.disabled = true;

    fetch('http://localhost:5000/actualizar/' + id, {
        method: "PUT",
        headers: getAuthHeader(),
        body: JSON.stringify({
            nombre,
            categoria,
            precio,
            cantidad: stock,
            fecha_vencimiento  // Añadido
        })
    })
        .then(response => {
            if (!response.ok) {
                if (response.status === 401) {
                    showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                    setTimeout(logout, 1500);
                }
                return null;
            }
            return response.json();
        })
        .then(data => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;

            if (!data) return;

            if (data.success) {
                showNotification('Producto actualizado con éxito');
                cerrarModal('editProductModal');
                cargarInventario();
            } else {
                showNotification(data.message || 'Error al actualizar producto', 'error');
            }
        })
        .catch(error => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            console.error("Error actualizando producto:", error);
            showNotification('Error al actualizar producto', 'error');
        });
});

// En script_admin.js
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

// Inicializar gráficos al cargar la página
document.addEventListener('DOMContentLoaded', function () {
    if (typeof Chart === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
        script.onload = cargarGraficos;
        document.head.appendChild(script);
    }
});

// Función para cargar mini gráficos en reportes
function cargarMiniGraficos(estadisticas) {
    const ventasCtx = document.getElementById('miniVentasChart').getContext('2d');
    if (window.miniVentasChart) window.miniVentasChart.destroy();
    window.miniVentasChart = new Chart(ventasCtx, {
        type: 'line',
        data: {
            labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
            datasets: [{ data: [1200, 1900, 1500, 2000, 1800, 2500, 2200], borderColor: '#3498db', borderWidth: 2, tension: 0.4, fill: false, pointRadius: 0 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { enabled: false } }, scales: { y: { display: false }, x: { display: false } } }
    });

    const stockCtx = document.getElementById('miniStockChart').getContext('2d');
    if (window.miniStockChart) window.miniStockChart.destroy();
    window.miniStockChart = new Chart(stockCtx, {
        type: 'doughnut',
        data: {
            labels: ['Normal', 'Bajo Stock'],
            datasets: [{ data: [estadisticas.total_productos - estadisticas.bajo_stock, estadisticas.bajo_stock], backgroundColor: ['#2ecc71', '#f39c12'], borderWidth: 0 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, cutout: '70%' }
    });

    const vendedoresCtx = document.getElementById('miniVendedoresChart').getContext('2d');
    if (window.miniVendedoresChart) window.miniVendedoresChart.destroy();
    window.miniVendedoresChart = new Chart(vendedoresCtx, {
        type: 'bar',
        data: { labels: ['Juan', 'María', 'Carlos'], datasets: [{ data: [8450, 7120, 5890], backgroundColor: '#9b59b6', borderWidth: 0 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { enabled: false } }, scales: { y: { display: false }, x: { display: false } } }
    });
}

// Gráfico de tendencias
function actualizarGraficoTendencias(labels, data) {
    const ctx = document.getElementById('tendenciasChart').getContext('2d');
    if (window.tendenciasChart) window.tendenciasChart.destroy();
    window.tendenciasChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Ventas',
                data: data,
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                tooltip: { mode: 'index', intersect: false, callbacks: { label: function (context) { return 'Ventas: $' + context.parsed.y.toFixed(2); } } }
            },
            scales: {
                y: { beginAtZero: false, grid: { color: 'rgba(0, 0, 0, 0.05)' }, ticks: { callback: function (value) { return '$' + value; } } },
                x: { grid: { display: false } }
            }
        }
    });
}

// Función para cargar todos los reportes
async function cargarReportesCompletos() {
    try {
        const statsResponse = await fetch("http://localhost:5000/reportes/estadisticas_generales", { headers: getAuthHeader() });
        if (!statsResponse.ok) {
            if (statsResponse.status === 401) {
                showNotification('Sesión expirada. Redirigiendo al login...', 'error');
                setTimeout(logout, 1500);
            }
            throw new Error('HTTP ' + statsResponse.status);
        }
        const statsData = await statsResponse.json();

        if (statsData.success) {
            const stats = statsData.estadisticas;
            document.querySelectorAll('.stat-item')[0].innerHTML = '<div class="stat-label">Ventas Totales</div><div class="stat-value">$' + stats.ventas_mes_actual.toFixed(2) + '</div><div class="stat-label">' + (stats.variacion_ventas >= 0 ? '+' : '') + stats.variacion_ventas.toFixed(1) + '% <i class="fas fa-arrow-' + (stats.variacion_ventas >= 0 ? 'up trend-up' : 'down trend-down') + '"></i> vs mes anterior</div>';
            document.querySelectorAll('.stat-item')[1].innerHTML = '<div class="stat-label">Productos Vendidos</div><div class="stat-value">' + stats.productos_vendidos + '</div>';
            document.querySelectorAll('.stat-item')[2].innerHTML = '<div class="stat-label">Clientes Nuevos</div><div class="stat-value">' + stats.clientes_nuevos + '</div>';
            document.querySelectorAll('.stat-item')[3].innerHTML = '<div class="stat-label">Ticket Promedio</div><div class="stat-value">$' + stats.ticket_promedio.toFixed(2) + '</div>';
            document.querySelector('.reporte-stock .stats-grid').innerHTML = '<div class="stat-item"><div class="stat-label">Productos</div><div class="stat-value">' + stats.total_productos + '</div></div><div class="stat-item"><div class="stat-label">Bajo Stock</div><div class="stat-value">' + stats.bajo_stock + '</div></div>';
        }

        const periodo = document.getElementById('report-period')?.value || 'month';
        const categoria = document.getElementById('report-category')?.value || '';
        const productosResponse = await fetch('http://localhost:5000/reportes/productos_mas_vendidos_filtrados?categoria=' + categoria + '&limite=5', { headers: getAuthHeader() });
        if (!productosResponse.ok) throw new Error('HTTP ' + productosResponse.status);
        const productosData = await productosResponse.json();

        if (productosData.success) {
            const topProductsContainer = document.getElementById('top-productos');
            topProductsContainer.innerHTML = '';
            if (productosData.productos && productosData.productos.length > 0) {
                productosData.productos.forEach((producto, index) => {
                    const div = document.createElement('div');
                    div.className = 'top-product-item';
                    div.innerHTML = '<div class="product-rank">' + (index + 1) + '</div><div class="product-name">' + producto.nombre + '</div><div class="product-sales">' + producto.total_vendido + ' unidades</div>';
                    topProductsContainer.appendChild(div);
                });
            } else {
                topProductsContainer.innerHTML = '<div class="no-data">No hay datos de productos vendidos</div>';
            }
        }

        const vendedoresResponse = await fetch("http://localhost:5000/reportes/mejores_vendedores?limite=3", { headers: getAuthHeader() });
        if (!vendedoresResponse.ok) throw new Error('HTTP ' + vendedoresResponse.status);
        const vendedoresData = await vendedoresResponse.json();

        if (vendedoresData.success) {
            const vendedoresContainer = document.querySelector('.reporte-usuarios');
            let vendedoresHTML = '';
            if (vendedoresData.vendedores && vendedoresData.vendedores.length > 0) {
                vendedoresData.vendedores.forEach((vendedor, index) => {
                    vendedoresHTML += '<div class="top-product-item"><div class="product-rank">' + (index + 1) + '</div><div class="product-name">' + vendedor.nombre + '</div><div class="product-sales">$' + vendedor.total_ventas.toFixed(2) + '</div></div>';
                });
                vendedoresContainer.querySelector('.top-product-item').parentNode.innerHTML = vendedoresHTML;
            }
        }

        const ventasResponse = await fetch('http://localhost:5000/reportes/ventas_por_periodo?periodo=' + periodo, { headers: getAuthHeader() });
        if (!ventasResponse.ok) throw new Error('HTTP ' + ventasResponse.status);
        const ventasData = await ventasResponse.json();

        if (ventasData.success) {
            actualizarGraficoTendencias(ventasData.labels, ventasData.data);
        }

        cargarMiniGraficos(statsData.estadisticas);
    } catch (error) {
        console.error("Error cargando reportes:", error);
        showNotification('Error al cargar reportes', 'error');
    }
}

// Manejar cambios en los filtros
document.querySelector('.apply-filters')?.addEventListener('click', cargarReportesCompletos);

// Verificar estado del servidor
function verificarEstadoServidor() {
    return fetch('http://localhost:5000/health', { method: 'GET', headers: getAuthHeader() })
        .then(response => response.ok ? response.json().then(data => data.status === 'healthy') : false)
        .catch(() => false);
}

function mostrarEstadoServidor() {
    verificarEstadoServidor().then(disponible => {
        let statusElement = document.getElementById('server-status');
        if (!statusElement) {
            statusElement = document.createElement('div');
            statusElement.id = 'server-status';
            statusElement.className = 'server-status';
            document.body.appendChild(statusElement);
        }
        statusElement.className = 'server-status ' + (disponible ? 'online' : 'offline');
        statusElement.innerHTML = '<i class="fas fa-' + (disponible ? 'check-circle' : 'exclamation-triangle') + '"></i> ' + (disponible ? 'Servidor en línea' : 'Servidor fuera de línea');
    });
}

setInterval(mostrarEstadoServidor, 30000);
document.addEventListener('DOMContentLoaded', mostrarEstadoServidor);