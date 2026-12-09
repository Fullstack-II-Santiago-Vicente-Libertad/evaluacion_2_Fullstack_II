import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import { mensajeDeError } from '../api/axiosConfig';
import { crearAutor, obtenerAutores } from '../api/autores';
import { crearCategoria, obtenerCategorias } from '../api/categorias';
import { crearLibro, obtenerLibroPorIsbn } from '../api/libros';
import { subirPortada } from '../api/portadas';
import { useAuth } from '../contexto/AuthContext';
import { PAISES } from '../datos/paises';
import { NUEVO, TIPOS_PORTADA, validarLibroNuevo } from '../datos/validaciones';

const LIBRO_VACIO = { titulo: '', isbn: '', precio: '', stock: '5', fechaPublicacion: '', descripcion: '', portada: null };
const AUTOR_VACIO = { nombre: '', apellido: '', fechaNacimiento: '', nacionalidad: '', premios: '' };
const CATEGORIA_VACIA = { nombre: '', descripcion: '' };

// Los campos opcionales vacíos se envían como null para no guardar textos vacíos.
const opcional = (valor) => (valor.trim() ? valor.trim() : null);
const nombreAutor = (autor) => `${autor.nombre} ${autor.apellido}`;
const ordenarAutores = (lista) => [...lista].sort((a, b) => nombreAutor(a).localeCompare(nombreAutor(b), 'es'));
const ordenarCategorias = (lista) => [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

function RegistrarLibro({ onRegistrado = () => {} }) {
  const { usuario } = useAuth();
  if (!usuario) {
    return <div className="formulario-libro">
      <h1>Registrar libro</h1>
      <Alert variant="warning">Debes <Alert.Link as={Link} to="/login">iniciar sesión</Alert.Link> como administrador para registrar libros.</Alert>
    </div>;
  }
  if (usuario.rol !== 'ADMIN') {
    return <div className="formulario-libro">
      <h1>Registrar libro</h1>
      <Alert variant="danger">Acceso restringido: solo los administradores pueden registrar libros.</Alert>
    </div>;
  }
  return <FormularioLibro onRegistrado={onRegistrado} />;
}

function FormularioLibro({ onRegistrado }) {
  const [autores, setAutores] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  const [libro, setLibro] = useState(LIBRO_VACIO);
  const [idAutor, setIdAutor] = useState('');
  const [autorNuevo, setAutorNuevo] = useState(AUTOR_VACIO);
  const [idCategoria, setIdCategoria] = useState('');
  const [categoriaNueva, setCategoriaNueva] = useState(CATEGORIA_VACIA);
  // Portada ya guardada en public/assets: si un paso posterior falla, no se vuelve a subir.
  const [portadaSubida, setPortadaSubida] = useState(null);
  // Cambiar la clave vacía el <input type="file"> (no se puede limpiar por value).
  const [claveArchivo, setClaveArchivo] = useState(0);

  const [error, setError] = useState('');
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  // Título del libro recién registrado: mientras tenga valor se muestra la confirmación en vez del formulario.
  const [registrado, setRegistrado] = useState('');

  // Cambiar 'intentoCarga' vuelve a pedir autores y categorías (botón Reintentar).
  const [intentoCarga, setIntentoCarga] = useState(0);
  useEffect(() => {
    let activo = true;
    Promise.all([obtenerAutores(), obtenerCategorias()])
      .then(([listaAutores, listaCategorias]) => {
        if (!activo) return;
        setAutores(ordenarAutores(listaAutores));
        setCategorias(ordenarCategorias(listaCategorias));
      })
      .catch((errorApi) => { if (activo) setErrorCarga(mensajeDeError(errorApi)); })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [intentoCarga]);

  // Vista previa de la portada elegida.
  const vistaPrevia = useMemo(
    () => (libro.portada && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(libro.portada) : ''),
    [libro.portada],
  );
  useEffect(() => () => { if (vistaPrevia) URL.revokeObjectURL(vistaPrevia); }, [vistaPrevia]);

  function reintentarCarga() {
    setCargando(true);
    setErrorCarga('');
    setIntentoCarga((n) => n + 1);
  }

  const cambiar = (setter) => (campo) => (event) => setter((actual) => ({ ...actual, [campo]: event.target.value }));
  const cambiarLibro = cambiar(setLibro);
  const cambiarAutor = cambiar(setAutorNuevo);
  const cambiarCategoria = cambiar(setCategoriaNueva);
  const elegirPortada = (event) => setLibro((actual) => ({ ...actual, portada: event.target.files?.[0] ?? null }));

  async function isbnDisponible(isbn) {
    try {
      await obtenerLibroPorIsbn(isbn);
      return false;
    } catch (errorApi) {
      if (errorApi.response?.status === 404) return true;
      throw errorApi;
    }
  }

  async function enviarFormulario(event) {
    event.preventDefault();
    setIntentado(true);
    const errorValidacion = validarLibroNuevo({ libro, idAutor, autorNuevo, idCategoria, categoriaNueva });
    if (errorValidacion) { setError(errorValidacion); return; }
    setError('');
    setEnviando(true);

    const isbn = libro.isbn.trim();
    const titulo = libro.titulo.trim();
    try {
      // 1. Se revisa el ISBN antes de crear nada, para no dejar autores ni categorías sueltos.
      if (!(await isbnDisponible(isbn))) {
        setError(`Ya existe un libro con el ISBN ${isbn}.`);
        return;
      }

      // 2. La portada se guarda en public/assets (servidor de desarrollo de Vite).
      let imagen = portadaSubida?.archivo === libro.portada ? portadaSubida.ruta : null;
      if (!imagen) {
        imagen = await subirPortada(libro.portada, titulo);
        setPortadaSubida({ archivo: libro.portada, ruta: imagen });
      }

      // 3. POST autor (solo si es nuevo). Si un paso posterior falla, el autor queda
      //    seleccionado en la lista para que al reintentar no se cree dos veces.
      let autor = autores.find((item) => String(item.idAutor) === idAutor);
      if (idAutor === NUEVO) {
        autor = await crearAutor({
          nombre: autorNuevo.nombre.trim(),
          apellido: autorNuevo.apellido.trim(),
          fechaNacimiento: autorNuevo.fechaNacimiento || null,
          nacionalidad: opcional(autorNuevo.nacionalidad),
          premios: opcional(autorNuevo.premios),
        });
        setAutores((lista) => ordenarAutores([...lista, autor]));
        setIdAutor(String(autor.idAutor));
        setAutorNuevo(AUTOR_VACIO);
      }

      // 4. POST categoría (solo si es nueva).
      let categoria = categorias.find((item) => String(item.idCategoria) === idCategoria);
      if (idCategoria === NUEVO) {
        categoria = await crearCategoria({
          nombre: categoriaNueva.nombre.trim(),
          descripcion: opcional(categoriaNueva.descripcion),
        });
        setCategorias((lista) => ordenarCategorias([...lista, categoria]));
        setIdCategoria(String(categoria.idCategoria));
        setCategoriaNueva(CATEGORIA_VACIA);
      }

      // 5. POST libro, relacionado con el autor y la categoría.
      const precio = Number(libro.precio);
      await crearLibro({
        isbn,
        titulo,
        precio,
        descripcion: opcional(libro.descripcion),
        fechaPublicacion: libro.fechaPublicacion || null,
        urlDescarga: null,
        autor: { idAutor: autor.idAutor },
        categoria: { idCategoria: categoria.idCategoria },
      });

      // 6. Se agrega al catálogo de la tienda con su portada y stock.
      onRegistrado({
        isbn,
        nombre: titulo,
        autor: nombreAutor(autor),
        categoria: categoria.nombre,
        precio,
        imagen,
        stock: Number(libro.stock),
      });

      // El formulario queda vacío y se reemplaza por la confirmación.
      setRegistrado(titulo);
      setLibro(LIBRO_VACIO);
      setPortadaSubida(null);
      setClaveArchivo((n) => n + 1);
      setIdAutor('');
      setIdCategoria('');
      setIntentado(false);
      window.scrollTo({ top: 0 });
    } catch (errorApi) {
      setError(mensajeDeError(errorApi));
    } finally {
      setEnviando(false);
    }
  }

  if (cargando) {
    return <div className="formulario-libro text-center py-5">
      <Spinner animation="border" role="status"><span className="visually-hidden">Cargando…</span></Spinner>
      <p className="mt-2">Cargando autores y categorías…</p>
    </div>;
  }
  if (errorCarga) {
    return <div className="formulario-libro">
      <h1>Registrar libro</h1>
      <Alert variant="danger">No se pudieron cargar los autores y categorías: {errorCarga}</Alert>
      <Button onClick={reintentarCarga}>Reintentar</Button>
    </div>;
  }

  if (registrado) {
    return <div className="formulario-libro text-center py-4">
      <Alert variant="success" role="status">
        <Alert.Heading>¡Tu libro ha sido registrado!</Alert.Heading>
        <p className="mb-0">"{registrado}" ya está disponible en el catálogo.</p>
      </Alert>
      <div className="d-flex flex-wrap justify-content-center gap-2">
        <Link to="/productos" className="btn btn-primary">Volver al listado</Link>
        <Button variant="outline-secondary" onClick={() => setRegistrado('')}>Registrar otro libro</Button>
      </div>
    </div>;
  }

  const stockInvalido = intentado && !(libro.stock !== '' && Number.isInteger(Number(libro.stock)) && Number(libro.stock) >= 0);

  return <div className="formulario-libro">
    <h1>Registrar libro</h1>
    <p className="text-muted">Los campos marcados con * son obligatorios.</p>
    <Form onSubmit={enviarFormulario} noValidate>
      <fieldset className="seccion-formulario">
        <legend>Libro</legend>
        <Form.Group controlId="libro-titulo" className="mb-3"><Form.Label>Título *</Form.Label>
          <Form.Control value={libro.titulo} onChange={cambiarLibro('titulo')} isInvalid={intentado && !libro.titulo.trim()} />
          <Form.Control.Feedback type="invalid">Debes ingresar el título.</Form.Control.Feedback>
        </Form.Group>
        <Row>
          <Form.Group as={Col} md={6} controlId="libro-isbn" className="mb-3"><Form.Label>ISBN *</Form.Label>
            <Form.Control value={libro.isbn} onChange={cambiarLibro('isbn')} placeholder="978-956-12-3456-7" aria-describedby="ayuda-isbn" isInvalid={intentado && !libro.isbn.trim()} />
            <Form.Control.Feedback type="invalid">Debes ingresar el ISBN.</Form.Control.Feedback>
            <Form.Text id="ayuda-isbn">13 dígitos (o 10 si es antiguo), con o sin guiones. Ej.: 978-956-12-3456-7</Form.Text>
          </Form.Group>
          <Form.Group as={Col} md={6} controlId="libro-precio" className="mb-3"><Form.Label>Precio *</Form.Label>
            <Form.Control type="number" min="1" step="1" value={libro.precio} onChange={cambiarLibro('precio')} placeholder="ej. 12990" isInvalid={intentado && !(Number(libro.precio) > 0)} />
            <Form.Control.Feedback type="invalid">El precio debe ser mayor que 0.</Form.Control.Feedback>
          </Form.Group>
        </Row>
        <Row>
          <Form.Group as={Col} md={6} controlId="libro-stock" className="mb-3"><Form.Label>Stock en tienda *</Form.Label>
            <Form.Control type="number" min="0" step="1" value={libro.stock} onChange={cambiarLibro('stock')} isInvalid={stockInvalido} />
            <Form.Control.Feedback type="invalid">Ingresa un número entero mayor o igual a 0.</Form.Control.Feedback>
          </Form.Group>
          <Form.Group as={Col} md={6} controlId="libro-fecha" className="mb-3"><Form.Label>Fecha de publicación <span className="text-muted">(opcional)</span></Form.Label>
            <Form.Control type="date" value={libro.fechaPublicacion} onChange={cambiarLibro('fechaPublicacion')} />
          </Form.Group>
        </Row>
        <Form.Group controlId="libro-portada" className="mb-3"><Form.Label>Foto de portada *</Form.Label>
          <div className="selector-portada">
            <div className="vista-portada" aria-hidden="true">
              {vistaPrevia ? <img src={vistaPrevia} alt="" /> : <span>Sin imagen</span>}
            </div>
            <div className="flex-grow-1">
              <Form.Control key={claveArchivo} type="file" accept={TIPOS_PORTADA.join(',')} onChange={elegirPortada}
                isInvalid={intentado && !libro.portada} />
              <Form.Control.Feedback type="invalid">Debes subir una foto de portada.</Form.Control.Feedback>
              <Form.Text>JPG, PNG, WEBP o GIF, máximo 5 MB. Se mostrará en el catálogo.</Form.Text>
            </div>
          </div>
        </Form.Group>
        <Form.Group controlId="libro-descripcion"><Form.Label>Descripción</Form.Label>
          <Form.Control as="textarea" rows={3} value={libro.descripcion} onChange={cambiarLibro('descripcion')} placeholder="Opcional" />
        </Form.Group>
      </fieldset>

      <fieldset className="seccion-formulario">
        <legend>Autor y categoría</legend>
        <Row>
          <Form.Group as={Col} md={6} controlId="libro-autor" className="mb-3"><Form.Label>Autor *</Form.Label>
            <Form.Select value={idAutor} onChange={(event) => setIdAutor(event.target.value)} isInvalid={intentado && !idAutor}>
              <option value="">Selecciona un autor</option>
              {autores.map((autor) => <option key={autor.idAutor} value={String(autor.idAutor)}>{nombreAutor(autor)}</option>)}
              <option value={NUEVO}>Otro…</option>
            </Form.Select>
            <Form.Control.Feedback type="invalid">Selecciona un autor.</Form.Control.Feedback>
          </Form.Group>
          <Form.Group as={Col} md={6} controlId="libro-categoria" className="mb-3"><Form.Label>Categoría *</Form.Label>
            <Form.Select value={idCategoria} onChange={(event) => setIdCategoria(event.target.value)} isInvalid={intentado && !idCategoria}>
              <option value="">Selecciona una categoría</option>
              {categorias.map((categoria) => <option key={categoria.idCategoria} value={String(categoria.idCategoria)}>{categoria.nombre}</option>)}
              <option value={NUEVO}>Otra…</option>
            </Form.Select>
            <Form.Control.Feedback type="invalid">Selecciona una categoría.</Form.Control.Feedback>
          </Form.Group>
        </Row>

        {idAutor === NUEVO && <div className="seccion-nueva">
          <p className="titulo-seccion-nueva">Nuevo autor</p>
          <Row>
            <Form.Group as={Col} md={6} controlId="autor-nombre" className="mb-3"><Form.Label>Nombre del autor *</Form.Label>
              <Form.Control value={autorNuevo.nombre} onChange={cambiarAutor('nombre')} isInvalid={intentado && !autorNuevo.nombre.trim()} />
              <Form.Control.Feedback type="invalid">Debes ingresar el nombre.</Form.Control.Feedback>
            </Form.Group>
            <Form.Group as={Col} md={6} controlId="autor-apellido" className="mb-3"><Form.Label>Apellido del autor *</Form.Label>
              <Form.Control value={autorNuevo.apellido} onChange={cambiarAutor('apellido')} isInvalid={intentado && !autorNuevo.apellido.trim()} />
              <Form.Control.Feedback type="invalid">Debes ingresar el apellido.</Form.Control.Feedback>
            </Form.Group>
          </Row>
          <Row>
            <Form.Group as={Col} md={6} controlId="autor-fecha" className="mb-3"><Form.Label>Fecha de nacimiento <span className="text-muted">(opcional)</span></Form.Label>
              <Form.Control type="date" value={autorNuevo.fechaNacimiento} onChange={cambiarAutor('fechaNacimiento')} />
            </Form.Group>
            <Form.Group as={Col} md={6} controlId="autor-nacionalidad" className="mb-3"><Form.Label>País de origen <span className="text-muted">(opcional)</span></Form.Label>
              <Form.Select value={autorNuevo.nacionalidad} onChange={cambiarAutor('nacionalidad')} aria-describedby="ayuda-pais">
                <option value="">— Sin especificar —</option>
                {PAISES.map((pais) => <option key={pais} value={pais}>{pais}</option>)}
              </Form.Select>
              <Form.Text id="ayuda-pais">Presiona una letra para saltar a los países que empiezan con ella.</Form.Text>
            </Form.Group>
          </Row>
          <Form.Group controlId="autor-premios"><Form.Label>Premios</Form.Label>
            <Form.Control value={autorNuevo.premios} onChange={cambiarAutor('premios')} placeholder="Opcional — ej. Premio Nacional de Literatura" />
          </Form.Group>
        </div>}

        {idCategoria === NUEVO && <div className="seccion-nueva">
          <p className="titulo-seccion-nueva">Nueva categoría</p>
          <Form.Group controlId="categoria-nombre" className="mb-3"><Form.Label>Nombre de la categoría *</Form.Label>
            <Form.Control value={categoriaNueva.nombre} onChange={cambiarCategoria('nombre')} isInvalid={intentado && !categoriaNueva.nombre.trim()} />
            <Form.Control.Feedback type="invalid">Debes ingresar el nombre.</Form.Control.Feedback>
          </Form.Group>
          <Form.Group controlId="categoria-descripcion"><Form.Label>Descripción de la categoría</Form.Label>
            <Form.Control as="textarea" rows={2} value={categoriaNueva.descripcion} onChange={cambiarCategoria('descripcion')} placeholder="Opcional" />
          </Form.Group>
        </div>}
      </fieldset>

      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      <Button type="submit" className="w-100" disabled={enviando}>{enviando ? 'Guardando…' : 'Registrar libro'}</Button>
    </Form>
  </div>;
}

export default RegistrarLibro;
