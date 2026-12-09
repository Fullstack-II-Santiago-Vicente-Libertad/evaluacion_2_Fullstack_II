import axios from 'axios';

// La portada no va a Booksy: la recibe el servidor de desarrollo de Vite
// (vite-plugins/subirPortadas.js) y la guarda en public/assets.
// Devuelve la ruta pública de la imagen, por ejemplo "/assets/mi-libro.jpg".
export const subirPortada = async (archivo, tituloLibro) => {
  try {
    const { data } = await axios.post('/local/portadas', archivo, {
      params: { nombre: tituloLibro },
      headers: { 'Content-Type': archivo.type },
      timeout: 20000,
    });
    return data.ruta;
  } catch (error) {
    // Sin el servidor de desarrollo (por ejemplo con `vite preview`) la ruta no existe.
    if (error.response?.status === 404 || error.response?.status === 405) {
      error.response.data = { mensaje: 'La subida de portadas solo funciona con el servidor de desarrollo (npm run dev).' };
    }
    throw error;
  }
};
