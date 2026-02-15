// ===============================================
// APP.JS - Lógica principal de la aplicación
// ===============================================
// Este archivo contiene toda la lógica de:
// - Autenticación (Login y Registro)
// - CRUD de productos
// - CRUD de categorías
// - Gestión de movimientos
// - Actualización de la interfaz

let productModal; // Variable para controlar el modal
let categoryModal; // Variable para controlar el modal de categoría
let employeeModal; // Variable para controlar el modal de empleado
let currentEditingProductId = null; // ID del producto que se está editando
let currentEditingEmployeeId = null; // ID del empleado que se está editando
let tabsInitialized = false; // Verificar si los tabs ya fueron inicializados

// ========== INICIALIZACIÓN ==========
// Cuando la página carga, ejecutar estas funciones
document.addEventListener('DOMContentLoaded', function() {
    // Verificar que localStorage esté disponible
    if (!isLocalStorageAvailable()) {
        alert('localStorage no está disponible. La aplicación no funcionará correctamente.');
        return;
    }

    // Inicializar almacenamiento con datos por defecto
    initializeStorage();
    
    // Inicializar modales de Bootstrap
    productModal = new bootstrap.Modal(document.getElementById('productModal'));
    categoryModal = new bootstrap.Modal(document.getElementById('categoryModal'));
    employeeModal = new bootstrap.Modal(document.getElementById('employeeModal'));

    // Cargar eventos de formularios
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('productForm').addEventListener('submit', handleProductSubmit);
    document.getElementById('categoryForm').addEventListener('submit', handleCategorySubmit);
    document.getElementById('employeeForm').addEventListener('submit', handleEmployeeSubmit);
    document.getElementById('entryForm').addEventListener('submit', handleEntrySubmit);
    document.getElementById('exitForm').addEventListener('submit', handleExitSubmit);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    document.getElementById('searchInventory').addEventListener('input', filterInventory);

    // Usar setTimeout para asegurar que Bootstrap está listo
    setTimeout(function() {
        // Inicializar tabs de Bootstrap manualmente
        const loginTabElement = document.getElementById('loginTab');
        const registerTabElement = document.getElementById('registerTab');
        
        if (loginTabElement && registerTabElement) {
            // Crear instancias de Tab
            new bootstrap.Tab(loginTabElement);
            new bootstrap.Tab(registerTabElement);
            
            // Mostrar el tab de login por defecto
            const loginTab = bootstrap.Tab.getInstance(loginTabElement);
            if (loginTab) {
                loginTab.show();
            }
            
            tabsInitialized = true;
        }
    }, 50);

    // Verificar si hay usuario logueado
    const currentUser = getCurrentUser();
    if (currentUser) {
        showDashboard(currentUser);
    }
});

// ========== AUTENTICACIÓN ==========

/**
 * Resetea y limpia todos los formularios de autenticación
 * Se ejecuta cuando cambias entre tabs de login/registro
 */
function resetForms() {
    // Limpiar formulario de login
    document.getElementById('loginForm').reset();
    document.getElementById('loginError').classList.add('d-none');
    
    // Limpiar formulario de registro
    document.getElementById('registerForm').reset();
    document.getElementById('registerError').classList.add('d-none');
    document.getElementById('registerSuccess').classList.add('d-none');
    
    // Limpiar inputs manualmente
    document.getElementById('registerName').value = '';
    document.getElementById('registerEmail').value = '';
    document.getElementById('registerPassword').value = '';
    document.getElementById('registerRole').value = '';
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
}

/**
 * Maneja el envío del formulario de login
 * Verifica las credenciales del usuario
 */
function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');

    // Obtener usuarios del almacenamiento
    const users = getFromStorage('users', []);

    // Buscar usuario con el correo proporcionado
    const user = users.find(u => u.email === email);

    if (!user) {
        errorDiv.textContent = '❌ Usuario no encontrado';
        errorDiv.classList.remove('d-none');
        return;
    }

    // Verificar contraseña
    if (!verifyPassword(password, user.password)) {
        errorDiv.textContent = '❌ Contraseña incorrecta';
        errorDiv.classList.remove('d-none');
        return;
    }

    // Limpiar mensaje de error
    errorDiv.classList.add('d-none');

    // Guardar usuario actual y mostrar dashboard
    setCurrentUser(user);
    showDashboard(user);
    
    // Limpiar formulario
    document.getElementById('loginForm').reset();
}

/**
 * Maneja el envío del formulario de registro
 * Crea un nuevo usuario
 */
function handleRegister(e) {
    e.preventDefault();

    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const role = document.getElementById('registerRole').value;

    const errorDiv = document.getElementById('registerError');
    const successDiv = document.getElementById('registerSuccess');

    // Validar correo
    if (!isValidEmail(email)) {
        errorDiv.textContent = '❌ Correo electrónico no válido';
        errorDiv.classList.remove('d-none');
        successDiv.classList.add('d-none');
        return;
    }

    // Validar contraseña (mínimo 6 caracteres)
    if (password.length < 6) {
        errorDiv.textContent = '❌ La contraseña debe tener mínimo 6 caracteres';
        errorDiv.classList.remove('d-none');
        successDiv.classList.add('d-none');
        return;
    }

    // Obtener usuarios del almacenamiento
    const users = getFromStorage('users', []);

    // Verificar si el correo ya existe
    if (users.some(u => u.email === email)) {
        errorDiv.textContent = '❌ Este correo ya está registrado';
        errorDiv.classList.remove('d-none');
        successDiv.classList.add('d-none');
        return;
    }

    // Crear nuevo usuario
    const newUser = {
        id: generateId(),
        name: name,
        email: email,
        password: hashPassword(password), // Encriptar contraseña
        role: role,
        createdAt: getCurrentDate()
    };

    // Guardar usuario en el almacenamiento
    users.push(newUser);
    saveToStorage('users', users);

    // Mostrar éxito
    successDiv.textContent = '✅ Registro exitoso. Ahora puedes iniciar sesión.';
    successDiv.classList.remove('d-none');
    errorDiv.classList.add('d-none');

    // Limpiar formulario completamente
    document.getElementById('registerForm').reset();
    
    // Limpiar inputs manualmente para asegurar que se vacíen
    document.getElementById('registerName').value = '';
    document.getElementById('registerEmail').value = '';
    document.getElementById('registerPassword').value = '';
    document.getElementById('registerRole').value = '';

    // Cambiar a pestaña de login después de 2 segundos
    setTimeout(() => {
        // Limpiar formulario de login
        document.getElementById('loginForm').reset();
        document.getElementById('loginEmail').value = '';
        document.getElementById('loginPassword').value = '';
        document.getElementById('loginError').classList.add('d-none');
        
        // Mostrar tab de login
        const loginTab = bootstrap.Tab.getInstance(document.getElementById('loginTab'));
        if (loginTab) {
            loginTab.show();
        } else {
            // Si no existe instancia, crear una nueva
            new bootstrap.Tab(document.getElementById('loginTab')).show();
        }
    }, 2000);
}

/**
 * Maneja el cierre de sesión
 * Limpia el usuario actual y muestra la página de login
 */
function handleLogout() {
    if (confirm('¿Deseas cerrar sesión?')) {
        setCurrentUser(null);
        document.getElementById('dashboard').classList.add('d-none');
        document.getElementById('loginPage').classList.remove('d-none');
        
        // Resetear todos los formularios
        resetForms();
        
        // Asegurar que el tab de login es visible
        const loginTab = bootstrap.Tab.getOrCreateInstance(document.getElementById('loginTab'));
        loginTab.show();
        
        showSuccess('Sesión cerrada correctamente');
    }
}

/**
 * Muestra el dashboard según el rol del usuario
 * @param {object} user - Usuario actual
 */
function showDashboard(user) {
    // Ocultar login y mostrar dashboard
    document.getElementById('loginPage').classList.add('d-none');
    document.getElementById('dashboard').classList.remove('d-none');

    // Mostrar nombre y rol del usuario
    document.getElementById('userNameDisplay').textContent = user.name;
    document.getElementById('userRoleDisplay').textContent = user.role === 'admin' ? 'Administrador' : 'Empleado';

    // Mostrar menú según rol
    if (user.role === 'admin') {
        document.getElementById('adminMenu').classList.remove('d-none');
        document.getElementById('employeeMenu').classList.add('d-none');
        showSection('products'); // Mostrar sección de productos por defecto
    } else {
        document.getElementById('adminMenu').classList.add('d-none');
        document.getElementById('employeeMenu').classList.remove('d-none');
        showSection('inventory'); // Mostrar sección de inventario por defecto
    }

    // Cargar datos en los formularios
    loadCategoriesInSelects();
    loadProductsInSelects();
    loadProductsTable();
    loadCategoriesDisplay();
    loadInventoryTable();
    loadMovementsTable();
    loadEmployeesTable();
}

// ========== NAVEGACIÓN ==========

/**
 * Muestra una sección específica del dashboard
 * @param {string} sectionId - ID de la sección a mostrar
 */
function showSection(sectionId) {
    // Ocultar todas las secciones
    const sections = document.querySelectorAll('.section-content');
    sections.forEach(section => section.classList.add('d-none'));

    // Mostrar la sección especificada
    const section = document.getElementById(sectionId + 'Section');
    if (section) {
        section.classList.remove('d-none');
    }

    // Actualizar menú activo
    const navButtons = document.querySelectorAll('.nav-link');
    navButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // Cargar datos específicos según la sección
    if (sectionId === 'statistics') {
        loadStatistics();
    } else if (sectionId === 'categories') {
        loadCategoriesDisplay();
    } else if (sectionId === 'movements') {
        loadMovementsTable();
    } else if (sectionId === 'inventory') {
        loadInventoryTable();
    } else if (sectionId === 'myMovements') {
        loadMyMovementsTable();
    } else if (sectionId === 'employees') {
        loadEmployeesTable();
    }
}

// ========== GESTIÓN DE PRODUCTOS (CRUD) ==========

/**
 * Abre el modal para crear un nuevo producto
 */
function openProductModal() {
    currentEditingProductId = null;
    document.getElementById('productId').value = '';
    document.getElementById('productForm').reset();
    document.getElementById('productModalTitle').textContent = 'Nuevo Producto';
    
    // Cargar categorías en el select antes de mostrar el modal
    loadCategoriesInSelects();
    
    productModal.show();
}

/**
 * Abre el modal para editar un producto
 * @param {string} productId - ID del producto a editar
 */
function editProduct(productId) {
    const products = getFromStorage('products', []);
    const product = products.find(p => p.id === productId);

    if (product) {
        // Cargar categorías en el select antes de mostrar el modal
        loadCategoriesInSelects();
        
        currentEditingProductId = productId;
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productCategory').value = product.categoryId;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productQuantity').value = product.quantity;
        document.getElementById('productMinStock').value = product.minStock;
        document.getElementById('productModalTitle').textContent = 'Editar Producto';
        productModal.show();
    }
}

/**
 * Maneja el envío del formulario de producto
 * Crea o actualiza un producto
 */
function handleProductSubmit(e) {
    e.preventDefault();

    const productId = document.getElementById('productId').value;
    const name = document.getElementById('productName').value;
    const categoryId = document.getElementById('productCategory').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const quantity = parseInt(document.getElementById('productQuantity').value);
    const minStock = parseInt(document.getElementById('productMinStock').value);

    const products = getFromStorage('products', []);

    if (productId) {
        // Editar producto existente
        const product = products.find(p => p.id === productId);
        if (product) {
            product.name = name;
            product.categoryId = categoryId;
            product.price = price;
            product.minStock = minStock;
            // No cambiar quantity al editar, solo se puede cambiar con movimientos
        }
        showSuccess('✅ Producto actualizado correctamente');
    } else {
        // Crear nuevo producto
        const newProduct = {
            id: getNextProductId().toString(), // ID secuencial para productos
            name: name,
            categoryId: categoryId,
            price: price,
            quantity: quantity, // Stock actual
            minStock: minStock,
            createdAt: getCurrentDate()
        };
        products.push(newProduct);
        showSuccess('✅ Producto creado correctamente');
    }

    saveToStorage('products', products);
    productModal.hide();
    document.getElementById('productForm').reset();
    loadProductsTable();
    loadProductsInSelects();
}

/**
 * Elimina un producto (solo administrador)
 * @param {string} productId - ID del producto a eliminar
 */
function deleteProduct(productId) {
    if (confirm('¿Estás seguro de que deseas eliminar este producto? Esta acción no se puede deshacer.')) {
        let products = getFromStorage('products', []);
        products = products.filter(p => p.id !== productId);
        saveToStorage('products', products);
        showSuccess('✅ Producto eliminado correctamente');
        loadProductsTable();
        loadProductsInSelects();
    }
}

/**
 * Carga la tabla de productos
 */
function loadProductsTable() {
    const products = getFromStorage('products', []);
    const categories = getFromStorage('categories', []);
    const tableBody = document.getElementById('productsTableBody');

    if (!tableBody) return;

    tableBody.innerHTML = '';

    products.forEach(product => {
        const category = categories.find(c => c.id === product.categoryId);
        const categoryName = category ? category.name : 'Sin categoría';
        
        // Determinar estado del stock
        let statusBadge = '<span class="badge bg-success">Normal</span>';
        if (product.quantity === 0) {
            statusBadge = '<span class="badge bg-danger">Sin Stock</span>';
        } else if (product.quantity <= product.minStock) {
            statusBadge = '<span class="badge bg-warning">Bajo Stock</span>';
        }

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>#${product.id}</td>
            <td>${product.name}</td>
            <td>${categoryName}</td>
            <td>${product.quantity}</td>
            <td>${product.minStock}</td>
            <td>${formatPrice(product.price)}</td>
            <td>${statusBadge}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editProduct('${product.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteProduct('${product.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

/**
 * Carga los productos en los selectores del formulario
 */
function loadProductsInSelects() {
    const products = getFromStorage('products', []);
    
    // Cargar en select de entrada
    const entrySelect = document.getElementById('entryProduct');
    if (entrySelect) {
        entrySelect.innerHTML = '<option value="">Selecciona un producto</option>';
        products.forEach(product => {
            const option = document.createElement('option');
            option.value = product.id;
            option.textContent = product.name;
            entrySelect.appendChild(option);
        });
    }

    // Cargar en select de salida
    const exitSelect = document.getElementById('exitProduct');
    if (exitSelect) {
        exitSelect.innerHTML = '<option value="">Selecciona un producto</option>';
        products.forEach(product => {
            const option = document.createElement('option');
            option.value = product.id;
            option.textContent = product.name;
            exitSelect.appendChild(option);
        });
    }
}

// ========== GESTIÓN DE CATEGORÍAS ==========

/**
 * Abre el modal para crear una nueva categoría
 */
function openCategoryModal() {
    document.getElementById('categoryId').value = '';
    document.getElementById('categoryForm').reset();
    categoryModal.show();
}

/**
 * Maneja el envío del formulario de categoría
 */
function handleCategorySubmit(e) {
    e.preventDefault();

    const categoryId = document.getElementById('categoryId').value;
    const name = document.getElementById('categoryName').value;
    const description = document.getElementById('categoryDescription').value;

    const categories = getFromStorage('categories', []);

    if (categoryId) {
        // Editar categoría
        const category = categories.find(c => c.id === categoryId);
        if (category) {
            category.name = name;
            category.description = description;
        }
        showSuccess('✅ Categoría actualizada');
    } else {
        // Crear nueva categoría
        const newCategory = {
            id: generateId(),
            name: name,
            description: description
        };
        categories.push(newCategory);
        showSuccess('✅ Categoría creada');
    }

    saveToStorage('categories', categories);
    categoryModal.hide();
    document.getElementById('categoryForm').reset();
    loadCategoriesDisplay();
    loadCategoriesInSelects();
    loadProductsInSelects();
}

/**
 * Elimina una categoría
 * @param {string} categoryId - ID de la categoría a eliminar
 */
function deleteCategory(categoryId) {
    if (confirm('¿Deseas eliminar esta categoría?')) {
        let categories = getFromStorage('categories', []);
        categories = categories.filter(c => c.id !== categoryId);
        saveToStorage('categories', categories);
        showSuccess('✅ Categoría eliminada');
        loadCategoriesDisplay();
        loadCategoriesInSelects();
    }
}

/**
 * Carga las categorías en el display de categorías
 */
function loadCategoriesDisplay() {
    const categories = getFromStorage('categories', []);
    const container = document.getElementById('categoriesContainer');

    if (!container) return;

    container.innerHTML = '';

    categories.forEach(category => {
        const card = document.createElement('div');
        card.className = 'col-md-4 mb-3';
        card.innerHTML = `
            <div class="card">
                <div class="card-body">
                    <h5 class="card-title">${category.name}</h5>
                    <p class="card-text text-muted">${category.description || 'Sin descripción'}</p>
                    <div class="btn-group" role="group">
                        <button class="btn btn-sm btn-primary" onclick="editCategory('${category.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteCategory('${category.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

/**
 * Edita una categoría
 * @param {string} categoryId - ID de la categoría a editar
 */
function editCategory(categoryId) {
    const categories = getFromStorage('categories', []);
    const category = categories.find(c => c.id === categoryId);

    if (category) {
        document.getElementById('categoryId').value = category.id;
        document.getElementById('categoryName').value = category.name;
        document.getElementById('categoryDescription').value = category.description || '';
        categoryModal.show();
    }
}

/**
 * Carga las categorías en los selectores
 */
function loadCategoriesInSelects() {
    const categories = getFromStorage('categories', []);
    
    const categorySelect = document.getElementById('productCategory');
    if (categorySelect) {
        categorySelect.innerHTML = '<option value="">Selecciona una categoría</option>';
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            categorySelect.appendChild(option);
        });
    }
}

// ========== MOVIMIENTOS DE INVENTARIO ==========

/**
 * Maneja el registro de entrada (compra)
 */
function handleEntrySubmit(e) {
    e.preventDefault();

    const productId = document.getElementById('entryProduct').value;
    const quantity = parseInt(document.getElementById('entryQuantity').value);
    const reason = document.getElementById('entryReason').value;

    const products = getFromStorage('products', []);
    const product = products.find(p => p.id === productId);

    if (!product) {
        showError('❌ Producto no encontrado');
        return;
    }

    // Guardar stock anterior para el historial
    const stockBefore = product.quantity;

    // Aumentar el stock (entrada)
    product.quantity += quantity;

    // Guardar cambios
    saveToStorage('products', products);

    // Registrar el movimiento en el historial
    recordMovement({
        type: 'entrada',
        productId: productId,
        productName: product.name,
        quantity: quantity,
        reason: reason,
        stockBefore: stockBefore,
        stockAfter: product.quantity
    });

    showSuccess(`✅ Entrada registrada: ${quantity} unidades de ${product.name}`);
    document.getElementById('entryForm').reset();
    loadProductsTable();
    loadInventoryTable();
}

/**
 * Maneja el registro de salida (venta o pérdida)
 */
function handleExitSubmit(e) {
    e.preventDefault();

    const productId = document.getElementById('exitProduct').value;
    const quantity = parseInt(document.getElementById('exitQuantity').value);
    const reason = document.getElementById('exitReason').value;

    const products = getFromStorage('products', []);
    const product = products.find(p => p.id === productId);

    if (!product) {
        showError('❌ Producto no encontrado');
        return;
    }

    // Validar que hay suficiente stock
    if (product.quantity < quantity) {
        showError(`❌ Stock insuficiente. Stock disponible: ${product.quantity}`);
        return;
    }

    // Guardar stock anterior para el historial
    const stockBefore = product.quantity;

    // Disminuir el stock (salida)
    product.quantity -= quantity;

    // Guardar cambios
    saveToStorage('products', products);

    // Registrar el movimiento en el historial
    recordMovement({
        type: 'salida',
        productId: productId,
        productName: product.name,
        quantity: quantity,
        reason: reason,
        stockBefore: stockBefore,
        stockAfter: product.quantity
    });

    showSuccess(`✅ Salida registrada: ${quantity} unidades de ${product.name}`);
    document.getElementById('exitForm').reset();
    loadProductsTable();
    loadInventoryTable();
}

/**
 * Carga el historial de movimientos (todos)
 */
function loadMovementsTable() {
    const movements = getFromStorage('movements', []);
    const tableBody = document.getElementById('movementsTableBody');

    if (!tableBody) return;

    tableBody.innerHTML = '';

    // Mostrar movimientos en orden inverso (más recientes primero)
    movements.reverse().forEach(movement => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(movement.date)}</td>
            <td>${movement.userName}</td>
            <td>
                <span class="badge ${movement.type === 'entrada' ? 'bg-success' : 'bg-danger'}">
                    ${movement.type === 'entrada' ? '↓ Entrada' : '↑ Salida'}
                </span>
            </td>
            <td>${movement.productName}</td>
            <td>${movement.quantity}</td>
            <td>${movement.stockBefore}</td>
            <td>${movement.stockAfter}</td>
            <td>${movement.reason}</td>
        `;
        tableBody.appendChild(row);
    });
}

/**
 * Carga el historial personal de movimientos del empleado
 */
function loadMyMovementsTable() {
    const currentUser = getCurrentUser();
    const movements = getUserMovements(currentUser.id);
    const tableBody = document.getElementById('myMovementsTableBody');

    if (!tableBody) return;

    tableBody.innerHTML = '';

    if (movements.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No hay movimientos registrados</td></tr>';
        return;
    }

    // Mostrar movimientos en orden inverso
    movements.reverse().forEach(movement => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(movement.date)}</td>
            <td>
                <span class="badge ${movement.type === 'entrada' ? 'bg-success' : 'bg-danger'}">
                    ${movement.type === 'entrada' ? '↓ Entrada' : '↑ Salida'}
                </span>
            </td>
            <td>${movement.productName}</td>
            <td>${movement.quantity}</td>
            <td>${movement.reason}</td>
        `;
        tableBody.appendChild(row);
    });
}

// ========== INVENTARIO ==========

/**
 * Carga la tabla de inventario (para empleados)
 */
function loadInventoryTable() {
    const products = getFromStorage('products', []);
    const categories = getFromStorage('categories', []);
    const tableBody = document.getElementById('inventoryTableBody');

    if (!tableBody) return;

    tableBody.innerHTML = '';

    products.forEach(product => {
        const category = categories.find(c => c.id === product.categoryId);
        const categoryName = category ? category.name : 'Sin categoría';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${product.name}</strong></td>
            <td>${categoryName}</td>
            <td>${product.quantity} unidades</td>
            <td>${formatPrice(product.price)}</td>
        `;
        tableBody.appendChild(row);
    });
}

/**
 * Filtra el inventario por búsqueda
 */
function filterInventory() {
    const searchTerm = document.getElementById('searchInventory').value.toLowerCase();
    const products = getFromStorage('products', []);
    const categories = getFromStorage('categories', []);
    const tableBody = document.getElementById('inventoryTableBody');

    tableBody.innerHTML = '';

    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) ||
        p.id.toLowerCase().includes(searchTerm)
    );

    filtered.forEach(product => {
        const category = categories.find(c => c.id === product.categoryId);
        const categoryName = category ? category.name : 'Sin categoría';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${product.name}</strong></td>
            <td>${categoryName}</td>
            <td>${product.quantity} unidades</td>
            <td>${formatPrice(product.price)}</td>
        `;
        tableBody.appendChild(row);
    });
}

// ========== ESTADÍSTICAS (ADMIN) ==========

/**
 * Carga y muestra las estadísticas del inventario
 */
function loadStatistics() {
    const products = getFromStorage('products', []);
    const movements = getFromStorage('movements', []);
    const categories = getFromStorage('categories', []);

    // Calcular estadísticas
    const totalProducts = products.length;
    const totalMovements = movements.length;
    const productsNoStock = products.filter(p => p.quantity === 0).length;
    const productsLowStock = products.filter(p => p.quantity > 0 && p.quantity <= p.minStock).length;

    // Mostrar números en el dashboard
    document.getElementById('totalProducts').textContent = totalProducts;
    document.getElementById('totalMovements').textContent = totalMovements;
    document.getElementById('productsNoStock').textContent = productsNoStock;
    document.getElementById('productsLowStock').textContent = productsLowStock;

    // Mostrar productos sin stock
    const noStockBody = document.getElementById('noStockBody');
    const noStockProducts = products.filter(p => p.quantity === 0);
    
    noStockBody.innerHTML = '';
    if (noStockProducts.length === 0) {
        noStockBody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">Todos los productos tienen stock</td></tr>';
    } else {
        noStockProducts.forEach(product => {
            const category = categories.find(c => c.id === product.categoryId);
            const categoryName = category ? category.name : 'Sin categoría';
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${product.name}</td>
                <td>${categoryName}</td>
                <td><span class="badge bg-danger">${product.quantity}</span></td>
            `;
            noStockBody.appendChild(row);
        });
    }

    // Mostrar productos con bajo stock
    const lowStockBody = document.getElementById('lowStockBody');
    const lowStockProducts = products.filter(p => p.quantity > 0 && p.quantity <= p.minStock);
    
    lowStockBody.innerHTML = '';
    if (lowStockProducts.length === 0) {
        lowStockBody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">No hay productos con bajo stock</td></tr>';
    } else {
        lowStockProducts.forEach(product => {
            const category = categories.find(c => c.id === product.categoryId);
            const categoryName = category ? category.name : 'Sin categoría';
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${product.name}</td>
                <td>${categoryName}</td>
                <td><span class="badge bg-warning">${product.quantity}</span></td>
                <td>${product.minStock}</td>
            `;
            lowStockBody.appendChild(row);
        });
    }
}

// ========== GESTIÓN DE EMPLEADOS (ADMIN) ==========

/**
 * Abre el modal para crear un nuevo empleado
 */
function openEmployeeModal() {
    currentEditingEmployeeId = null;
    document.getElementById('employeeId').value = '';
    document.getElementById('employeeForm').reset();
    document.getElementById('employeeModalTitle').textContent = 'Nuevo Empleado';
    document.getElementById('employeePassword').required = true;
    employeeModal.show();
}

/**
 * Abre el modal para editar un empleado
 * @param {string} employeeId - ID del empleado a editar
 */
function editEmployee(employeeId) {
    const users = getFromStorage('users', []);
    const employee = users.find(u => u.id === employeeId);

    if (employee && employee.role === 'employee') {
        currentEditingEmployeeId = employeeId;
        document.getElementById('employeeId').value = employee.id;
        document.getElementById('employeeName').value = employee.name;
        document.getElementById('employeeEmail').value = employee.email;
        document.getElementById('employeePassword').value = '';
        document.getElementById('employeePassword').required = false;
        document.getElementById('employeeModalTitle').textContent = 'Editar Empleado';
        employeeModal.show();
    }
}

/**
 * Maneja el envío del formulario de empleado
 * Crea o actualiza un empleado
 */
function handleEmployeeSubmit(e) {
    e.preventDefault();

    const employeeId = document.getElementById('employeeId').value;
    const name = document.getElementById('employeeName').value;
    const email = document.getElementById('employeeEmail').value;
    const password = document.getElementById('employeePassword').value;

    const users = getFromStorage('users', []);

    // Validar correo
    if (!isValidEmail(email)) {
        showError('❌ Correo electrónico no válido');
        return;
    }

    if (employeeId) {
        // Editar empleado existente
        const employee = users.find(u => u.id === employeeId);
        if (employee) {
            // Verificar si el email ya existe en otro usuario
            const emailExists = users.some(u => u.email === email && u.id !== employeeId);
            if (emailExists) {
                showError('❌ Este correo ya está registrado por otro usuario');
                return;
            }

            employee.name = name;
            employee.email = email;
            
            // Solo actualizar contraseña si se proporciona una nueva
            if (password && password.length >= 6) {
                employee.password = hashPassword(password);
            } else if (password && password.length < 6) {
                showError('❌ La contraseña debe tener mínimo 6 caracteres');
                return;
            }
        }
        showSuccess('✅ Empleado actualizado correctamente');
    } else {
        // Crear nuevo empleado
        // Validar contraseña
        if (!password || password.length < 6) {
            showError('❌ La contraseña debe tener mínimo 6 caracteres');
            return;
        }

        // Verificar si el email ya existe
        if (users.some(u => u.email === email)) {
            showError('❌ Este correo ya está registrado');
            return;
        }

        const newEmployee = {
            id: generateId(),
            name: name,
            email: email,
            password: hashPassword(password),
            role: 'employee', // Siempre crear como empleado
            createdAt: getCurrentDate()
        };
        users.push(newEmployee);
        showSuccess('✅ Empleado creado correctamente');
    }

    saveToStorage('users', users);
    employeeModal.hide();
    document.getElementById('employeeForm').reset();
    loadEmployeesTable();
}

/**
 * Elimina un empleado
 * @param {string} employeeId - ID del empleado a eliminar
 */
function deleteEmployee(employeeId) {
    if (confirm('¿Estás seguro de que deseas eliminar este empleado? Esta acción no se puede deshacer.')) {
        let users = getFromStorage('users', []);
        users = users.filter(u => u.id !== employeeId);
        saveToStorage('users', users);
        showSuccess('✅ Empleado eliminado correctamente');
        loadEmployeesTable();
    }
}

/**
 * Carga la tabla de empleados
 */
function loadEmployeesTable() {
    const users = getFromStorage('users', []);
    const tableBody = document.getElementById('employeesTableBody');

    if (!tableBody) return;

    tableBody.innerHTML = '';

    // Filtrar solo empleados (role === 'employee')
    const employees = users.filter(u => u.role === 'employee');

    if (employees.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No hay empleados registrados</td></tr>';
        return;
    }

    employees.forEach(employee => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${employee.name}</strong></td>
            <td>${employee.email}</td>
            <td><span class="badge bg-info">Empleado</span></td>
            <td>${formatDate(employee.createdAt)}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editEmployee('${employee.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteEmployee('${employee.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}
