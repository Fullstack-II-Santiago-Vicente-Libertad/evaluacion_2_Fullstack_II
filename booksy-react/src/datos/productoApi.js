import { obtenerPedidos } from './tienda';

export function productoApi(libro) {
  const vendidos = obtenerPedidos()
    .filter((pedido) => pedido.catalogo === 'sqlite')
    .flatMap((pedido) => pedido.items)
    .filter((item) => item.productoId === libro.idLibro)
    .reduce((total, item) => total + item.cantidad, 0);

  return {
    id: libro.idLibro,
    isbn: libro.isbn,
    nombre: libro.titulo,
    precio: Number(libro.precio),
    imagen: libro.imagen,
    stock: Math.max(0, libro.stock - vendidos),
    autor: [libro.autor?.nombre, libro.autor?.apellido]
      .filter(Boolean)
      .join(' '),
    categoria: libro.categoria?.nombre || 'Sin categoría',
  };
}