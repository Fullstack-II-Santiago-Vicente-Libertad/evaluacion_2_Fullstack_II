import { Toast, ToastContainer } from 'react-bootstrap';
import { useAuth } from '../contexto/AuthContext';

// Mensaje flotante que se muestra en cualquier página (ej. "Cuenta creada").
function AvisoGlobal() {
  const { aviso, cerrarAviso } = useAuth();
  return <ToastContainer position="top-center" containerPosition="fixed" className="aviso-global p-3">
    <Toast show={Boolean(aviso)} onClose={cerrarAviso} delay={8000} autohide bg="success">
      <Toast.Header closeLabel="Cerrar aviso"><strong className="me-auto">Booksy</strong></Toast.Header>
      <Toast.Body className="text-white" role="status">{aviso}</Toast.Body>
    </Toast>
  </ToastContainer>;
}

export default AvisoGlobal;
