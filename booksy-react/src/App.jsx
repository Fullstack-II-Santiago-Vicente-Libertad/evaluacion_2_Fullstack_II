import { useEffect, useRef, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { Alert, Button, Container } from 'react-bootstrap';
import Navegacion from './componentes/Navegacion';
import PiePagina from './componentes/PiePagina';
import Inicio from './paginas/Inicio';
import Productos from './paginas/Productos';
import Contacto from './paginas/Contacto';
import Carrito from './paginas/Carrito';
import DetalleProducto from './paginas/DetalleProducto';
import Nosotros from './paginas/Nosotros';
import Checkout from './paginas/Checkout';
import Boleta from './paginas/Boleta';
import PagoError from './paginas/PagoError';
import Login from './paginas/Login';
import Registro from './paginas/Registro';
import RecuperarPassword from './paginas/RecuperarPassword';
import RegistrarLibro from './paginas/RegistrarLibro';
import { AuthProvider } from './contexto/AuthContext';
import AvisoGlobal from './componentes/AvisoGlobal';
import { agregarProducto, cambiarCantidad } from './datos/carrito';
import { obtenerCarrito, guardarCarrito, crearPedido } from './datos/tienda';

import { obtenerLibros } from './api/libros';
import { mensajeDeError } from './api/axiosConfig';
import { productoApi } from './datos/productoApi';

function App() {
  // El padre comparte los datos con los hijos mediante props.
  const [libros, setLibros] = useState([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [intento, setIntento] = useState(0);
  const revision = useRef(0);
  const productos = libros.map(productoApi);

  useEffect(() => {
    let activo = true;
    const lectura = revision.current;
    obtenerLibros().then((lista) => {
      if (activo && lectura === revision.current) setLibros(lista);
    }).catch((e) => {
      if (activo) setError(mensajeDeError(e));
    }).finally(() => {
      if (activo) setCargando(false);
    });
    return () => { activo = false; };
  }, [intento]);

  function reintentar() {
    setCargando(true);
    setError('');
    setIntento(i => i + 1);
  }

  function guardarLibro(libro) {
    revision.current++;
    setLibros((lista) => [...lista.filter((item) => item.idLibro !== libro.idLibro), libro]);
  }
  function quitarLibro(id) {
    revision.current++;
    setLibros((lista) => lista.filter((item) => item.idLibro !== id));
    setCarrito((lista) => lista.filter((item) => item.productoId !== id));
  }
  const [carrito, setCarrito] = useState(obtenerCarrito);

  // Cuando cambia el estado, conservamos una copia en el navegador.
  useEffect(() => { guardarCarrito(carrito); }, [carrito]);

  function agregar(producto) {
    // El botón muestra el resultado junto al libro, incluso si hay un error.
    setCarrito(agregarProducto(carrito, producto));
  }
  function cambiar(producto, cantidad) {
    setCarrito(cambiarCantidad(carrito, producto, cantidad));
  }
  function comprar(datos) {
    const pedido = crearPedido(carrito, datos, productos);
    setCarrito([]);
    return pedido;
  }
  const cantidad = carrito.reduce((total, item) => total + item.cantidad, 0);

  return <AuthProvider><div className="aplicacion">
    <Navegacion cantidad={cantidad} />
    <AvisoGlobal />
    <Container as="main" className="py-4 mb-4">
      {error && <Alert variant="danger">{error} <Button onClick={reintentar}>Reintentar</Button></Alert>}
      {cargando ? <p>Cargando catálogo…</p> : <Routes>
        <Route path="/" element={<Inicio productos={productos} carrito={carrito} onAgregar={agregar} />} />
        <Route path="/productos" element={<Productos onGuardado={guardarLibro} onEliminado={quitarLibro} productos={productos} carrito={carrito} onAgregar={agregar} />} />
        <Route path="/productos/:id" element={<DetalleProducto productos={productos} carrito={carrito} onAgregar={agregar} />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/carrito" element={<Carrito carrito={carrito} productos={productos} onCambiar={cambiar} onEliminar={(id) => setCarrito(carrito.filter((item) => item.productoId !== id))} onVaciar={() => setCarrito([])} />} />
        <Route path="/checkout" element={<Checkout carrito={carrito} productos={productos} onComprar={comprar} />} />
        <Route path="/compra-exitosa/:id" element={<Boleta />} />
        <Route path="/pago-error" element={<PagoError carrito={carrito} productos={productos} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar-password" element={<RecuperarPassword />} />
        <Route path="/libros/nuevo" element={<RegistrarLibro onRegistrado={guardarLibro} />} />
        <Route path="*" element={<><h1>Página no encontrada</h1><Link to="/">Volver al inicio</Link></>} />
      </Routes>}
    </Container>
    <PiePagina completo />
  </div></AuthProvider>;
}

export default App;
