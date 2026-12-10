import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TarjetaProducto from '../src/componentes/TarjetaProducto';
import Productos from '../src/paginas/Productos';
import { obtenerProductos } from './catalogoPrueba';
import CampoPassword from '../src/componentes/CampoPassword';
import RequisitosPassword, { IndicadorCoinciden } from '../src/componentes/RequisitosPassword';
import Registro from '../src/paginas/Registro';

function conRouter(componente) {
  return render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>{componente}</MemoryRouter>);
}

describe('Componentes del catálogo', () => {
  beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
  afterEach(cleanup);

  it('muestra la búsqueda dentro de la barra y filtra por título o autor', () => {
    conRouter(<Productos productos={obtenerProductos()} onAgregar={() => {}} />);
    const buscar = screen.getByPlaceholderText('Buscar por título o autor');
    expect(buscar).toBe(screen.getByRole('searchbox', { name: 'Buscar por título o autor' }));
    expect(screen.getAllByRole('button', { name: 'Añadir al carrito' }).length).toBe(10);
    fireEvent.change(buscar, { target: { value: 'Bolaño' } });
    expect(screen.getAllByRole('button', { name: 'Añadir al carrito' }).length).toBe(1);
    expect(screen.getByText('Roberto Bolaño')).not.toBeNull();
    fireEvent.change(buscar, { target: { value: '  CASA DE CAMPO  ' } });
    expect(screen.getAllByRole('button', { name: 'Añadir al carrito' }).length).toBe(1);
    expect(screen.getByRole('heading', { name: 'Casa de campo' })).not.toBeNull();
    fireEvent.change(buscar, { target: { value: '' } });
    expect(screen.getAllByRole('button', { name: 'Añadir al carrito' }).length).toBe(10);
  });
  it('combina categoría y búsqueda y permite volver a todas las categorías', () => {
    const productos = obtenerProductos();
    conRouter(<Productos productos={productos} onAgregar={() => {}} />);
    const categoria = screen.getByLabelText('Categoría');
    const buscar = screen.getByLabelText('Buscar por título o autor');
    expect(categoria.options.length).toBe(new Set(productos.map((producto) => producto.categoria)).size + 1);
    fireEvent.change(categoria, { target: { value: 'Novela histórica' } });
    expect(screen.getAllByRole('button', { name: 'Añadir al carrito' }).length).toBe(2);
    expect(screen.queryByRole('heading', { name: 'Casa de campo' })).toBeNull();
    fireEvent.change(buscar, { target: { value: 'Allende' } });
    expect(screen.getAllByRole('button', { name: 'Añadir al carrito' }).length).toBe(1);
    expect(screen.getByRole('heading', { name: 'Inés el alma mía' })).not.toBeNull();
    fireEvent.change(buscar, { target: { value: 'Bolaño' } });
    expect(screen.getByRole('alert').textContent).toContain('No hay libros que coincidan');
    expect(screen.queryByRole('button', { name: 'Añadir al carrito' })).toBeNull();
    fireEvent.change(categoria, { target: { value: '' } });
    expect(screen.getByRole('heading', { name: 'Los detectives salvajes' })).not.toBeNull();
    fireEvent.change(buscar, { target: { value: '' } });
    expect(screen.getAllByRole('button', { name: 'Añadir al carrito' }).length).toBe(10);
  });
  it('el botón de la tarjeta llama al callback y confirma junto al libro', () => {
    const agregar = jest.fn();
    const producto = obtenerProductos()[0];
    conRouter(<TarjetaProducto producto={producto} onAgregar={agregar} />);
    fireEvent.click(screen.getByRole('button', { name: 'Añadir al carrito' }));
    expect(agregar).toHaveBeenCalledTimes(1);
    expect(agregar).toHaveBeenCalledWith(producto);
    expect(screen.getByRole('status').textContent).toContain('añadido al carrito');
    expect(screen.getByRole('status').closest('.tarjeta-producto')).not.toBeNull();
  });
});

describe('Formularios de sesión', () => {
  afterEach(cleanup);

  it('pinta cada requisito en rojo y lo pasa a verde cuando se cumple', () => {
    const { rerender } = render(<RequisitosPassword password="" />);
    expect(document.querySelectorAll('.requisitos-password .pendiente').length).toBe(4);
    rerender(<RequisitosPassword password="Abcdefg1" />);
    expect(document.querySelectorAll('.requisitos-password .cumple').length).toBe(3);
    expect(document.querySelector('.requisitos-password .pendiente').textContent).toContain('carácter especial');
    rerender(<RequisitosPassword password="Abcdefg1!" />);
    expect(document.querySelectorAll('.requisitos-password .cumple').length).toBe(4);
  });

  it('indica si las contraseñas coinciden', () => {
    const { rerender, container } = render(<IndicadorCoinciden password="Clave#2024" confirmar="" />);
    expect(container.textContent).toBe('');
    rerender(<IndicadorCoinciden password="Clave#2024" confirmar="Clave#20" />);
    expect(container.querySelector('.pendiente').textContent).toContain('no coinciden');
    rerender(<IndicadorCoinciden password="Clave#2024" confirmar="Clave#2024" />);
    expect(container.querySelector('.cumple').textContent).toContain('coinciden');
  });

  it('el botón del ojo muestra y oculta la contraseña', () => {
    render(<CampoPassword id="p" label="Contraseña" value="secreta" onChange={() => {}} />);
    const campo = screen.getByLabelText('Contraseña', { selector: 'input' });
    expect(campo.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña' }));
    expect(campo.type).toBe('text');
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar contraseña' }));
    expect(campo.type).toBe('password');
  });

  it('el registro no se envía si la contraseña no cumple las reglas', () => {
    conRouter(<Registro />);
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('Correo'), { target: { value: 'ana@gmail.com' } });
    fireEvent.change(screen.getByLabelText('Contraseña', { selector: 'input' }), { target: { value: 'clave123' } });
    fireEvent.change(screen.getByLabelText('Confirmar contraseña', { selector: 'input' }), { target: { value: 'clave123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(screen.getByRole('alert').textContent).toContain('mayúscula');
  });
});
