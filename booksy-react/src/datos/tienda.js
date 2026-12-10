import { detalleCarrito } from './carrito';
import { validarContacto, validarEnvio } from './validaciones';

function leer(clave, inicial) {
  try {
    const texto = localStorage.getItem(clave);
    return texto ? JSON.parse(texto) : inicial;
  } catch {
    return inicial;
  }
}

function guardar(clave, datos) {
  localStorage.setItem(clave, JSON.stringify(datos));
}

export function obtenerPedidos() { return leer('booksy_simple_pedidos', []); }
export function obtenerMensajes() { return leer('booksy_simple_mensajes', []); }
export function obtenerCarrito() { return leer('booksy_carrito_sqlite_v1', []); }
export function guardarCarrito(carrito) { guardar('booksy_carrito_sqlite_v1', carrito); }

export function obtenerDatosCompra() {
  try { return JSON.parse(sessionStorage.getItem('booksy_simple_checkout')) || null; }
  catch { return null; }
}

export function guardarDatosCompra(datos) {
  if (datos) sessionStorage.setItem('booksy_simple_checkout', JSON.stringify(datos));
  else sessionStorage.removeItem('booksy_simple_checkout');
}

export function guardarMensaje(datos) {
  const error = validarContacto(datos);
  if (error) throw new Error(error);
  const mensajes = obtenerMensajes();
  const mensaje = {
    id: Math.max(0, ...mensajes.map((item) => item.id)) + 1,
    nombre: datos.nombre.trim(), telefono: datos.telefono.trim(),
    correo: datos.correo.trim().toLowerCase(), motivo: datos.motivo.trim(), fecha: new Date().toISOString(),
  };
  guardar('booksy_simple_mensajes', [...mensajes, mensaje]);
  return mensaje;
}

export function crearPedido(carrito, datos, productos) {
  const error = validarEnvio(datos);
  if (error) throw new Error(error);
  const detalle = detalleCarrito(carrito, productos);
  if (!carrito.length || detalle.length !== carrito.length) throw new Error('Revisa los productos de tu carrito.');
  if (detalle.some((item) => !Number.isInteger(item.cantidad) || item.cantidad < 1 || item.cantidad > item.producto.stock)) {
    throw new Error('El stock cambió. Revisa las cantidades de tu carrito.');
  }
  const items = detalle.map((item) => ({
    productoId: item.producto.id, nombre: item.producto.nombre, cantidad: item.cantidad, precio: item.producto.precio,
  }));
  const subtotal = detalle.reduce((total, item) => total + item.subtotal, 0);
  const envio = datos.entrega === 'retiro' ? 0 : 3000;
  const pedidos = obtenerPedidos();
  const pedido = {
    id: Math.max(0, ...pedidos.map((item) => item.id)) + 1,
    fecha: new Date().toISOString(),
    cliente: { ...datos, nombre: datos.nombre.trim(), correo: datos.correo.trim().toLowerCase() },
    items, subtotal, envio, total: subtotal + envio, estado: 'Pagado',
  };
  pedido.catalogo = 'sqlite';
  guardar('booksy_simple_pedidos', [...pedidos, pedido]);
  return pedido;
}
