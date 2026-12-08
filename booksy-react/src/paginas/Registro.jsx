import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Form } from 'react-bootstrap';
import { registrar } from '../api/auth';
import { mensajeDeError } from '../api/axiosConfig';
import { useAuth } from '../contexto/AuthContext';
import { passwordSegura, validarRegistro } from '../datos/validaciones';
import CampoCorreo from '../componentes/CampoCorreo';
import CampoPassword from '../componentes/CampoPassword';
import RequisitosPassword, { IndicadorCoinciden } from '../componentes/RequisitosPassword';

function Registro() {
  const navigate = useNavigate();
  const { iniciarSesion, mostrarAviso } = useAuth();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [error, setError] = useState('');
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviarFormulario(event) {
    event.preventDefault();
    setIntentado(true);
    const errorValidacion = validarRegistro({ nombre, correo, password, confirmarPassword });
    if (errorValidacion) { setError(errorValidacion); return; }
    setError('');
    setEnviando(true);
    try {
      const email = correo.trim();
      await registrar({ nombre: nombre.trim(), email, password, confirmarPassword });
      // Cuenta creada: se inicia sesión automáticamente y se entra a la plataforma.
      try {
        const usuario = await iniciarSesion(email, password);
        mostrarAviso(`¡Tu cuenta fue creada exitosamente! Bienvenido/a a Booksy, ${usuario.nombre}.`);
        navigate('/');
        window.scrollTo({ top: 0 });
      } catch {
        navigate('/login', { state: { mensaje: 'Tu cuenta fue creada exitosamente. Inicia sesión para continuar.' } });
      }
    } catch (errorRegistro) {
      setError(mensajeDeError(errorRegistro));
    } finally {
      setEnviando(false);
    }
  }

  return <div className="formulario-auth">
    <h1>Crear cuenta</h1>
    <Form onSubmit={enviarFormulario} noValidate>
      <Form.Group controlId="registro-nombre" className="mb-3"><Form.Label>Nombre</Form.Label>
        <Form.Control value={nombre} onChange={(event) => setNombre(event.target.value)} maxLength={100} autoComplete="name" required isInvalid={intentado && !nombre.trim()} />
        <Form.Control.Feedback type="invalid">Debes ingresar tu nombre.</Form.Control.Feedback>
      </Form.Group>
      <CampoCorreo id="registro-correo" value={correo} onChange={setCorreo} mostrarError={intentado} />
      <CampoPassword id="registro-password" label="Contraseña" value={password} onChange={setPassword} autoComplete="new-password"
        describedBy="requisitos-registro" isValid={passwordSegura(password)}>
        <RequisitosPassword id="requisitos-registro" password={password} />
      </CampoPassword>
      <CampoPassword id="registro-confirmar" label="Confirmar contraseña" value={confirmarPassword} onChange={setConfirmarPassword} autoComplete="new-password"
        describedBy="coinciden-registro"
        isValid={confirmarPassword !== '' && confirmarPassword === password}
        isInvalid={confirmarPassword !== '' && confirmarPassword !== password}>
        <IndicadorCoinciden id="coinciden-registro" password={password} confirmar={confirmarPassword} />
      </CampoPassword>
      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      <Button type="submit" className="w-100" disabled={enviando}>{enviando ? 'Creando cuenta…' : 'Crear cuenta'}</Button>
    </Form>
    <p className="mt-3 text-center">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
  </div>;
}

export default Registro;
