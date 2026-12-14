/** Genera el documento Word de la evidencia con los resultados de la ejecucion. */
const fs = require('fs');
const { execSync } = require('child_process');
const d = require('docx');

const FUENTE = 'Times New Roman';
const AZUL = '1B3A57';
const borde = { style: d.BorderStyle.SINGLE, size: 4, color: '000000' };
const bordes = { top: borde, bottom: borde, left: borde, right: borde };

const p = (texto, extra = {}) => new d.Paragraph({ alignment: d.AlignmentType.JUSTIFIED, spacing: { after: 140, line: 300 }, ...extra, children: [new d.TextRun(texto)] });
const centro = (texto, bold, size = 24, after = 200) => new d.Paragraph({ alignment: d.AlignmentType.CENTER, spacing: { after }, children: [new d.TextRun({ text: texto, bold, size })] });
const h1 = (texto, salto = true) => new d.Paragraph({ text: texto, heading: d.HeadingLevel.HEADING_1, pageBreakBefore: salto });
const h2 = (texto, salto = false) => new d.Paragraph({ text: texto, heading: d.HeadingLevel.HEADING_2, pageBreakBefore: salto });
const h3 = (texto) => new d.Paragraph({ text: texto, heading: d.HeadingLevel.HEADING_3 });
const vineta = (texto) => new d.Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children: [new d.TextRun(texto)] });

function tabla(anchos, filas, tam = 20) {
  return new d.Table({
    width: { size: anchos.reduce((a, b) => a + b, 0), type: d.WidthType.DXA },
    columnWidths: anchos,
    rows: filas.map((fila, i) => new d.TableRow({
      tableHeader: i === 0, cantSplit: true,
      children: fila.map((celda, j) => new d.TableCell({
        borders: bordes, width: { size: anchos[j], type: d.WidthType.DXA }, margins: { top: 60, bottom: 60, left: 90, right: 90 },
        children: [new d.Paragraph({ children: [new d.TextRun({ text: String(celda), bold: i === 0, size: tam })] })],
      })),
    })),
  });
}

/** Imagen ajustada al ancho de la pagina; el tamano se lee del encabezado PNG. */
function imagen(archivo) {
  const datos = fs.readFileSync(archivo);
  const ancho = datos.readUInt32BE(16);
  const alto = datos.readUInt32BE(20);
  const escala = Math.min(520 / ancho, 300 / alto);
  return new d.Paragraph({
    alignment: d.AlignmentType.CENTER, spacing: { after: 80 }, keepNext: true,
    children: [new d.ImageRun({ type: 'png', data: datos, transformation: { width: Math.round(ancho * escala), height: Math.round(alto * escala) },
      outline: { type: 'solidFill', solidFillType: 'rgb', value: 'BFBFBF', width: 6350 } })],
  });
}

function historialGit(proyecto) {
  try {
    return execSync('git log --pretty=format:%h%x09%ad%x09%s --date=short', { cwd: proyecto }).toString().trim().split('\n').map((l) => l.split('\t'));
  } catch {
    return [];
  }
}

module.exports = async function generarDocumento(resultados, historias, destino, proyecto) {
  const aprobados = resultados.filter((r) => r.ok).length;
  const fecha = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });

  const portada = [
    centro('SERVICIO NACIONAL DE APRENDIZAJE – SENA', true, 28),
    centro('Regional Huila · Centro de Gestión y Desarrollo Sostenible Surcolombiano (Pitalito)', false, 24, 1200),
    centro('Evidencia GA7-220501096-AA3-EV02', true, 28),
    centro('Módulos de software stand-alone, web y móvil codificados y probados', false, 28, 1200),
    centro('Programa: Tecnología en Análisis y Desarrollo de Software (ADSO)'),
    centro('Proyecto: ResiGest – Módulo de Gestión de Residentes', false, 24, 1200),
    centro('Aprendiz: Edwar Stiven Diaz Torres', true),
    centro('Ficha: 3389005'),
    centro('Instructor: Manuel Dussan', false, 24, 1600),
    centro(`Pitalito, ${fecha}`),
  ];

  const cuerpo = [
    h1('Introducción'),
    p('Este documento presenta las pruebas del módulo de Gestión de Residentes de ResiGest, un sistema web para la administración de un conjunto residencial de 17 torres y 272 apartamentos. El módulo fue codificado en la evidencia GA7-220501096-AA3-EV01 con Java 21, Spring Boot, Hibernate, Thymeleaf y MariaDB.'),
    p('Las pruebas se organizan por historias de usuario. Cada una se describe con sus criterios de aceptación y a continuación se muestran los pantallazos de la interfaz obtenidos al ejecutar sus casos de prueba. Las validaciones cubren campos obligatorios, textos, números, fechas, caracteres especiales, longitudes y registros duplicados.'),
    h1('Objetivo', false),
    p('Verificar que el módulo de Gestión de Residentes cumple los requisitos definidos en sus historias de usuario y que rechaza los datos que no son válidos.'),
    h2('Objetivos específicos'),
    vineta('Probar el registro, la consulta, la búsqueda, la actualización y la eliminación de residentes.'),
    vineta('Comprobar las validaciones de fechas, números, textos, caracteres especiales y longitudes.'),
    vineta('Registrar el resultado obtenido en cada caso de prueba.'),
    vineta('Controlar los cambios del código con Git y GitHub.'),
    h1('Ambiente y método de pruebas'),
    p('Se realizaron pruebas funcionales de caja negra sobre la aplicación en ejecución local (http://localhost:8080). Los casos se automatizaron con Playwright sobre Node.js (carpeta pruebas del proyecto), que interactúa con la interfaz como lo haría un usuario, toma los pantallazos y graba el video.'),
    p('Ajustes realizados antes de probar (versión 1.1.0): se agregó el campo Fecha de ingreso con sus validaciones, se restringieron nombres y apellidos a letras, se definió la longitud del documento según su tipo y se reforzó la validación del correo.'),
    h2('Reglas de validación'),
    tabla([2600, 6760], [
      ['Campo', 'Regla'],
      ['Tipo de documento', 'Obligatorio: CC, CE, TI o PA'],
      ['Número de documento', 'Obligatorio y único. CC: 6 a 10 dígitos; TI: 10 u 11 dígitos; CE y PA: 6 a 12 letras o números'],
      ['Nombres y apellidos', 'Obligatorios, de 2 a 60 caracteres; solo letras, espacios, apóstrofo y guion'],
      ['Celular', 'Obligatorio: 10 dígitos que empiecen por 3'],
      ['Correo', 'Opcional: usuario@dominio.extensión, máximo 100 caracteres'],
      ['Fecha de ingreso', 'Obligatoria; desde el 01/01/2000 y no posterior al día actual'],
      ['Torre y apartamento', 'Obligatorios: torre 1 a 17; apartamento 101 a 404'],
    ]),
  ];

  Object.entries(historias).forEach(([codigo, [nombre, historia, criterios]]) => {
    const casos = resultados.filter((r) => r.hu === codigo);
    cuerpo.push(h1(`${codigo}. ${nombre}`, codigo === 'HU-01'), p(historia, { keepNext: true }), h3('Criterios de aceptación'), ...criterios.map(vineta));
    casos.forEach((r) => {
      cuerpo.push(h3(`${r.id}. ${r.titulo}`), p(`Entrada: ${r.entrada}. Resultado obtenido: ${r.obtenido}. Estado: ${r.ok ? 'Aprobado' : 'No aprobado'}.`, { keepNext: true }));
      r.imagenes.forEach((archivo) => cuerpo.push(imagen(archivo)));
    });
  });

  cuerpo.push(
    h1('Resumen de resultados'),
    tabla([1000, 2000, 2700, 2460, 1200], [['Caso', 'Tipo', 'Resultado esperado', 'Resultado obtenido', 'Estado'],
      ...resultados.map((r) => [r.id, r.tipo, r.esperado, r.obtenido, r.ok ? 'Aprobado' : 'No aprobado'])], 18),
    p(`Total: ${resultados.length} casos ejecutados, ${aprobados} aprobados y ${resultados.length - aprobados} no aprobados.`, { spacing: { before: 200 } }),
    h1('Control de versiones'),
    p('El proyecto se administra con Git y GitHub usando las ramas main, develop y feature/*. Repositorio: https://github.com/hambretiktok-ops/resigest-web'),
    tabla([1400, 1600, 6360], [['Commit', 'Fecha', 'Descripción'], ...historialGit(proyecto)]),
    h1('Video de la funcionalidad', false),
    p('El archivo de video incluido en la carpeta comprimida muestra el recorrido por las seis historias de usuario y sus validaciones, con un rótulo que identifica cada caso.'),
    h1('Conclusiones', false),
    p(aprobados === resultados.length
      ? `El módulo superó los ${resultados.length} casos de prueba: permite registrar, consultar, buscar, actualizar y eliminar residentes, y rechaza los datos que no cumplen las reglas definidas.`
      : `Se aprobaron ${aprobados} de ${resultados.length} casos de prueba. Los casos no aprobados deben corregirse y probarse de nuevo.`),
    p('Validar en el servidor protege la base de datos aunque el navegador no controle el dato, y organizar las pruebas por historia de usuario permite comprobar que cada requisito se cumple.'),
  );

  const carta = { size: { width: 12240, height: 15840 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } };
  const estilo = (id, nombre, size) => ({ id, name: nombre, basedOn: 'Normal', next: 'Normal', quickFormat: true,
    run: { font: FUENTE, size, bold: true, color: AZUL }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true } });
  const documento = new d.Document({
    styles: {
      default: { document: { run: { font: FUENTE, size: 24 } } },
      paragraphStyles: [estilo('Heading1', 'heading 1', 30), estilo('Heading2', 'heading 2', 26), estilo('Heading3', 'heading 3', 24)],
    },
    sections: [
      { properties: { page: carta }, children: portada },
      { properties: { page: carta },
        footers: { default: new d.Footer({ children: [new d.Paragraph({ alignment: d.AlignmentType.CENTER, children: [new d.TextRun({ children: [d.PageNumber.CURRENT] })] })] }) },
        children: cuerpo },
    ],
  });
  fs.writeFileSync(destino, await d.Packer.toBuffer(documento));
};
