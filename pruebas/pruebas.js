/**
 * Pruebas funcionales del modulo de Gestion de Residentes de ResiGest.
 * Recorre la aplicacion real en el navegador, toma los pantallazos, graba el video
 * y genera el documento Word con los resultados obtenidos en esta ejecucion.
 *
 * Requisitos: MariaDB (XAMPP) encendido y la aplicacion corriendo en http://localhost:8080
 *
 * @author Edwar Stiven Diaz Torres
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright-core');
const { BASE, HISTORIAS, VALIDACIONES } = require('./casos');
const generarDocumento = require('./documento');
const empaquetar = require('./empaquetar');

const URL = process.env.APP_URL || 'http://localhost:8080';
const PROYECTO = path.resolve(__dirname, '..');
const NOMBRE = 'EDWAR_DIAZ_AA3_EV02';
const SALIDA = path.resolve(PROYECTO, '..', NOMBRE);
const CAPTURAS = path.join(__dirname, 'resultados');
const PAUSA = Number(process.env.PAUSA || 1600);

const resultados = [];   // { hu, id, titulo, tipo, entrada, esperado, obtenido, ok, imagenes: [] }

/** Agrega la columna fecha_ingreso si la base todavia no la tiene (no borra datos). */
async function actualizarBaseDeDatos() {
  if (process.env.SIN_BD) return;
  const mariadb = require('mariadb');
  const conexion = await mariadb.createConnection({
    host: '127.0.0.1', port: Number(process.env.DB_PORT || 3306), user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '', database: 'resigest',
  });
  try {
    await conexion.query("ALTER TABLE residente ADD COLUMN IF NOT EXISTS fecha_ingreso DATE NOT NULL DEFAULT '2026-01-15' AFTER estado");
  } finally {
    await conexion.end();
  }
}

async function abrirNavegador() {
  const opciones = { headless: !!process.env.HEADLESS };
  for (const channel of ['msedge', 'chrome', undefined]) {
    try {
      return await chromium.launch({ ...opciones, channel });
    } catch (error) {
      if (!channel) throw error;
    }
  }
}

(async () => {
  await actualizarBaseDeDatos();
  fs.rmSync(CAPTURAS, { recursive: true, force: true });
  fs.rmSync(SALIDA, { recursive: true, force: true });
  fs.mkdirSync(CAPTURAS, { recursive: true });
  fs.mkdirSync(SALIDA, { recursive: true });

  const navegador = await abrirNavegador();
  const contexto = await navegador.newContext({
    viewport: { width: 1280, height: 720 }, locale: 'es-CO', colorScheme: 'light',
    recordVideo: { dir: path.join(CAPTURAS, 'video'), size: { width: 1280, height: 720 } },
  });
  const page = await contexto.newPage();
  page.setDefaultTimeout(15000);
  const video = page.video();

  const esperar = (ms = PAUSA) => page.waitForTimeout(ms);

  /** Rotulo en la parte inferior para que el video se entienda sin audio. */
  async function rotulo(texto) {
    await page.evaluate((t) => {
      let caja = document.getElementById('rotulo-prueba');
      if (!caja) {
        caja = document.createElement('div');
        caja.id = 'rotulo-prueba';
        caja.style.cssText = 'position:fixed;left:0;right:0;bottom:0;padding:12px 24px;background:#1b3a57;color:#fff;font:600 18px Arial;text-align:center;z-index:9999;border-top:4px solid #f28c28';
        document.body.appendChild(caja);
      }
      caja.textContent = t;
    }, texto);
  }

  async function capturar(nombre) {
    const archivo = path.join(CAPTURAS, `${nombre}.png`);
    await page.screenshot({ path: archivo, fullPage: true, style: '#rotulo-prueba{display:none!important}' });
    return archivo;
  }

  async function ir(ruta) {
    const respuesta = await page.goto(URL + ruta);
    if (!respuesta || !respuesta.ok()) {
      throw new Error(`La aplicación respondió con error en ${ruta}. Revise la consola de Spring Boot.`);
    }
  }

  async function llenar(datos) {
    for (const [campo, valor] of Object.entries(datos)) {
      const control = page.locator(`#${campo}`);
      if ((await control.evaluate((el) => el.tagName)) === 'SELECT') await control.selectOption(valor);
      else await control.fill(valor);
    }
  }

  async function enviar() {
    await page.locator('form.form-card button[type=submit]').scrollIntoViewIfNeeded();
    await Promise.all([page.waitForNavigation(), page.locator('form.form-card button[type=submit]').click()]);
  }

  async function mensajeDeExito() {
    const alerta = page.locator('.alert-success');
    return (await alerta.count()) ? (await alerta.innerText()).trim() : '';
  }

  async function buscar(texto) {
    await ir('/residentes');
    await page.fill('input[name=buscar]', texto);
    await Promise.all([page.waitForNavigation(), page.locator('form.search button[type=submit]').click()]);
  }

  const filas = () => page.locator('tbody tr:has(.actions)');
  const filaDe = (documento) => filas().filter({ hasText: `CC ${documento}` });

  /** Elimina el residente de prueba si quedo de una ejecucion anterior. */
  async function limpiar(documento) {
    await buscar(documento);
    if (await filaDe(documento).count()) {
      page.once('dialog', (d) => d.accept());
      await Promise.all([page.waitForNavigation(), filaDe(documento).locator('.btn-delete').click()]);
    }
  }

  function anotar(resultado) {
    resultados.push(resultado);
    console.log(`${resultado.ok ? 'OK    ' : 'FALLÓ '} ${resultado.id}  ${resultado.titulo}${resultado.ok ? '' : `  ->  ${resultado.obtenido}`}`);
  }

  try {
    await ir('/residentes/nuevo');
    if (!(await page.locator('#admissionDate').count())) {
      throw new Error('La aplicación que está corriendo es la versión anterior. Deténgala y vuelva a ejecutar ResigestApplication desde la carpeta nueva.');
    }
    await limpiar(BASE.documentNumber);

    // ---------- HU-01 Consultar ----------
    await ir('/residentes');
    await rotulo('HU-01 · Consultar residentes y resumen');
    await esperar();
    const totalInicial = Number(await page.locator('.card-value').first().innerText());
    anotar({ hu: 'HU-01', id: 'CP-01', titulo: 'Consultar la lista de residentes', tipo: 'Funcional', entrada: 'Ingresar a /residentes',
      esperado: 'La cantidad de filas coincide con la tarjeta Total', obtenido: `Total: ${totalInicial}; filas: ${await filas().count()}`,
      ok: totalInicial === (await filas().count()), imagenes: [await capturar('CP-01')] });

    // ---------- HU-02 Registrar ----------
    await page.locator('a[href$="/residentes/nuevo"]').click();
    await page.locator('#documentType').waitFor();
    await rotulo('HU-02 · Registrar residente');
    const vacio = await capturar('CP-02a');
    await llenar(BASE);
    await esperar();
    const lleno = await capturar('CP-02b');
    await enviar();
    await rotulo('HU-02 · Residente registrado');
    await esperar();
    let mensaje = await mensajeDeExito();
    anotar({ hu: 'HU-02', id: 'CP-02', titulo: 'Registrar un residente con datos válidos', tipo: 'Funcional',
      entrada: `CC ${BASE.documentNumber}, ${BASE.firstName} ${BASE.lastName}, torre ${BASE.towerNumber} apto ${BASE.apartmentNumber}`,
      esperado: 'Mensaje "registrado correctamente"', obtenido: mensaje || 'No se mostró el mensaje',
      ok: mensaje.includes('registrado correctamente') && (await filaDe(BASE.documentNumber).count()) === 1,
      imagenes: [vacio, lleno, await capturar('CP-02c')] });

    // ---------- HU-03 Buscar ----------
    const busquedas = [
      ['CP-03', 'Buscar por nombre en minúsculas', 'andrés felipe', true],
      ['CP-04', 'Buscar por número de documento', BASE.documentNumber, true],
      ['CP-05', 'Buscar un texto sin coincidencias', 'zzzz', false],
      ['CP-06', 'Buscar con caracteres especiales (inyección SQL)', "' OR 1=1 --", false],
    ];
    for (const [id, titulo, texto, debeEncontrar] of busquedas) {
      await buscar(texto);
      await rotulo(`HU-03 · ${titulo}: ${texto}`);
      await esperar();
      const cantidad = await filas().count();
      const ok = debeEncontrar ? (await filaDe(BASE.documentNumber).count()) === 1 : cantidad === 0;
      anotar({ hu: 'HU-03', id, titulo, tipo: id === 'CP-06' ? 'Caracteres especiales' : 'Funcional', entrada: texto,
        esperado: debeEncontrar ? 'Aparece el residente buscado' : 'No aparece ningún residente',
        obtenido: `${cantidad} resultado(s)`, ok, imagenes: [await capturar(id)] });
    }

    // ---------- HU-04 Actualizar ----------
    await buscar(BASE.documentNumber);
    await Promise.all([page.waitForNavigation(), filaDe(BASE.documentNumber).locator('.btn-edit').click()]);
    await rotulo('HU-04 · Actualizar residente: datos actuales');
    await esperar();
    const antes = await capturar('CP-07a');
    await llenar({ phone: '3209998877', apartmentNumber: '404', residentType: 'ARRENDATARIO', status: 'INACTIVO' });
    await rotulo('HU-04 · Se cambia celular, apartamento, tipo y estado');
    await esperar();
    const cambios = await capturar('CP-07b');
    await enviar();
    await esperar();
    mensaje = await mensajeDeExito();
    const textoFila = (await filaDe(BASE.documentNumber).count()) ? await filaDe(BASE.documentNumber).innerText() : '';
    anotar({ hu: 'HU-04', id: 'CP-07', titulo: 'Actualizar los datos de un residente', tipo: 'Funcional',
      entrada: 'Celular 3209998877, apto 404, Arrendatario, Inactivo', esperado: 'Mensaje "actualizado correctamente" y cambios en la lista',
      obtenido: mensaje || 'No se mostró el mensaje',
      ok: mensaje.includes('actualizado correctamente') && ['3209998877', '404', 'ARRENDATARIO', 'Inactivo'].every((v) => textoFila.includes(v)),
      imagenes: [antes, cambios, await capturar('CP-07c')] });

    // ---------- HU-05 Validaciones ----------
    for (const caso of VALIDACIONES) {
      await ir('/residentes/nuevo');
      await rotulo(`HU-05 · ${caso.id} ${caso.titulo}`);
      // Un documento distinto evita que el caso falle por duplicado; CP-V15 usa el repetido a proposito
      const documento = caso.id === 'CP-V15' ? BASE.documentNumber : '1087654321';
      await llenar({ ...BASE, documentNumber: documento, ...caso.datos });
      await esperar(PAUSA / 2);
      await enviar();
      await rotulo(`HU-05 · ${caso.id} ${caso.titulo}`);
      const obtenidos = [];
      let ok = true;
      for (const [campo, texto] of Object.entries(caso.errores)) {
        const error = page.locator(`#${campo} ~ small.field-error`);
        const visto = (await error.count()) ? (await error.innerText()).replace(/\s+/g, ' ').trim() : '';
        if (visto) obtenidos.push(visto);
        if (!visto.includes(texto)) ok = false;
      }
      await esperar();
      anotar({ hu: 'HU-05', id: caso.id, titulo: caso.titulo, tipo: caso.tipo, entrada: caso.entrada,
        esperado: 'El sistema rechaza el dato y muestra el error en el campo',
        obtenido: [...new Set(obtenidos)].join(' / ') || (await mensajeDeExito()) || 'Sin mensaje de error',
        ok, imagenes: [await capturar(caso.id)] });
      if (!ok && documento !== BASE.documentNumber) await limpiar(documento);
    }

    // Longitud maxima: el campo no deja escribir mas de lo que admite la base de datos
    await ir('/residentes/nuevo');
    await rotulo('HU-05 · Longitud máxima de los campos');
    await page.locator('#firstName').pressSequentially('A'.repeat(70), { delay: 10 });
    await page.locator('#phone').pressSequentially('3'.repeat(15), { delay: 30 });
    await page.locator('#apartmentNumber').pressSequentially('12345', { delay: 60 });
    await esperar();
    const largos = [];
    for (const campo of ['firstName', 'phone', 'apartmentNumber']) largos.push((await page.inputValue(`#${campo}`)).length);
    anotar({ hu: 'HU-05', id: 'CP-V16', titulo: 'Longitud máxima de los campos', tipo: 'Longitudes',
      entrada: 'Escribir 70 letras en Nombres, 15 dígitos en Celular y 5 en Apartamento',
      esperado: 'Solo admite 60, 10 y 3 caracteres', obtenido: `Quedaron ${largos.join(', ')} caracteres`,
      ok: largos.join() === '60,10,3', imagenes: [await capturar('CP-V16')] });

    // ---------- HU-06 Eliminar ----------
    for (const [id, titulo, aceptar] of [['CP-08', 'Cancelar la eliminación', false], ['CP-09', 'Confirmar la eliminación', true]]) {
      await buscar(BASE.documentNumber);
      await rotulo(`HU-06 · ${titulo} (se muestra un cuadro de confirmación)`);
      await esperar();
      const previa = await capturar(`${id}a`);
      let pregunta = '';
      page.once('dialog', async (d) => {
        pregunta = d.message();
        await (aceptar ? d.accept() : d.dismiss());
      });
      const boton = filaDe(BASE.documentNumber).locator('.btn-delete');
      if (aceptar) await Promise.all([page.waitForNavigation(), boton.click()]);
      else await boton.click();
      await esperar();
      await rotulo(`HU-06 · Confirmación: "${pregunta}" → ${aceptar ? 'Aceptar' : 'Cancelar'}`);
      await esperar();
      mensaje = aceptar ? await mensajeDeExito() : '';
      const posterior = await capturar(`${id}b`);
      const quedan = await filaDe(BASE.documentNumber).count();
      anotar({ hu: 'HU-06', id, titulo, tipo: 'Funcional', entrada: `Botón Eliminar y ${aceptar ? 'Aceptar' : 'Cancelar'}`,
        esperado: aceptar ? 'El registro se elimina' : 'El registro se conserva',
        obtenido: `Preguntó: "${pregunta}". ${aceptar ? mensaje : 'El registro sigue en la lista'}`,
        ok: pregunta.includes('Seguro') && quedan === (aceptar ? 0 : 1), imagenes: [previa, posterior] });
    }

    await ir('/residentes');
    const aprobados = resultados.filter((r) => r.ok).length;
    await rotulo(`Fin de las pruebas · ${aprobados} de ${resultados.length} casos aprobados`);
    await esperar(3000);
  } finally {
    await contexto.close();
    await navegador.close();
  }

  // El navegador graba en WebM; se convierte a MP4 para que abra en cualquier equipo
  const webm = await video.path();
  execFileSync(require('ffmpeg-static'), ['-y', '-i', webm, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    path.join(SALIDA, `Video_${NOMBRE}.mp4`)], { stdio: 'ignore' });

  await generarDocumento(resultados, HISTORIAS, path.join(SALIDA, `${NOMBRE}.docx`), PROYECTO);
  empaquetar(PROYECTO, SALIDA);

  const fallidos = resultados.filter((r) => !r.ok);
  console.log(`\n${resultados.length - fallidos.length} de ${resultados.length} casos aprobados.`);
  if (fallidos.length) console.log('REVISE los casos que fallaron antes de entregar.');
  console.log(`Entrega lista: ${SALIDA}.zip`);
})().catch((error) => {
  console.error(`\nNo se pudieron ejecutar las pruebas: ${error.message}`);
  process.exit(1);
});
