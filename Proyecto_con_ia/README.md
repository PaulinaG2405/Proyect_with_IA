# 📦 Sistema de Gestión de Inventario

## 🎯 ¿Qué es esta aplicación?

Es una **aplicación web moderna** que simula el **sistema de inventario** de una empresa. Permite controlar productos, movimientos de entrada/salida de inventario, categorías, y generar reportes. Todo funciona completamente en tu navegador sin necesidad de conexión a internet.

---

## 🚀 ¿Cómo comenzar?

### 1. **Abre el archivo `index.html` en tu navegador**
   - Simplemente haz doble clic en el archivo `index.html`
   - O arrastra el archivo al navegador

### 2. **Crea una cuenta (Registro)**
   - Ve a la pestaña "Registrarse"
   - Completa los campos:
     - **Nombre Completo**: Tu nombre
     - **Correo Electrónico**: Tu email (debe tener el formato email@dominio.com)
     - **Contraseña**: Mínimo 6 caracteres
     - **Rol**: Selecciona si eres Administrador o Empleado
   - Haz clic en "Registrarse"

### 3. **Inicia sesión**
   - Vuelve a la pestaña "Ingresar"
   - Usa el correo y contraseña que registraste
   - ¡Listo! Ya estás dentro del sistema

---

## 👥 Dos Roles Diferentes

### 👨‍💼 **Rol: Administrador**
El administrador tiene **acceso completo** al sistema:

#### Productos (Crear, Editar, Eliminar)
- **Crear Producto**: Clic en "Nuevo Producto"
  - Nombre: Ej: "Laptop HP"
  - Categoría: Selecciona una categoría existente o crea una nueva
  - Precio: El precio unitario del producto
  - Stock Inicial: Cantidad de productos disponibles al inicio
  - Stock Mínimo: Cantidad mínima para alertas

- **Editar Producto**: Haz clic en el icono de lápiz
  - Modifica los datos que necesites
  - Guarda los cambios

- **Eliminar Producto**: Haz clic en el icono de basura
  - Confirma la eliminación
  - ⚠️ Esta acción no se puede deshacer

#### Categorías (Crear, Editar, Eliminar)
- **Crear Categoría**: 
  - Nombre: Ej: "Electrónica", "Ropa", "Alimentos"
  - Descripción: Información sobre la categoría

- **Editar o Eliminar**: Usa los botones en cada tarjeta

#### Movimientos (Ver Historial Completo)
- Ver **todos** los movimientos del inventario:
  - Quién hizo el movimiento
  - Tipo (Entrada o Salida)
  - Qué producto
  - Cuántas unidades
  - Stock antes y después
  - Motivo del movimiento

#### Estadísticas (Panel de Análisis)
- **Números Clave**:
  - Total de productos en el sistema
  - Total de movimientos registrados
  - Productos sin stock
  - Productos con bajo stock

- **Alertas Importantes**:
  - Lista de productos sin inventario (rojo)
  - Lista de productos con bajo stock (amarillo)

---

### 👨‍💻 **Rol: Empleado**
El empleado tiene **acceso limitado** y controlado:

#### Consultar Inventario
- Ver todos los productos disponibles
- Ver cantidad en stock
- Precios de los productos
- **Puede buscar productos** por nombre

#### Registrar Entrada (Compra)
- Selecciona un producto
- Escribe la cantidad recibida
- Escribe el motivo (Ej: "Compra a proveedor XYZ")
- El stock se **aumenta automáticamente**

#### Registrar Salida (Venta o Pérdida)
- Selecciona un producto
- Escribe la cantidad a salir
- Selecciona el motivo:
  - **Venta**: Se vendió el producto
  - **Pérdida**: El producto se dañó o se perdió
  - **Devolución**: Cliente devolvió el producto
  - **Otro**: Otro motivo
- El stock se **disminuye automáticamente**
- Si no hay stock suficiente, muestra un error

#### Mi Historial
- Ver **solo sus propios movimientos**
- No puede ver movimientos de otros usuarios
- Útil para auditoría personal

#### ⚠️ Restricciones del Empleado:
- ❌ NO puede crear, editar o eliminar productos
- ❌ NO puede ver la configuración de stock mínimo
- ❌ NO puede ver estadísticas completas
- ❌ NO puede crear categorías
- ✅ SÍ puede registrar movimientos
- ✅ SÍ puede consultar inventario

---

## 💾 ¿Dónde se guardan los datos?

Todos los datos se guardan en **localStorage** del navegador:
- **Usuarios**: Información de login/contraseñas
- **Productos**: Nombre, categoría, precio, stock
- **Movimientos**: Historial completo con fechas
- **Categorías**: Grupos de productos

⚠️ **Importante**: 
- Los datos se borran si:
  - Limpias el caché del navegador
  - Desinstales el navegador
- Para no perder datos, realiza copias de seguridad periódicamente

---

## 🔐 Seguridad (Educativa)

⚠️ **Esta es una aplicación educativa. En producción:**
- Las contraseñas se encriptarían con algoritmos seguros (bcrypt)
- Los datos estarían en una base de datos en servidor
- Habría más validaciones de seguridad
- Se usaría HTTPS

En esta versión educativa:
- Las contraseñas se encriptan con Base64 (simple)
- Suficiente para aprender los conceptos

---

## 📝 Estructura de la Aplicación

```
Proyecto_con_ia/
├── index.html          # Página principal (HTML de toda la app)
├── app.js              # Lógica completa (login, CRUD, movimientos)
├── utils.js            # Funciones auxiliares (localStorage, id, validaciones)
├── styles.css          # Estilos personalizados
└── README.md           # Este archivo
```

### Archivos Explicados:

**index.html**
- Define la estructura visual de la aplicación
- Contiene formularios, tablas, modals
- Usa Bootstrap para estilos responsivos

**app.js**
- Maneja toda la lógica de la aplicación:
  - Login y registro
  - CRUD de productos
  - CRUD de categorías
  - Registrar movimientos
  - Cargar datos en tablas

**utils.js**
- Funciones auxiliares reutilizables:
  - Guardar y obtener datos de localStorage
  - Encriptar contraseñas
  - Generar IDs únicos
  - Validar emails
  - Mostrar alertas

**styles.css**
- Estilos personalizados
- Animaciones
- Responsividad para móviles

---

## 🎓 Conceptos Clave Aprendidos

### 1. **HTML5**
- Estructura semántica
- Formularios
- Modals (ventanas emergentes)

### 2. **Bootstrap**
- Grid system (o layout responsivo)
- Componentes (botones, tablas, alertas)
- Estilos profesionales listos para usar

### 3. **JavaScript Vanilla (Sin frameworks)**
- Seleccionar elementos del DOM
- Event listeners (onclick, submit, etc)
- Manipulación del DOM
- Funciones y scope
- Arrays y objetos
- Control de flujo (if, for, etc)

### 4. **localStorage**
- Guardar datos en el navegador
- Obtener datos almacenados
- JSON.stringify y JSON.parse
- Persistencia de datos

### 5. **Arquitectura**
- Separación de responsabilidades
- Funciones reutilizables
- Buenas prácticas de código

---

## 🧪 Casos de Uso de Ejemplo

### Caso 1: Crear un nuevo producto como Admin

1. Regístrate como Administrador
2. Ve a "Productos"
3. Haz clic en "Nuevo Producto"
4. Completa:
   - Nombre: "Mouse Logitech"
   - Categoría: "Electrónica"
   - Precio: $50000
   - Stock Inicial: 100
   - Stock Mínimo: 10
5. Haz clic en "Guardar"
6. ✅ El producto aparece en la tabla

### Caso 2: Registrar una venta como Empleado

1. Regístrate como Empleado
2. Ve a "Registrar Salida"
3. Completa:
   - Producto: "Mouse Logitech"
   - Cantidad: 5
   - Motivo: "Venta"
4. Haz clic en "Registrar Salida"
5. ✅ El stock disminuye automáticamente
6. ✅ Aparecerá en tu historial

### Caso 3: Ver productos con bajo stock como Admin

1. Ve a "Estadísticas"
2. Mira la sección "Productos con Bajo Stock"
3. ✅ Ves todos los productos que están por debajo del stock mínimo

---

## 🐛 Tips de Debugging (Solución de Problemas)

### Los datos desaparecieron
- Probablemente limpiaste el caché del navegador
- Crea nuevamente los datos

### No puedo registrarme
- Verifica que el correo tenga formato válido
- La contraseña debe tener mínimo 6 caracteres
- El correo no debe estar ya registrado

### El stock no cambia
- Verifica que tengas una cantidad válida
- Si es salida, verifica que haya stock suficiente

### Ver datos guardados (Developer Tools)
1. Abre el navegador
2. Presiona `F12` (Developer Tools)
3. Ve a "Application" → "localStorage"
4. ✅ Puedes ver todos los datos guardados

---

## 📚 Buenas Prácticas Implementadas

1. ✅ **Código comentado**: Cada función tiene comentarios explicativos
2. ✅ **Funciones pequeñas**: Cada función hace una cosa bien
3. ✅ **Nombres descriptivos**: Las variables y funciones tienen nombres claros
4. ✅ **Separación de responsabilidades**: HTML, CSS, JS separados
5. ✅ **Error handling**: Validaciones antes de realizar acciones
6. ✅ **Interfaz responsiva**: Funciona en escritorio y móviles
7. ✅ **Seguridad básica**: Validación de emails y contraseñas
8. ✅ **Historial de cambios**: Registro completo de movimientos

---

## 🎨 Personalización

### Cambiar colores
En `styles.css`, busca:
```css
.btn-primary {
    background-color: #667eea;
}
```
Cambia el código de color (#667eea) por otro

### Cambiar nombre de la app
En `index.html`, busca:
```html
<title>Sistema de Gestión de Inventario</title>
```

### Agregar más categorías por defecto
En `utils.js`, busca la función `initializeStorage()` y agrega más objetos al array

---

## 🚀 Próximos Pasos (Para Aprender Más)

1. **Agregar exportar datos a CSV/Excel**
2. **Agregar filtros avanzados en movimientos**
3. **Gráficos de estadísticas**
4. **Notificaciones por bajo stock**
5. **Backup automático de datos**
6. **Modo oscuro**
7. **Soporte multiidioma**
8. **Integración con servidor backend**

---

## 📞 Soporte

Si tienes preguntas:
1. Revisa los comentarios en el código
2. Usa la consola del navegador (F12) para ver errores
3. Verifica la estructura de datos en localStorage

---

## 📄 Licencia

Esta es una aplicación educativa creada para aprender desarrollo frontend.

---

**¡Felicitaciones! Ya estás usando una aplicación completa de gestión de inventario. 🎉**

Continúa aprendiendo, experimenta con el código y crea cosas increíbles. 🚀
