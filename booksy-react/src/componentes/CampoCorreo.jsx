import { useState } from 'react';
import { Form } from 'react-bootstrap';
import { correoValido } from '../datos/validaciones';

// Campo de correo que marca el formato inválido cuando el usuario sale del campo
// (o cuando el formulario se intentó enviar).
function CampoCorreo({ id, value, onChange, mostrarError = false }) {
  const [tocado, setTocado] = useState(false);
  const invalido = (tocado || mostrarError) && value.trim() !== '' && !correoValido(value);
  return <Form.Group controlId={id} className="mb-3">
    <Form.Label>Correo</Form.Label>
    <Form.Control
      type="email"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={() => setTocado(true)}
      maxLength={100}
      autoComplete="email"
      placeholder="nombre@dominio.cl"
      isInvalid={invalido}
      required
    />
    <Form.Control.Feedback type="invalid">Ingresa un correo con formato válido, por ejemplo nombre@dominio.cl</Form.Control.Feedback>
  </Form.Group>;
}

export default CampoCorreo;
