/** Copia el proyecto junto al Word y el video y crea el ZIP de entrega. */
const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');

module.exports = function empaquetar(proyecto, salida) {
  const excluir = new Set(['target', 'node_modules', 'resultados']);
  fs.cpSync(proyecto, path.join(salida, 'resigest-web'), {
    recursive: true, filter: (origen) => !excluir.has(path.basename(origen)),
  });
  fs.writeFileSync(path.join(salida, 'ENLACE_REPOSITORIO.txt'), [
    'EVIDENCIA GA7-220501096-AA3-EV02 - MODULOS DE SOFTWARE CODIFICADOS Y PROBADOS',
    'Aprendiz: Edwar Stiven Diaz Torres - Ficha 3389005', 'Instructor: Manuel Dussan', '',
    'Enlace del repositorio (GitHub):', 'https://github.com/hambretiktok-ops/resigest-web', '', 'Version: v1.1.0', '',
  ].join('\r\n'));
  const zip = new AdmZip();
  zip.addLocalFolder(salida, path.basename(salida));
  zip.writeZip(`${salida}.zip`);
};
