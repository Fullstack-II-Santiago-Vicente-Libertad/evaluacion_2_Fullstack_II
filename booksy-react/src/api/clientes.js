import api, { extraerLista } from './axiosConfig';

export const obtenerClientes = async () => {
  const { data } = await api.get('/clientes');
  return extraerLista(data);
};

export const obtenerClientePorId = async (id) => {
  const { data } = await api.get(`/clientes/${id}`);
  return data;
};

export const crearCliente = async (cliente) => {
  const { data } = await api.post('/clientes', cliente);
  return data;
};

export const actualizarCliente = async (id, cliente) => {
  const { data } = await api.put(`/clientes/${id}`, cliente);
  return data;
};

export const eliminarCliente = async (id) => {
  await api.delete(`/clientes/${id}`);
};

export const obtenerClientePorRut = async (rut) => {
  const { data } = await api.get(`/clientes/rut/${rut}`);
  return data;
};
