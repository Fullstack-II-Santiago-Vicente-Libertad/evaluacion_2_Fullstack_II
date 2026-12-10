import productos from '../src/datos/productos';
import { productoApi } from '../src/datos/productoApi';

export const librosPrueba = productos.map(p => ({
  idLibro: p.id, isbn: String(p.id), titulo: p.nombre, precio: p.precio,
  imagen: p.imagen, stock: p.stock, autor: { nombre: p.autor }, categoria: { nombre: p.categoria },
}));
export const obtenerProductos = () => librosPrueba.map(productoApi);
