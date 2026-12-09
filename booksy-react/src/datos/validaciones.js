// Formato de correo: usuario@dominio.ext
// - usuario: letras, números y . _ % + - (sin punto al inicio, al final ni dos seguidos)
// - dominio: etiquetas separadas por punto, sin guion al inicio/fin de cada una
// - extensión: solo letras, mínimo 2 (cl, com, net...)
// La misma expresión está en los DTO de ms-usuarios.
export const PATRON_CORREO = /^[A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

export function correoValido(correo) {
  const limpio = correo.trim();
  return limpio.length <= 100 && PATRON_CORREO.test(limpio);
}

export function telefonoValido(telefono) {
  const numero = telefono.replace(/[\s()-]/g, '');
  return /^(?:\+?56)?9\d{8}$/.test(numero);
}

export function validarCliente(datos) {
  if (!datos.nombre.trim()) return 'Debes ingresar tu nombre.';
  if (datos.nombre.trim().length > 100) return 'El nombre excede el máximo de 100 caracteres.';
  if (!correoValido(datos.correo) || datos.correo.trim().length > 100) return 'Ingresa un correo válido.';
  if (!telefonoValido(datos.telefono)) return 'Ingresa un celular chileno válido, por ejemplo +56 9 1234 5678.';
  return '';
}

export function validarContacto(datos) {
  const error = validarCliente(datos);
  if (error) return error;
  const dominio = datos.correo.trim().toLowerCase().split('@')[1];
  if (!['duocuc.cl', 'profesor.duoc.cl', 'gmail.com'].includes(dominio)) {
    return 'Usa un correo de duocuc.cl, profesor.duoc.cl o gmail.com.';
  }
  if (!datos.motivo.trim()) return 'Debes ingresar un motivo.';
  if (datos.motivo.trim().length > 500) return 'El motivo excede el máximo de 500 caracteres.';
  return '';
}

export function validarEnvio(datos) {
  const error = validarCliente(datos);
  if (error) return error;
  if (!['despacho', 'retiro'].includes(datos.entrega)) return 'Selecciona una opción de entrega.';
  if (datos.entrega === 'despacho' && (!datos.direccion.trim() || !datos.comuna.trim())) {
    return 'Debes ingresar la dirección y la comuna de entrega.';
  }
  return '';
}

// Reglas de contraseña segura. Las usan la validación al enviar y la lista
// que se pinta en rojo/verde mientras el usuario escribe.
// Deben coincidir con el @Pattern de los DTO de ms-usuarios.
export const REQUISITOS_PASSWORD = [
  { id: 'largo', texto: 'Al menos 8 caracteres', cumple: (password) => password.length >= 8 },
  { id: 'mayuscula', texto: 'Una letra mayúscula', cumple: (password) => /\p{Lu}/u.test(password) },
  { id: 'numero', texto: 'Un número', cumple: (password) => /\d/.test(password) },
  { id: 'especial', texto: 'Un carácter especial (ej. ! @ # $ % *)', cumple: (password) => /[^\p{L}\p{N}\s]/u.test(password) },
];

export function passwordSegura(password) {
  return REQUISITOS_PASSWORD.every((requisito) => requisito.cumple(password));
}

function validarPasswords(password, confirmarPassword) {
  const pendiente = REQUISITOS_PASSWORD.find((requisito) => !requisito.cumple(password));
  if (pendiente) return `La contraseña no cumple: ${pendiente.texto.toLowerCase()}.`;
  if (password !== confirmarPassword) return 'Las contraseñas no coinciden.';
  return '';
}

export function validarLogin(datos) {
  if (!correoValido(datos.correo)) return 'Ingresa un correo válido.';
  if (!datos.password) return 'Debes ingresar tu contraseña.';
  return '';
}

export function validarRegistro(datos) {
  if (!datos.nombre.trim()) return 'Debes ingresar tu nombre.';
  if (datos.nombre.trim().length > 100) return 'El nombre excede el máximo de 100 caracteres.';
  if (!correoValido(datos.correo)) return 'Ingresa un correo válido.';
  return validarPasswords(datos.password, datos.confirmarPassword);
}

export function validarRecuperar(datos) {
  if (!correoValido(datos.correo)) return 'Ingresa un correo válido.';
  return validarPasswords(datos.password, datos.confirmarPassword);
}

// Valores especiales de los desplegables de autor y categoría.
export const NUEVO = 'nuevo';

// Portada del libro: debe coincidir con lo que acepta vite-plugins/subirPortadas.js.
export const TIPOS_PORTADA = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const TAMANO_MAXIMO_PORTADA = 5 * 1024 * 1024;

// Valida el formulario "Registrar libro" según lo que exige la API de Booksy.
// datos = { libro: {...}, idAutor, autorNuevo: {...}, idCategoria, categoriaNueva: {...} }
export function validarLibroNuevo({ libro, idAutor, autorNuevo, idCategoria, categoriaNueva }) {
  if (!libro.titulo.trim()) return 'Debes ingresar el título del libro.';
  if (!libro.isbn.trim()) return 'Debes ingresar el ISBN.';
  // ISBN-13 (13 dígitos) o ISBN-10 (10 caracteres, el último puede ser X); los guiones son opcionales.
  const isbnSinGuiones = libro.isbn.trim().replace(/-/g, '');
  if (!/^(\d{13}|\d{9}[\dXx])$/.test(isbnSinGuiones)) return 'El ISBN debe tener 13 dígitos (o 10 si es antiguo), con o sin guiones. Ej.: 978-956-12-3456-7.';
  const precio = Number(libro.precio);
  if (libro.precio === '' || !Number.isFinite(precio) || precio <= 0) return 'El precio debe ser mayor que 0.';
  if (libro.stock === '' || !Number.isInteger(Number(libro.stock)) || Number(libro.stock) < 0) return 'El stock debe ser un número entero mayor o igual a 0.';
  if (!libro.portada) return 'Debes subir una foto de portada.';
  if (!TIPOS_PORTADA.includes(libro.portada.type)) return 'La portada debe ser una imagen JPG, PNG, WEBP o GIF.';
  if (libro.portada.size > TAMANO_MAXIMO_PORTADA) return 'La portada supera el máximo de 5 MB.';

  if (!idAutor) return 'Selecciona un autor.';
  if (idAutor === NUEVO) {
    if (!autorNuevo.nombre.trim()) return 'Debes ingresar el nombre del nuevo autor.';
    if (!autorNuevo.apellido.trim()) return 'Debes ingresar el apellido del nuevo autor.';
  }

  if (!idCategoria) return 'Selecciona una categoría.';
  if (idCategoria === NUEVO && !categoriaNueva.nombre.trim()) return 'Debes ingresar el nombre de la nueva categoría.';
  return '';
}
