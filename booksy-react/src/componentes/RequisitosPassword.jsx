import { REQUISITOS_PASSWORD } from '../datos/validaciones';

function Requisito({ ok, children }) {
  return <li className={ok ? 'cumple' : 'pendiente'}>
    <span aria-hidden="true">{ok ? '✓' : '✗'}</span> {children}
    <span className="visually-hidden">{ok ? ' (cumplido)' : ' (pendiente)'}</span>
  </li>;
}

// Lista de requisitos que pasa de rojo a verde a medida que el usuario escribe.
function RequisitosPassword({ id, password }) {
  return <ul id={id} className="requisitos-password" aria-live="polite">
    {REQUISITOS_PASSWORD.map((requisito) => <Requisito key={requisito.id} ok={requisito.cumple(password)}>{requisito.texto}</Requisito>)}
  </ul>;
}

// Indicador rojo/verde bajo el campo "confirmar contraseña".
export function IndicadorCoinciden({ id, password, confirmar }) {
  if (!confirmar) return null;
  const ok = password === confirmar;
  return <ul id={id} className="requisitos-password" aria-live="polite">
    <Requisito ok={ok}>{ok ? 'Las contraseñas coinciden' : 'Las contraseñas no coinciden'}</Requisito>
  </ul>;
}

export default RequisitosPassword;
