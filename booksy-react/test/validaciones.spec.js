import { REQUISITOS_PASSWORD, correoValido, passwordSegura, telefonoValido, validarContacto, validarEnvio, validarLogin, validarRecuperar, validarRegistro, validarLibroNuevo } from '../src/datos/validaciones';

const datos = { nombre: 'Ana Pérez', telefono: '+56 9 1234 5678', correo: 'ana@gmail.com', motivo: 'Consulta por un libro' };

describe('Validaciones de formularios', () => {
  it('valida el contacto y rechaza campos vacíos o dominios falsos', () => {
    expect(validarContacto(datos)).toBe('');
    expect(validarContacto({ ...datos, correo: ' ANA@DUOCUC.CL ' })).toBe('');
    expect(validarContacto({ ...datos, nombre: '   ' })).toContain('nombre');
    expect(validarContacto({ ...datos, motivo: '   ' })).toContain('motivo');
    expect(validarContacto({ ...datos, correo: 'ana@gmail.com.ejemplo.net' })).toContain('correo');
  });
  it('acepta correos y celulares válidos y rechaza formatos incompletos', () => {
    expect(correoValido('ana@gmail.com')).toBeTrue();
    expect(correoValido('@gmail.com')).toBeFalse();
    expect(telefonoValido('+56 9 1234 5678')).toBeTrue();
    expect(telefonoValido('912345678')).toBeTrue();
    expect(telefonoValido('abc')).toBeFalse();
    expect(telefonoValido('123')).toBeFalse();
  });
  it('exige dirección y comuna para despacho y permite retiro sin dirección', () => {
    const cliente = { ...datos, direccion: '', comuna: '', entrega: 'despacho' };
    expect(validarEnvio(cliente)).toContain('dirección');
    expect(validarEnvio({ ...cliente, direccion: 'Calle Uno' })).toContain('comuna');
    expect(validarEnvio({ ...cliente, direccion: 'Calle Uno', comuna: 'Santiago' })).toBe('');
    expect(validarEnvio({ ...cliente, entrega: 'retiro' })).toBe('');
  });
  it('valida el login con correo y contraseña', () => {
    expect(validarLogin({ correo: 'ana@gmail.com', password: '1234' })).toBe('');
    expect(validarLogin({ correo: 'ana', password: '1234' })).toContain('correo');
    expect(validarLogin({ correo: 'ana@gmail.com', password: '' })).toContain('contraseña');
  });
  it('valida el registro: nombre, correo, reglas y coincidencia de contraseñas', () => {
    const registro = { nombre: 'Ana', correo: 'ana@gmail.com', password: 'Clave#2024', confirmarPassword: 'Clave#2024' };
    expect(validarRegistro(registro)).toBe('');
    expect(validarRegistro({ ...registro, nombre: '  ' })).toContain('nombre');
    expect(validarRegistro({ ...registro, correo: 'x@' })).toContain('correo');
    expect(validarRegistro({ ...registro, password: 'Ab#1', confirmarPassword: 'Ab#1' })).toContain('8 caracteres');
    expect(validarRegistro({ ...registro, confirmarPassword: 'Clave#2025' })).toContain('no coinciden');
  });
  it('exige 8 caracteres, una mayúscula, un número y un carácter especial', () => {
    expect(passwordSegura('Clave#2024')).toBeTrue();
    expect(passwordSegura('Ñandú#2024')).toBeTrue();
    expect(passwordSegura('Ab#1')).toBeFalse();
    expect(passwordSegura('clave#2024')).toBeFalse();
    expect(passwordSegura('Clave#clave')).toBeFalse();
    expect(passwordSegura('Clave2024')).toBeFalse();
    expect(passwordSegura('Clave 2024')).toBeFalse();
    const cumplidas = (password) => REQUISITOS_PASSWORD.filter((requisito) => requisito.cumple(password)).map((requisito) => requisito.id);
    expect(cumplidas('')).toEqual([]);
    expect(cumplidas('abcdefgh')).toEqual(['largo']);
    expect(cumplidas('Abcdefg1')).toEqual(['largo', 'mayuscula', 'numero']);
  });
  it('acepta solo correos con formato usuario@dominio.ext', () => {
    ['ana@gmail.com', 'ana.perez@duocuc.cl', 'ana_p+libros@mail.empresa.cl', ' ana@gmail.com '].forEach((correo) => expect(correoValido(correo)).withContext(correo).toBeTrue());
    ['ana', 'ana@', 'ana@gmail', 'ana@gmail.c', 'ana@@gmail.com', 'ana perez@gmail.com', '.ana@gmail.com', 'ana.@gmail.com',
      'ana..perez@gmail.com', 'ana@-gmail.com', 'ana@gmail-.com', 'ana@gmail..com', 'ana@gmail.com1', `${'a'.repeat(96)}@x.cl`]
      .forEach((correo) => expect(correoValido(correo)).withContext(correo).toBeFalse());
  });
  it('valida la recuperación de contraseña', () => {
    const datos = { correo: 'ana@gmail.com', password: 'Nueva#2024', confirmarPassword: 'Nueva#2024' };
    expect(validarRecuperar(datos)).toBe('');
    expect(validarRecuperar({ ...datos, correo: '' })).toContain('correo');
    expect(validarRecuperar({ ...datos, password: 'nueva2024', confirmarPassword: 'nueva2024' })).toContain('mayúscula');
    expect(validarRecuperar({ ...datos, confirmarPassword: 'Nueva#2025' })).toContain('no coinciden');
  });
  it('el login no exige las reglas de contraseña segura (usuarios antiguos)', () => {
    expect(validarLogin({ correo: 'admin@booksyspa.cl', password: 'admin1234' })).toBe('');
  });
});

describe('Validación de Registrar libro', () => {
  const base = {
    libro: { titulo: 'Libro', isbn: '978-0-00-000000-1', precio: '1000', stock: '5', fechaPublicacion: '', descripcion: '', portada: { type: 'image/jpeg', size: 2048 } },
    idAutor: '1', autorNuevo: { nombre: '', apellido: '' },
    idCategoria: '3', categoriaNueva: { nombre: '' },
  };
  const con = (cambios) => ({ ...base, ...cambios, libro: { ...base.libro, ...cambios.libro } });

  it('acepta un libro completo con autor y categoría existentes', () => {
    expect(validarLibroNuevo(base)).toBe('');
  });
  it('exige título, ISBN y precio mayor que 0', () => {
    expect(validarLibroNuevo(con({ libro: { titulo: ' ' } }))).toContain('título');
    expect(validarLibroNuevo(con({ libro: { isbn: '' } }))).toContain('ISBN');
    expect(validarLibroNuevo(con({ libro: { isbn: 'abc' } }))).toContain('ISBN');
    expect(validarLibroNuevo(con({ libro: { precio: '0' } }))).toContain('precio');
    expect(validarLibroNuevo(con({ libro: { precio: '' } }))).toContain('precio');
  });
  it('acepta ISBN de 13 o 10 dígitos, con o sin guiones', () => {
    expect(validarLibroNuevo(con({ libro: { isbn: '9789561234567' } }))).toBe('');
    expect(validarLibroNuevo(con({ libro: { isbn: '978-956-12-3456-7' } }))).toBe('');
    expect(validarLibroNuevo(con({ libro: { isbn: '0-306-40615-X' } }))).toBe('');
    expect(validarLibroNuevo(con({ libro: { isbn: '978-956-12-345' } }))).toContain('13 dígitos');
    expect(validarLibroNuevo(con({ libro: { isbn: '97895612345678' } }))).toContain('13 dígitos');
    expect(validarLibroNuevo(con({ libro: { isbn: '978X561234567' } }))).toContain('13 dígitos');
  });
  it('exige stock entero y una portada de imagen de hasta 5 MB', () => {
    expect(validarLibroNuevo(con({ libro: { stock: '' } }))).toContain('stock');
    expect(validarLibroNuevo(con({ libro: { stock: '-1' } }))).toContain('stock');
    expect(validarLibroNuevo(con({ libro: { stock: '2.5' } }))).toContain('stock');
    expect(validarLibroNuevo(con({ libro: { stock: '0' } }))).toBe('');
    expect(validarLibroNuevo(con({ libro: { portada: null } }))).toContain('portada');
    expect(validarLibroNuevo(con({ libro: { portada: { type: 'application/pdf', size: 10 } } }))).toContain('JPG');
    expect(validarLibroNuevo(con({ libro: { portada: { type: 'image/png', size: 6 * 1024 * 1024 } } }))).toContain('5 MB');
  });
  it('exige nombre y apellido si el autor es nuevo, y nombre si la categoría es nueva', () => {
    expect(validarLibroNuevo(con({ idAutor: '' }))).toContain('autor');
    expect(validarLibroNuevo(con({ idAutor: 'nuevo', autorNuevo: { nombre: 'Ana', apellido: '' } }))).toContain('apellido');
    expect(validarLibroNuevo(con({ idAutor: 'nuevo', autorNuevo: { nombre: 'Ana', apellido: 'Pérez' } }))).toBe('');
    expect(validarLibroNuevo(con({ idCategoria: 'nuevo', categoriaNueva: { nombre: ' ' } }))).toContain('categoría');
  });
});
