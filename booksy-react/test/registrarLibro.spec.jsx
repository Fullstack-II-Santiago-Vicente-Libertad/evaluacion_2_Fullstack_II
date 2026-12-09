import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import api from '../src/api/axiosConfig';
import { AuthProvider } from '../src/contexto/AuthContext';
import RegistrarLibro from '../src/paginas/RegistrarLibro';

const AUTORES = { _embedded: { autorList: [{ idAutor: 1, nombre: 'Isabel', apellido: 'Allende' }] } };
const CATEGORIAS = { _embedded: { categoriaList: [{ idCategoria: 3, nombre: 'Novela' }] } };

// Simula la API de Booksy y la subida de portadas (servidor de Vite): responde según método + URL y registra cada llamada.
function simularApi({ isbnExiste = false } = {}) {
  const llamadas = [];
  const adapter = async (config) => {
    const metodo = config.method.toUpperCase();
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    llamadas.push({ metodo, url: config.url, body });
    const ok = (data, status = 200) => ({ data, status, statusText: 'OK', headers: {}, config });
    if (metodo === 'GET' && config.url === '/autores') return ok(AUTORES);
    if (metodo === 'GET' && config.url === '/categorias') return ok(CATEGORIAS);
    if (metodo === 'GET' && config.url.startsWith('/libros/isbn/')) {
      if (isbnExiste) return ok({ idLibro: 9 });
      return Promise.reject({ config, response: { status: 404, data: 'Libro no encontrado' } });
    }
    if (metodo === 'POST' && config.url === '/local/portadas') return ok({ ruta: '/assets/libro-de-prueba.jpg' }, 201);
    if (metodo === 'POST' && config.url === '/autores') return ok({ idAutor: 50, ...body }, 201);
    if (metodo === 'POST' && config.url === '/categorias') return ok({ idCategoria: 60, ...body }, 201);
    if (metodo === 'POST' && config.url === '/libros') return ok({ idLibro: 70, ...body }, 201);
    return Promise.reject({ config, response: { status: 500, data: 'No simulado' } });
  };
  api.defaults.adapter = adapter;
  axios.defaults.adapter = adapter;
  return llamadas;
}

function renderComo(rol, onRegistrado) {
  if (rol) localStorage.setItem('booksy_usuario', JSON.stringify({ nombre: 'Prueba', email: 'p@booksy.cl', rol }));
  return render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <AuthProvider><RegistrarLibro onRegistrado={onRegistrado} /></AuthProvider>
  </MemoryRouter>);
}

// En Jasmine, expect() no lanza errores, así que waitFor necesita una condición que lance.
const esperarHasta = (condicion) => waitFor(() => { if (!condicion()) throw new Error('Aún no se cumple'); });

const escribir = (etiqueta, valor) => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

function llenarLibro() {
  escribir('Título *', 'Libro de prueba');
  escribir('ISBN *', '978-0-00-000000-1');
  escribir('Precio *', '15990');
  const portada = new File(['imagen'], 'portada.jpg', { type: 'image/jpeg' });
  fireEvent.change(screen.getByLabelText('Foto de portada *'), { target: { files: [portada] } });
  return portada;
}

describe('Página Registrar libro', () => {
  const adapterOriginal = api.defaults.adapter;
  const adapterAxiosOriginal = axios.defaults.adapter;
  beforeEach(() => { localStorage.clear(); spyOn(window, 'scrollTo'); });
  afterEach(() => { cleanup(); api.defaults.adapter = adapterOriginal; axios.defaults.adapter = adapterAxiosOriginal; localStorage.clear(); });

  it('pide iniciar sesión si no hay sesión', () => {
    renderComo(null);
    expect(screen.getByText(/iniciar sesión/).closest('a').getAttribute('href')).toBe('/login');
  });

  it('restringe el acceso a usuarios que no son ADMIN', () => {
    renderComo('CLIENTE');
    expect(screen.getByText(/Acceso restringido/)).toBeTruthy();
  });

  it('carga autores y categorías, y "Otro…" muestra los campos del nuevo autor', async () => {
    simularApi();
    renderComo('ADMIN');
    const selectAutor = await screen.findByLabelText('Autor *');
    expect([...selectAutor.options].map((o) => o.textContent)).toEqual(['Selecciona un autor', 'Isabel Allende', 'Otro…']);
    expect(screen.queryByLabelText('Apellido del autor *')).toBeNull();
    fireEvent.change(selectAutor, { target: { value: 'nuevo' } });
    expect(screen.getByLabelText('Apellido del autor *')).toBeTruthy();
    const selectPais = screen.getByLabelText(/País de origen/);
    const paises = [...selectPais.options].map((o) => o.textContent);
    expect(paises[0]).toBe('— Sin especificar —');
    expect(paises).toContain('Chile');
    expect(paises.slice(1)).toEqual([...paises.slice(1)].sort((a, b) => a.localeCompare(b, 'es')));
  });

  it('muestra un ejemplo de ISBN con su cantidad de dígitos', async () => {
    simularApi();
    renderComo('ADMIN');
    const isbn = await screen.findByLabelText('ISBN *');
    expect(isbn.placeholder).toBe('978-956-12-3456-7');
    expect(screen.getByText(/13 dígitos/)).toBeTruthy();
  });

  it('sube la portada, crea el autor nuevo, luego el libro y lo agrega al catálogo', async () => {
    const llamadas = simularApi();
    const onRegistrado = jasmine.createSpy('onRegistrado');
    renderComo('ADMIN', onRegistrado);
    await screen.findByLabelText('Autor *');
    const portada = llenarLibro();
    escribir('Autor *', 'nuevo');
    escribir('Nombre del autor *', 'Gabriela');
    escribir('Apellido del autor *', 'Mistral');
    escribir(/País de origen/, 'Chile');
    escribir('Categoría *', '3');
    fireEvent.click(screen.getByRole('button', { name: 'Registrar libro' }));

    await esperarHasta(() => llamadas.some((l) => l.metodo === 'POST' && l.url === '/libros'));
    const posts = llamadas.filter((l) => l.metodo === 'POST');
    expect(posts.map((l) => l.url)).toEqual(['/local/portadas', '/autores', '/libros']);
    expect(posts[0].body).toBe(portada);
    expect(posts[1].body).toEqual(jasmine.objectContaining({ nombre: 'Gabriela', apellido: 'Mistral', nacionalidad: 'Chile' }));
    expect(posts[2].body).toEqual(jasmine.objectContaining({
      titulo: 'Libro de prueba', isbn: '978-0-00-000000-1', precio: 15990,
      autor: { idAutor: 50 }, categoria: { idCategoria: 3 }, descripcion: null, urlDescarga: null,
    }));
    await esperarHasta(() => onRegistrado.calls.count() === 1);
    expect(onRegistrado).toHaveBeenCalledWith({
      isbn: '978-0-00-000000-1', nombre: 'Libro de prueba', autor: 'Gabriela Mistral', categoria: 'Novela',
      precio: 15990, imagen: '/assets/libro-de-prueba.jpg', stock: 5,
    });

    // Tras registrar se oculta el formulario y se ofrece volver al listado.
    expect((await screen.findByText('¡Tu libro ha sido registrado!'))).toBeTruthy();
    expect(screen.queryByLabelText('Título *')).toBeNull();
    expect(screen.getByRole('link', { name: 'Volver al listado' }).getAttribute('href')).toBe('/productos');

    // "Registrar otro libro" vuelve a mostrar el formulario vacío.
    fireEvent.click(screen.getByRole('button', { name: 'Registrar otro libro' }));
    expect(screen.getByLabelText('Título *').value).toBe('');
    expect(screen.getByLabelText('ISBN *').value).toBe('');
  });

  it('crea la categoría nueva antes del libro', async () => {
    const llamadas = simularApi();
    renderComo('ADMIN');
    await screen.findByLabelText('Autor *');
    llenarLibro();
    escribir('Autor *', '1');
    escribir('Categoría *', 'nuevo');
    escribir('Nombre de la categoría *', 'Poesía');
    fireEvent.click(screen.getByRole('button', { name: 'Registrar libro' }));

    await esperarHasta(() => llamadas.filter((l) => l.metodo === 'POST').length === 3);
    const posts = llamadas.filter((l) => l.metodo === 'POST');
    expect(posts.map((l) => l.url)).toEqual(['/local/portadas', '/categorias', '/libros']);
    expect(posts[2].body.categoria).toEqual({ idCategoria: 60 });
    expect(posts[2].body.autor).toEqual({ idAutor: 1 });
  });

  it('no crea nada si el ISBN ya existe', async () => {
    const llamadas = simularApi({ isbnExiste: true });
    renderComo('ADMIN');
    await screen.findByLabelText('Autor *');
    llenarLibro();
    escribir('Autor *', 'nuevo');
    escribir('Nombre del autor *', 'Gabriela');
    escribir('Apellido del autor *', 'Mistral');
    escribir('Categoría *', '3');
    fireEvent.click(screen.getByRole('button', { name: 'Registrar libro' }));

    expect((await screen.findByRole('alert')).textContent).toContain('Ya existe un libro');
    expect(llamadas.filter((l) => l.metodo === 'POST').length).toBe(0);
  });

  it('valida en el cliente sin llamar a la API', async () => {
    const llamadas = simularApi();
    renderComo('ADMIN');
    await screen.findByLabelText('Autor *');
    fireEvent.click(screen.getByRole('button', { name: 'Registrar libro' }));
    expect(screen.getByRole('alert').textContent).toContain('título');
    expect(llamadas.length).toBe(2); // solo los GET iniciales
  });
});
