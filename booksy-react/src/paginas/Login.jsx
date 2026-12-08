import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Form } from 'react-bootstrap';
import { useAuth } from '../contexto/AuthContext';
import { mensajeDeError } from '../api/axiosConfig';
import { validarLogin } from '../datos/validaciones';
import CampoCorreo from '../componentes/CampoCorreo';
import CampoPassword from '../componentes/CampoPassword';

function Login() {
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();
  // Recuperar contraseña redirige aquí con un mensaje de éxito.
  const avisoPrevio = useLocation().state?.mensaje;
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviarFormulario(event) {
    event.preventDefault();
    setIntentado(true);
    // En el login no se exigen las reglas de contraseña segura:
    // los usuarios creados antes de las reglas deben poder seguir entrando.
    const errorValidacion = validarLogin({ correo, password });
    if (errorValidacion) { setError(errorValidacion); return; }
    setError('');
    setEnviando(true);
    try {
      await iniciarSesion(correo.trim(), password);
      navigate('/');
      window.scrollTo({ top: 0 });
    } catch (errorLogin) {
      setError(mensajeDeError(errorLogin));
    } finally {
      setEnviando(false);
    }
  }

  return <div className="formulario-auth">
    <h1>Iniciar sesión</h1>
    {avisoPrevio && !error && <Alert variant="success" role="status">{avisoPrevio}</Alert>}
    <Form onSubmit={enviarFormulario} noValidate>
      <CampoCorreo id="login-correo" value={correo} onChange={setCorreo} mostrarError={intentado} />
      <CampoPassword id="login-password" label="Contraseña" value={password} onChange={setPassword} autoComplete="current-password" />
      <div className="text-end mb-3"><Link to="/recuperar-password">¿Olvidaste tu contraseña?</Link></div>
      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      <Button type="submit" className="w-100" disabled={enviando}>{enviando ? 'Ingresando…' : 'Iniciar sesión'}</Button>
    </Form>
    <p className="mt-3 text-center">¿No tienes cuenta? <Link to="/registro">Crear cuenta</Link></p>
  </div>;
}

export default Login;
