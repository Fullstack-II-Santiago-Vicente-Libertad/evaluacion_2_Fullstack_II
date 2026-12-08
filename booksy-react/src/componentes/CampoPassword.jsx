import { useState } from 'react';
import { Button, Form, InputGroup } from 'react-bootstrap';

const OjoAbierto = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" /><circle cx="12" cy="12" r="3" />
</svg>;

const OjoTachado = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-5.94" />
  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19" />
  <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" />
</svg>;

// Campo de contraseña con un botón para mostrar u ocultar lo escrito.
function CampoPassword({ id, label, value, onChange, autoComplete, describedBy, isInvalid, isValid, children }) {
  const [visible, setVisible] = useState(false);
  return <Form.Group controlId={id} className="mb-3">
    <Form.Label>{label}</Form.Label>
    <InputGroup hasValidation>
      <Form.Control
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        aria-describedby={describedBy}
        isInvalid={isInvalid}
        isValid={isValid}
        required
      />
      <Button
        variant="outline-secondary"
        className="boton-ver-password"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`}
        aria-pressed={visible}
        title={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {visible ? <OjoTachado /> : <OjoAbierto />}
      </Button>
    </InputGroup>
    {children}
  </Form.Group>;
}

export default CampoPassword;
