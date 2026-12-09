// Parche de desarrollo: recibe la portada de un libro nuevo y la guarda en
// public/assets, junto a las demás portadas del catálogo.
// Solo existe mientras corre `npm run dev` (no forma parte del build).
import { Buffer } from 'node:buffer';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const RUTA_SUBIDA = '/local/portadas';
const EXTENSIONES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
const TAMANO_MAXIMO = 5 * 1024 * 1024;

// "Inés del alma mía" -> "ines-del-alma-mia"
function nombreSeguro(texto) {
  const limpio = texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return limpio || 'portada';
}

function nombreLibre(carpeta, base, extension) {
  let nombre = `${base}.${extension}`;
  for (let i = 2; existsSync(join(carpeta, nombre)); i++) nombre = `${base}-${i}.${extension}`;
  return nombre;
}

export default function subirPortadas() {
  return {
    name: 'booksy-subir-portadas',
    configureServer(server) {
      const carpeta = resolve(server.config.publicDir, 'assets');
      server.middlewares.use(RUTA_SUBIDA, (req, res) => {
        const responder = (status, cuerpo) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(cuerpo));
        };
        if (req.method !== 'POST') return responder(405, { mensaje: 'Método no permitido.' });
        const extension = EXTENSIONES[(req.headers['content-type'] || '').split(';')[0].trim()];
        if (!extension) return responder(415, { mensaje: 'Formato no permitido. Usa una imagen JPG, PNG, WEBP o GIF.' });

        const titulo = new URL(req.url, 'http://localhost').searchParams.get('nombre') || 'portada';
        const partes = [];
        let total = 0;
        req.on('data', (parte) => {
          total += parte.length;
          if (total <= TAMANO_MAXIMO) partes.push(parte);
        });
        req.on('end', () => {
          if (total > TAMANO_MAXIMO) return responder(413, { mensaje: 'La imagen supera el máximo de 5 MB.' });
          if (total === 0) return responder(400, { mensaje: 'No se recibió ninguna imagen.' });
          try {
            mkdirSync(carpeta, { recursive: true });
            const archivo = nombreLibre(carpeta, nombreSeguro(titulo), extension);
            writeFileSync(join(carpeta, archivo), Buffer.concat(partes));
            responder(201, { ruta: `/assets/${archivo}` });
          } catch {
            responder(500, { mensaje: 'No se pudo guardar la imagen.' });
          }
        });
      });
    },
  };
}
