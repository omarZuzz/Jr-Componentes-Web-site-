import { useRef, useState, type FormEvent } from 'react';
import { CHILE_REGIONS, QUOTE_SUBJECTS } from '../../data/regions';
import { useSubmitQuote } from '../../lib/hooks/useSubmitQuote';
import { WSP_PHONE } from '../../quote/whatsapp';

export default function QuoteForm() {
  const { state, submit, reset } = useSubmitQuote();
  const [sent, setSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name_role = String(fd.get('nombre') ?? '').trim();
    const email = String(fd.get('email') ?? '').trim();
    const phone = String(fd.get('telefono') ?? '').trim();
    const company = String(fd.get('empresa') ?? '').trim();
    const region = String(fd.get('region') ?? '').trim();
    const city = String(fd.get('ciudad') ?? '').trim();
    const subject = String(fd.get('asunto') ?? '').trim();
    const details = String(fd.get('mensaje') ?? '').trim();
    const website = String(fd.get('website') ?? '');

    const result = await submit({
      source: 'formulario',
      name_role,
      email,
      phone: phone || null,
      company: company || null,
      region: region || null,
      city: city || null,
      subject: subject || null,
      details: details || null,
      website,
      items: [],
    });

    if (result.ok) {
      setSent(true);
      formRef.current?.reset();
    }
  }

  // Al corregir el formulario, limpiamos el error para no quedar atascados.
  const clearError = () => {
    if (state.kind === 'error') reset();
  };

  const submitting = state.kind === 'submitting';
  const errored = state.kind === 'error';

  return (
    <section
      aria-labelledby="form-title"
      className="px-4"
      style={{ padding: 'calc(40 * var(--u)) 16px calc(30 * var(--u))' }}
    >
      <div
        className="jr-form-box box-border mx-auto flex justify-between"
        style={{
          maxWidth: 'calc(1259 * var(--u))',
          minHeight: 'calc(390 * var(--u))',
          background: '#d20f32',
          border: '1px solid rgba(210,15,50,0.65)',
          borderRadius: 'calc(16 * var(--u))',
          padding:
            'calc(47 * var(--u)) calc(71 * var(--u)) calc(40 * var(--u)) calc(75 * var(--u))',
          gap: '32px calc(60 * var(--u))',
        }}
      >
        <div
          className="jr-form-text flex flex-col"
          style={{ width: 'calc(400 * var(--u))' }}
        >
          <div className="font-inter font-bold text-umin-[13/14] text-jr-yellow">
            Déjanos saber tu necesidad
          </div>
          <h2
            id="form-title"
            className="m-0 mt-u-[22] font-antonio font-bold text-umin-[30/42] leading-[1.1] text-white"
          >
            SOLICITA ASESORÍA O
            <br />
            COTIZACIÓN INMEDIATA
          </h2>
          <p
            className="m-0 mt-u-[24] font-inter font-medium text-umin-[13/14] leading-[1.35] text-white"
            style={{
              maxWidth: 'calc(380 * var(--u))',
              minWidth: 'min(100%, 260px)',
            }}
          >
            Ya sea que necesites arriendo de emergencia para una parada de
            planta, compra con stock en Chile o calibrar tus equipos en
            nuestro laboratorio certificado. Déjanos tus datos y un ingeniero
            de aplicación te contactará en minutos con la solución exacta.
          </p>
        </div>

        <form
          ref={formRef}
          className="jr-form-fields flex flex-col"
          style={{
            width: 'calc(652 * var(--u))',
            gap: 'calc(12 * var(--u))',
          }}
          onSubmit={onSubmit}
          onChange={clearError}
          noValidate={false}
        >
          {/* Honeypot: campo oculto que debe quedar vacio. */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
          />

          <div
            className="jr-form-row flex"
            style={{ gap: 'calc(13 * var(--u))' }}
          >
            <div style={{ width: '47%' }}>
              <label htmlFor="f-nombre" className="jr-sr">Nombre</label>
              <input
                id="f-nombre"
                className="jr-in"
                type="text"
                name="nombre"
                placeholder="Nombre"
                autoComplete="name"
                required
              />
            </div>
            <div style={{ width: '53%' }}>
              <label htmlFor="f-tel" className="jr-sr">Teléfono</label>
              <input
                id="f-tel"
                className="jr-in"
                type="tel"
                name="telefono"
                placeholder="Teléfono"
                autoComplete="tel"
                required
              />
            </div>
          </div>

          <div
            className="jr-form-row flex"
            style={{ gap: 'calc(13 * var(--u))' }}
          >
            <div style={{ width: '47%' }}>
              <label htmlFor="f-mail" className="jr-sr">Correo electrónico</label>
              <input
                id="f-mail"
                className="jr-in"
                type="email"
                name="email"
                placeholder="Correo electrónico"
                autoComplete="email"
                required
              />
            </div>
            <div style={{ width: '53%' }}>
              <label htmlFor="f-empresa" className="jr-sr">Empresa</label>
              <input
                id="f-empresa"
                className="jr-in"
                type="text"
                name="empresa"
                placeholder="Empresa"
                autoComplete="organization"
              />
            </div>
          </div>

          <div
            className="jr-form-row flex"
            style={{ gap: 'calc(13 * var(--u))' }}
          >
            <div style={{ width: '33.3333%' }}>
              <label htmlFor="f-region" className="jr-sr">Región</label>
              <select id="f-region" className="jr-in" name="region" defaultValue="">
                <option value="" disabled>Región</option>
                {CHILE_REGIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div style={{ width: '33.3333%' }}>
              <label htmlFor="f-ciudad" className="jr-sr">Ciudad</label>
              <input
                id="f-ciudad"
                className="jr-in"
                type="text"
                name="ciudad"
                placeholder="Ciudad"
                autoComplete="address-level2"
              />
            </div>
            <div style={{ width: '33.3333%' }}>
              <label htmlFor="f-asunto" className="jr-sr">Asunto</label>
              <select id="f-asunto" className="jr-in" name="asunto" defaultValue="">
                <option value="" disabled>Asunto</option>
                {QUOTE_SUBJECTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="f-msg" className="jr-sr">Déjanos tu mensaje</label>
            <textarea
              id="f-msg"
              className="jr-in"
              name="mensaje"
              placeholder="Déjanos tu mensaje"
              rows={3}
              style={{
                paddingTop: 10,
                minHeight: 'calc(68 * var(--u))',
                resize: 'vertical',
              }}
            />
          </div>

          {errored && (
            <div
              role="alert"
              aria-live="assertive"
              className="font-inter text-white flex flex-wrap items-center justify-between gap-3"
              style={{
                background: 'rgba(32,32,32,0.25)',
                border: '1px solid rgba(255,255,255,0.4)',
                borderRadius: 10,
                padding: '10px 14px',
                fontSize: 14,
              }}
            >
              <span>{state.message} Si prefieres, escríbenos por WhatsApp.</span>
              <a
                href={`https://wa.me/${WSP_PHONE}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold underline"
              >
                Abrir WhatsApp
              </a>
            </div>
          )}

          <div
            className="flex flex-wrap items-center justify-end mt-u-[4]"
            style={{ gap: '12px 24px' }}
          >
            {sent && !errored && (
              <span
                role="status"
                aria-live="polite"
                className="font-inter font-bold text-white"
                style={{ fontSize: 15 }}
              >
                ¡Gracias! Un ingeniero te contactará pronto.
              </span>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="box-border flex items-center cursor-pointer font-inter font-bold text-jr-bg"
              style={{
                width: 'calc(312 * var(--u))',
                minWidth: 'min(100%, 240px)',
                minHeight: 'max(48px, calc(54 * var(--u)))',
                gap: 'calc(40 * var(--u))',
                padding: '0 calc(30 * var(--u))',
                background: '#ffd230',
                border: '1px solid #ffd230',
                borderRadius: 8,
                fontSize: 'max(15px, calc(18 * var(--u)))',
                opacity: submitting ? 0.7 : 1,
              }}
            >
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#5b5b5b"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 5l7 7-7 7" />
              </svg>
              {submitting ? 'Enviando…' : 'Enviar formulario'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
