// ===============================================
// UTILS.JS - Funciones auxiliares de la aplicación
// ===============================================
// Este archivo contiene funciones para:
// - Gestionar localStorage (guardar y obtener datos)
// - Generar IDs únicos
// - Validar datos
// - Funciones auxiliares de UI

/**
 * Obtiene datos del localStorage
 * @param {string} key - Clave del almacenamiento
 * @param {any} defaultValue - Valor por defecto si no existe
 * @returns {any} El valor almacenado
 */
function getFromStorage(key, defaultValue = null) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
        console.error(`Error al obtener ${key} de localStorage:`, error);
        return defaultValue;
    }
}

/**
 * Guarda datos en localStorage
 * @param {string} key - Clave del almacenamiento
 * @param {any} value - Valor a guardar
 */
function saveToStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error(`Error al guardar ${key} en localStorage:`, error);
    }
}

/**
 * Genera un ID único basado en timestamp (para usuarios, categorías, etc)
 * @returns {string} ID único
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Obtiene el siguiente ID secuencial para productos
 * @returns {number} ID secuencial para producto
 */
function getNextProductId() {
    const products = getFromStorage('products', []);
    if (products.length === 0) {
        return 1;
    }
    // Encontrar el ID numérico más alto y sumarle 1
    const maxId = Math.max(...products.map(p => parseInt(p.id) || 0));
    return maxId + 1;
}

/**
 * Obtiene la fecha actual en formato ISO (para almacenar)
 * @returns {string} Fecha en ISO string
 */
function getCurrentDate() {
    const now = new Date();
    return now.toISOString();
}

/**
 * Formatea una fecha a un formato legible (DD/MM/YYYY HH:MM:SS)
 * @param {string} dateString - Fecha en format ISO string
 * @returns {string} Fecha formateada como DD/MM/YYYY HH:MM:SS
 */
function formatDate(dateString) {
    try {
        const date = new Date(dateString);
        // Verificar si la fecha es válida
        if (isNaN(date.getTime())) {
            return 'Fecha inválida';
        }
        
        // Obtener componentes de la fecha
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        
        // Retornar en formato DD/MM/YYYY HH:MM:SS
        return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
    } catch (error) {
        console.error('Error al formatear fecha:', error);
        return 'Fecha inválida';
    }
}

/**
 * Valida un correo electrónico
 * @param {string} email - Correo a validar
 * @returns {boolean} Es válido
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Encripta una contraseña de forma simple (NO es seguro para producción)
 * Nota: En una aplicación real, usar bcrypt o similar en el servidor
 * @param {string} password - Contraseña a encriptar
 * @returns {string} Contraseña encriptada
 */
function hashPassword(password) {
    // Simple hash usando Base64 (solo para demostración educativa)
    return btoa(password);
}

/**
 * Verifica una contraseña
 * @param {string} password - Contraseña a verificar
 * @param {string} hash - Hash almacenado
 * @returns {boolean} Contraseña es correcta
 */
function verifyPassword(password, hash) {
    return btoa(password) === hash;
}

/**
 * Muestra una alerta de éxito
 * @param {string} message - Mensaje a mostrar
 */
function showSuccess(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-success alert-dismissible fade show';
    alertDiv.innerHTML = `
        <i class="fas fa-check-circle"></i> ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.body.insertBefore(alertDiv, document.body.firstChild);
    setTimeout(() => alertDiv.remove(), 3000);
}

/**
 * Muestra una alerta de error
 * @param {string} message - Mensaje a mostrar
 */
function showError(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-danger alert-dismissible fade show';
    alertDiv.innerHTML = `
        <i class="fas fa-exclamation-circle"></i> ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.body.insertBefore(alertDiv, document.body.firstChild);
    setTimeout(() => alertDiv.remove(), 4000);
}

/**
 * Valida que exista localStorage disponible
 * @returns {boolean} localStorage disponible
 */
function isLocalStorageAvailable() {
    try {
        const test = '__test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * Inicializa el almacenamiento con datos por defecto
 * También migra productos con IDs antiguos a IDs secuenciales
 */
function initializeStorage() {
    // Si no existen usuarios, crear array vacío
    if (!getFromStorage('users')) {
        saveToStorage('users', []);
    }
    
    // Si no existen productos, crear array vacío
    if (!getFromStorage('products')) {
        saveToStorage('products', []);
    } else {
        // Migrar IDs antiguos (largo/random) a IDs numéricos secuenciales
        let products = getFromStorage('products', []);
        let needsMigration = false;
        
        // Verificar si hay IDs que no son números enteros simples
        for (let i = 0; i < products.length; i++) {
            const id = products[i].id;
            // Si el ID no es un número simple (contiene letras o es muy largo), necesita migración
            if (!id || isNaN(parseInt(id)) || id.length > 3 || id.toString().includes('.')) {
                needsMigration = true;
                break;
            }
        }
        
        // Si necesita migración, reasignar IDs secuenciales
        if (needsMigration) {
            products.forEach((product, index) => {
                product.id = (index + 1).toString();
            });
            saveToStorage('products', products);
        }
    }
    
    // Si no existen categorías, crear categorías por defecto
    if (!getFromStorage('categories')) {
        const defaultCategories = [
            { id: generateId(), name: 'Electrónica', description: 'Productos electrónicos' },
            { id: generateId(), name: 'Ropa', description: 'Prendas de vestir' },
            { id: generateId(), name: 'Alimentos', description: 'Productos alimenticios' }
        ];
        saveToStorage('categories', defaultCategories);
    }
    
    // Si no existen movimientos, crear array vacío
    if (!getFromStorage('movements')) {
        saveToStorage('movements', []);
    }
}

/**
 * Obtiene el usuario actualmente logueado
 * @returns {object|null} Usuario actual
 */
function getCurrentUser() {
    return getFromStorage('currentUser', null);
}

/**
 * Establece el usuario actualmente logueado
 * @param {object} user - Usuario a establecer
 */
function setCurrentUser(user) {
    if (user) {
        saveToStorage('currentUser', user);
    } else {
        localStorage.removeItem('currentUser');
    }
}

/**
 * Obtiene el rol del usuario actual
 * @returns {string|null} Rol del usuario
 */
function getCurrentUserRole() {
    const user = getCurrentUser();
    return user ? user.role : null;
}

/**
 * Registra un movimiento en el historial
 * @param {object} movement - Objeto del movimiento con: type, productId, quantity, reason, stockBefore, stockAfter
 */
function recordMovement(movement) {
    const movements = getFromStorage('movements', []);
    const currentUser = getCurrentUser();
    
    const newMovement = {
        id: generateId(),
        date: getCurrentDate(),
        userId: currentUser.id,
        userName: currentUser.name,
        ...movement
    };
    
    movements.push(newMovement);
    saveToStorage('movements', movements);
}

/**
 * Obtiene todos los movimientos de un usuario
 * @param {string} userId - ID del usuario
 * @returns {array} Array de movimientos del usuario
 */
function getUserMovements(userId) {
    const movements = getFromStorage('movements', []);
    return movements.filter(m => m.userId === userId);
}

/**
 * Formatea precio como moneda
 * @param {number} price - Precio a formatear
 * @returns {string} Precio formateado
 */
function formatPrice(price) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP'
    }).format(price);
}
