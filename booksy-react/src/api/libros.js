import api, { extraerLista } from './axiosConfig';

export const obtenerLibros = async () => {
  const { data } = await api.get('/libros');
  return extraerLista(data);
};

export const obtenerLibroPorId = async (id) => {
  const { data } = await api.get(`/libros/${id}`);
  return data;
};

export const crearLibro = async (libro) => {
  const { data } = await api.post('/libros', libro);
  return data;
};

export const actualizarLibro = async (id, libro) => {
  const { data } = await api.put(`/libros/${id}`, libro);
  return data;
};

export const eliminarLibro = async (id) => {
  await api.delete(`/libros/${id}`);
};

export const obtenerLibroPorIsbn = async (isbn) => {
  const { data } = await api.get(`/libros/isbn/${isbn}`);
  return data;
};

export const obtenerLibrosPorCategoria = async (idCategoria) => {
  const { data } = await api.get(`/libros/categoria/${idCategoria}`);
  return extraerLista(data);
};

export const obtenerLibrosPorAutor = async (idAutor) => {
  const { data } = await api.get(`/libros/autor/${idAutor}`);
  return extraerLista(data);
};

