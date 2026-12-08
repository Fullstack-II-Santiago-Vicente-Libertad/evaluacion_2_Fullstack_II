import api, { extraerLista } from './axiosConfig';

export const obtenerPedidos = async () => {
  const { data } = await api.get('/pedidos');
  return extraerLista(data);
};

export const obtenerPedidoPorId = async (id) => {
  const { data } = await api.get(`/pedidos/${id}`);
  return data;
};

export const crearPedido = async (pedido) => {
  const { data } = await api.post('/pedidos', pedido);
  return data;
};

export const actualizarPedido = async (id, pedido) => {
  const { data } = await api.put(`/pedidos/${id}`, pedido);
  return data;
};

export const eliminarPedido = async (id) => {
  await api.delete(`/pedidos/${id}`);
};

export const obtenerPedidosPorCliente = async (idCliente) => {
  const { data } = await api.get(`/pedidos/cliente/${idCliente}`);
  return extraerLista(data);
};

export const obtenerPedidosPorLibro = async (idLibro) => {
  const { data } = await api.get(`/pedidos/libro/${idLibro}`);
  return extraerLista(data);
};

// estado: 'PENDIENTE' | 'PAGADO' | 'DESCARGADO'
export const obtenerPedidosPorEstado = async (estado) => {
  const { data } = await api.get('/pedidos/estado', { params: { estado } });
  return extraerLista(data);
};
