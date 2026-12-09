import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Badge, Button, Container, Nav, NavDropdown, Navbar } from 'react-bootstrap';
import Imagen from './Imagen';
import { useAuth } from '../contexto/AuthContext';

function Navegacion({ cantidad }) {
  const [abierta, setAbierta] = useState(false);
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  function salir() {
    cerrarSesion();
    setAbierta(false);
    navigate('/');
  }
  return (
    <Navbar expand="md" expanded={abierta} onToggle={setAbierta} className="navegacion" aria-label="Navegación principal">
      <Container>
        <Navbar.Brand as={Link} to="/" onClick={() => setAbierta(false)}>
          <Imagen id="logo" src="/assets/logo_booksy.png" alt="Booksy inicio" ancho={80} />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="menu-booksy" label="Abrir o cerrar menú" />
        <Navbar.Collapse id="menu-booksy">
          <Nav className="me-auto" onSelect={() => setAbierta(false)}>
            <Nav.Link as={NavLink} to="/" end>Inicio</Nav.Link>
            <Nav.Link as={NavLink} to="/productos">Catálogo</Nav.Link>
            <Nav.Link as={NavLink} to="/nosotros">Nosotros</Nav.Link>
            <Nav.Link as={NavLink} to="/contacto">Contacto</Nav.Link>
          </Nav>
          <Nav className="align-items-md-center gap-2" onSelect={() => setAbierta(false)}>
            <Nav.Link as={NavLink} to="/carrito">Carrito <Badge bg="dark">{cantidad}</Badge></Nav.Link>
            {usuario
              ? <NavDropdown title={`Hola, ${usuario.nombre}`} id="menu-usuario" align="end">
                <NavDropdown.ItemText className="small text-muted">{usuario.email}</NavDropdown.ItemText>
                <NavDropdown.Divider />
                {usuario.rol === 'ADMIN' && <NavDropdown.Item as={Link} to="/libros/nuevo" onClick={() => setAbierta(false)}>Registrar libro</NavDropdown.Item>}
                <NavDropdown.Item as="button" onClick={salir}>Cerrar sesión</NavDropdown.Item>
              </NavDropdown>
              : <Button as={Link} to="/login" variant="outline-dark" size="sm" onClick={() => setAbierta(false)}>Iniciar sesión</Button>}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Navegacion;
