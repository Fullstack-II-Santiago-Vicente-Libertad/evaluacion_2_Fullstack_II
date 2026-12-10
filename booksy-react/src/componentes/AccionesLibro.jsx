import { useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { useAuth } from '../contexto/AuthContext';
import { actualizarLibro, eliminarLibro } from '../api/libros';
import { mensajeDeError } from '../api/axiosConfig';

export default function AccionesLibro({ producto, onGuardado, onEliminado }) {
  const { usuario } = useAuth();
  const [edicion, setEdicion] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  if (usuario?.rol !== 'ADMIN') return null;

  async function guardar(evento) {
    evento.preventDefault();
    const titulo = edicion.titulo.trim();
    const precio = Number(edicion.precio);
    if (!titulo || !Number.isFinite(precio) || precio <= 0) {
      setError('Ingresa un título y un precio mayor que cero.');
      return;
    }
    setOcupado(true);
    setError('');
    try {
      const libro = await actualizarLibro(producto.id, { isbn: producto.isbn, titulo, precio });
      onGuardado(libro);
      setEdicion(null);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setOcupado(false);
    }
  }

  async function borrar() {
    if (!window.confirm('¿Eliminar «' + producto.nombre + '» del catálogo?')) return;
    setOcupado(true);
    setError('');
    try {
      await eliminarLibro(producto.id);
      onEliminado(producto.id);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setOcupado(false);
    }
  }

  return <div className="mt-2">
    {error && <Alert variant="danger">{error}</Alert>}
    {edicion ? <Form onSubmit={guardar}>
      <fieldset disabled={ocupado}>
        <Form.Group controlId={'titulo-' + producto.id}>
          <Form.Label>Título</Form.Label>
          <Form.Control required value={edicion.titulo}
            onChange={e => setEdicion({ ...edicion, titulo: e.target.value })} />
        </Form.Group>
        <Form.Group controlId={'precio-' + producto.id}>
          <Form.Label>Precio en pesos</Form.Label>
          <Form.Control type="number" min="0.01" step="0.01" required value={edicion.precio}
            onChange={e => setEdicion({ ...edicion, precio: e.target.value })} />
        </Form.Group>
        <Button type="submit">Guardar</Button>{' '}
        <Button variant="secondary" onClick={() => setEdicion(null)}>Cancelar</Button>
      </fieldset>
    </Form> : <>
      <Button variant="outline-primary" disabled={ocupado}
        onClick={() => setEdicion({ titulo: producto.nombre, precio: producto.precio })}>Editar</Button>{' '}
      <Button variant="outline-danger" disabled={ocupado} onClick={borrar}>Eliminar</Button>
    </>}
  </div>;
}
