import api, { extraerLista } from './axiosConfig';

export const obtenerAutores = async () => {
  const { data } = await api.get('/autores');
  return extraerLista(data);
};

export const obtenerAutorPorId = async (id) => {
  const { data } = await api.get(`/autores/${id}`);
  return data;
};

export const crearAutor = async (autor) => {
  const { data } = await api.post('/autores', autor);
  return data;
};

export const actualizarAutor = async (id, autor) => {
  const { data } = await api.put(`/autores/${id}`, autor);
  return data;
};

export const eliminarAutor = async (id) => {
  await api.delete(`/autores/${id}`);
};
