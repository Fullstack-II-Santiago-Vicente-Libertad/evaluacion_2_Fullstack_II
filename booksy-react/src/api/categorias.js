import api, { extraerLista } from './axiosConfig';

export const obtenerCategorias = async () => {
  const { data } = await api.get('/categorias');
  return extraerLista(data);
};

export const obtenerCategoriaPorId = async (id) => {
  const { data } = await api.get(`/categorias/${id}`);
  return data;
};

export const crearCategoria = async (categoria) => {
  const { data } = await api.post('/categorias', categoria);
  return data;
};

export const actualizarCategoria = async (id, categoria) => {
  const { data } = await api.put(`/categorias/${id}`, categoria);
  return data;
};

export const eliminarCategoria = async (id) => {
  await api.delete(`/categorias/${id}`);
};
