import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Form } from 'react-bootstrap';
import { recuperarPassword } from '../api/auth';
import { mensajeDeError } from '../api/axiosConfig';
import { passwordSegura, validarRecuperar } from '../datos/validaciones';
import CampoCorreo from '../componentes/CampoCorreo';
import CampoPassword from '../componentes/CampoPassword';
import RequisitosPassword, { IndicadorCoinciden } from '../componentes/RequisitosPassword';

function RecuperarPassword() {
  const navigate = useNavigate();
  const [passwordActual, setPasswordActual] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [error, setError] = useState('');
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviarFormulario(event) {
    event.preventDefault();
    setIntentado(true);
    if (!passwordActual) { setError('Ingresa tu contraseña actual.'); return; }
    const errorValidacion = validarRecuperar({ correo, password, confirmarPassword });
    if (errorValidacion) { setError(errorValidacion); return; }
    setError('');
    setEnviando(true);
    try {
      await recuperarPassword({ email: correo.trim(), passwordActual, password, confirmarPassword });
      navigate('/login', { state: { mensaje: 'Contraseña actualizada. Inicia sesión con tu nueva contraseña.' } });
    } catch (errorRecuperar) {
      setError(mensajeDeError(errorRecuperar));
    } finally {
      setEnviando(false);
    }
  }

  return <div className="formulario-auth">
    <h1>Cambiar contraseña</h1>
    <p>Confirma tu contraseña actual y elige una nueva.</p>
    <Form onSubmit={enviarFormulario} noValidate>
      <CampoCorreo id="recuperar-correo" value={correo} onChange={setCorreo} mostrarError={intentado} />
      <CampoPassword id="actual" label="Contraseña actual" autoComplete="current-password" value={passwordActual} onChange={setPasswordActual} />
      <CampoPassword id="recuperar-password" label="Nueva contraseña" value={password} onChange={setPassword} autoComplete="new-password"
        describedBy="requisitos-recuperar" isValid={passwordSegura(password)}>
        <RequisitosPassword id="requisitos-recuperar" password={password} />
      </CampoPassword>
      <CampoPassword id="recuperar-confirmar" label="Repetir nueva contraseña" value={confirmarPassword} onChange={setConfirmarPassword} autoComplete="new-password"
        describedBy="coinciden-recuperar"
        isValid={confirmarPassword !== '' && confirmarPassword === password}
        isInvalid={confirmarPassword !== '' && confirmarPassword !== password}>
        <IndicadorCoinciden id="coinciden-recuperar" password={password} confirmar={confirmarPassword} />
      </CampoPassword>
      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      <Button type="submit" className="w-100" disabled={enviando}>{enviando ? 'Guardando…' : 'Cambiar contraseña'}</Button>
    </Form>
    <p className="mt-3 text-center"><Link to="/login">Volver a iniciar sesión</Link></p>
  </div>;
}

export default RecuperarPassword;
