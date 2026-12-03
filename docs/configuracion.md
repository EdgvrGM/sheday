# Sheday: qué hace falta para que todo funcione

Lista de lo que se configura **fuera del código** (Supabase, Meta, Cloudflare), en el orden en que hay que hacerlo.
Marca cada casilla al terminar. Última revisión: 3 dic 2026.

> **Cada push a `main` despliega a producción** (Cloudflare Workers Builds).
> Si un paso dice "antes del deploy", hazlo antes de hacer push.

---

## Estado actual

| Pieza | Estado |
|---|---|
| Migraciones 0001 a 0008 | ✅ Aplicadas |
| Login nuevo (celular + código por WhatsApp) | ✅ Plantilla, webhook de estados y flujos probados (§2) |
| Turnstile (anti-bots) | 💤 Listo en el código, apagado |
| Dominio `sheday.mx` | 🟡 Comprado en Akky; pendiente conectarlo a Cloudflare (§4) |

---

## 1. Migraciones de la base de datos

Se ejecutan a mano en Supabase → **SQL Editor**, en orden. Copia el archivo completo y dale *Run*.

- [x] `0001_init.sql`: esquema, RLS, RPC de pedidos y bucket de fotos.
- [x] `0002_fix_role_trigger.sql`: permite asignar el primer admin.
- [x] `0003_phone_login.sql`: celular único por cuenta.
- [x] `0004_phone_auth.sql`: el celular pasa a ser el usuario de Supabase Auth.
- [x] `0005_image_thumbs.sql`: columna `thumb_path` (miniaturas de 480 px).
- [x] `0006_admin_save_product.sql`: RPC `admin_save_product` (guardar producto en una transacción).
- [x] `0007_product_size_guide.sql`: columna `products.size_guide` y `admin_save_product` que la guarda (26 nov 2026).
- [x] `0008_image_colors.sql` (26 nov 2026): columna `product_images.color`, `admin_save_product` que la guarda y `place_order` que guarda en el pedido la foto del color elegido. Se puede ejecutar antes o después del deploy; mientras no se ejecute, los colores de las fotos no se guardan.
- [ ] `0009_security_hardening.sql`: endurece la creación de perfiles, elimina la función de búsqueda por celular, limita largos de texto, optimiza políticas RLS y agrega índices a `order_items`. Ejecutar después de probar Auth (§2).

Para comprobar qué está aplicado:

```sql
select
  exists (select 1 from pg_proc where proname = 'sync_profile_phone')   as "0004",
  exists (select 1 from information_schema.columns
          where table_name = 'product_images' and column_name = 'thumb_path') as "0005",
  exists (select 1 from pg_proc where proname = 'admin_save_product')   as "0006",
  exists (select 1 from information_schema.columns
          where table_name = 'products' and column_name = 'size_guide') as "0007",
  exists (select 1 from information_schema.columns
          where table_name = 'product_images' and column_name = 'color') as "0008";
```

---

## 2. Códigos por WhatsApp (registro, login y recuperar contraseña)

Supabase genera el código y llama a nuestro hook `/api/auth/send-sms`, que lo manda por la API de WhatsApp de Meta.
La configuración y las pruebas de los flujos de autenticación ya se completaron.

### 2.1 Meta (WhatsApp Business)
- [x] Portafolio de negocio y app en [developers.facebook.com](https://developers.facebook.com) con el producto **WhatsApp**.
- [x] Número remitente agregado y verificado: un número **solo para la API** (no puede estar activo en ninguna app de WhatsApp; la "coexistencia" con la app Business solo existe para Tech Providers). Messaging Account ID (WABA): `2122317552504429`.
- [x] Forma de pago en WhatsApp Manager (cada código se cobra).
- [x] Plantilla **`sheday_codigo`**: categoría *Autenticación*, botón **"Copiar código"**, idioma **es_MX**, vencimiento de 10 minutos y período de validez de 10 minutos. Aprobada el 3 dic 2026.
- [x] **Token permanente** del *usuario del sistema* `sheday-api` (caducidad: nunca) con los permisos `whatsapp_business_messaging` y `whatsapp_business_management`.
- [x] **Phone Number ID** (WhatsApp → Configuración de la API): `1567946136391182`.

### 2.2 Webhook de estados de entrega

El envío inicial ya responde `200` en Cloudflare. Este endpoint registra cuándo Meta acepta, envía, entrega o marca como fallido cada mensaje. No registra el código OTP ni el número de la clienta.

- [x] En Cloudflare → Worker `sheday` → Settings → Variables and Secrets, crea los secrets `WHATSAPP_APP_SECRET` y `WHATSAPP_WEBHOOK_VERIFY_TOKEN`.
- [x] En Meta for Developers → tu app → WhatsApp → Configuration → Webhooks, registra `https://sheday.sheday.workers.dev/api/webhooks/whatsapp` como Callback URL y pega el mismo `WHATSAPP_WEBHOOK_VERIFY_TOKEN` como Verify Token.
- [x] Suscríbete al campo `messages` y a la cuenta WABA (`/{WABA-ID}/subscribed_apps`).
- [x] Haz un intento nuevo y confirma `whatsapp-status: delivered` en los logs de Cloudflare.

La App Secret solo se guarda como secret de Cloudflare; no la pongas en `NEXT_PUBLIC_*` ni la compartas. El endpoint valida `X-Hub-Signature-256` antes de aceptar notificaciones.

### 2.3 Cloudflare (Worker `sheday` → Settings → Variables and Secrets, tipo **Secret**)
- [x] `WHATSAPP_TOKEN`: el token permanente.
- [x] `WHATSAPP_PHONE_NUMBER_ID`: el id del número remitente.
- [x] `SEND_SMS_HOOK_SECRET`: lo genera Supabase en el paso 2.4 (empieza con `v1,whsec_`).
- Opcionales (ya tienen valor por defecto): `WHATSAPP_TEMPLATE` (`sheday_codigo`), `WHATSAPP_TEMPLATE_LANG` (`es_MX`) y `WHATSAPP_API_VERSION` (`v23.0`).

### 2.4 Supabase → Authentication
- [x] **Auth Hooks → Send SMS**: tipo HTTPS, URL `https://sheday.sheday.workers.dev/api/auth/send-sms` (luego `https://sheday.mx/...`). Copia el secreto que genera y guárdalo en Cloudflare como `SEND_SMS_HOOK_SECRET`.
- [x] **Providers → Phone**: activado, con **"Enable phone confirmations"**. El proveedor de SMS aparece como Twilio, con sus campos vacíos: no se puede quitar, pero se ignora mientras el hook esté activo.
- [x] **Vencimiento del código (SMS OTP Expiry)**: 600 segundos (venía en 60).
- [x] **Rate Limits**: 30 SMS por hora para toda la tienda (lo demás, por defecto). Cada código cuesta dinero en Meta; súbelo si las clientas empiezan a ver "Demasiados intentos".

### 2.5 Probar
- [x] Registro, inicio de sesión, recuperación de contraseña y cambio de celular.
- Si algo falla: Cloudflare → Worker → **Logs** (busca `send-sms:`) y Supabase → **Logs → Auth**.

### 2.6 Después de probar
- [ ] Ejecuta `0009_security_hardening.sql` en Supabase SQL Editor; esta migración elimina `public.auth_email_for_phone(text)`.
- [ ] Después de desplegar los cambios, borra el secreto `SUPABASE_SECRET_KEY` de Cloudflare: el servidor ya no lo utiliza.

---

## 3. Turnstile (anti-bots), opcional pero recomendado

Evita que un bot pida miles de códigos por WhatsApp (cada uno se cobra). El código ya está listo; sin la llave no hace nada.
**Respeta el orden:** si activas el captcha en Supabase antes de desplegar la llave, nadie podrá entrar.

- [ ] Cloudflare → **Turnstile → Add widget**, modo *Managed*, con los dominios `sheday.sheday.workers.dev`, `localhost` y `sheday.mx`.
- [ ] Cloudflare → Worker → Settings → **Build variables**: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` = la *site key*. También en tu `.env.local`.
- [ ] Haz push y espera a que se despliegue.
- [ ] **Ya desplegado:** Supabase → Authentication → **Attack Protection → Enable Captcha protection → Turnstile**, con la *secret key*.
- [ ] Prueba el login y el registro.

---

## 4. Dominio `sheday.mx` (comprado en Akky)

- [ ] En Cloudflare → **Add a domain**, agrega `sheday.mx` al plan Free y revisa los DNS que importe.
- [ ] Antes de cambiar los *nameservers*, copia a Cloudflare cualquier registro que ya uses, especialmente MX, SPF, DKIM y DMARC si tienes correo con este dominio.
- [ ] Cuando Cloudflare active la zona, copia los dos *nameservers* que te asignó y cámbialos en Akky, en la configuración del dominio. No uses nameservers de ejemplo ni direcciones IP.
- [ ] Espera a que Cloudflare marque la zona como **Active**.
- [ ] Con la zona activa, despliega la configuración de `wrangler.jsonc` para registrar `sheday.mx` y `www.sheday.mx` como Custom Domains; Cloudflare crea los registros DNS y certificados HTTPS. También se pueden agregar desde Worker `sheday` → **Settings → Domains & Routes → Add → Custom Domain**.
- [ ] Crea una **Redirect Rule** para enviar `www.sheday.mx/*` a `https://sheday.mx/$1`.
- [ ] Supabase → Authentication → URL Configuration: Site URL `https://sheday.mx` y Redirect URLs `https://sheday.mx/**`.
- [ ] Supabase → Send SMS hook: cambia la URL a `https://sheday.mx/api/auth/send-sms`.
- [ ] Turnstile: confirma que `sheday.mx` está en los dominios del widget.
- [ ] Comprueba `https://sheday.mx`, `https://www.sheday.mx` y el flujo de recuperación de contraseña; luego, opcionalmente, desactiva la URL de workers.dev.

---

## 5. Antes de abrir la tienda al público

- [ ] Sección 2 completa y probada.
- [ ] Catálogo real cargado y producto de prueba ("Mono pelon") borrado.
- [ ] **Ajustes** del admin: WhatsApp de la tienda, % de anticipo y aviso de entrega.
- [ ] Guarda cada producto una vez en el admin para que se generen las miniaturas de sus fotos (las subidas antes de la 0005 no tienen).
- [ ] Recomendado: sección 3 (Turnstile).
- [ ] Haz un pedido de prueba completo: bolsa → checkout → WhatsApp → cambiar estados en el admin → cancelar.

---

## Referencia: variables de entorno

| Variable | Dónde | Tipo |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `.env.local` y Cloudflare | Build variable |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `.env.local` y Cloudflare | Build variable |
| `NEXT_PUBLIC_SITE_URL` | `.env.local` (`http://localhost:3000`), Cloudflare (`https://sheday.mx`) | Build variable |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | `.env.local` y Cloudflare (opcional) | Build variable |
| `NODE_VERSION=22` | Cloudflare | Build variable |
| `SEND_SMS_HOOK_SECRET` | `.env.local` y Cloudflare | Secret de runtime |
| `WHATSAPP_TOKEN` | `.env.local` y Cloudflare | Secret de runtime |
| `WHATSAPP_PHONE_NUMBER_ID` | `.env.local` y Cloudflare | Secret de runtime |
| `WHATSAPP_APP_SECRET` | `.env.local` y Cloudflare | Secret de runtime |
| `WHATSAPP_WEBHOOK_VERIFY_TOKEN` | `.env.local` y Cloudflare | Secret de runtime |

Las `NEXT_PUBLIC_*` se incrustan al compilar: si las cambias, hay que volver a desplegar.
Plantilla completa en `.env.example`.
