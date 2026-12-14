/**
 * Historias de usuario y casos de prueba del modulo de Gestion de Residentes.
 * @author Edwar Stiven Diaz Torres
 */
const hoy = new Date();
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const manana = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);

// Datos validos de referencia; cada caso de validacion cambia solo lo que quiere probar.
const BASE = {
  documentType: 'CC', documentNumber: '1098765432', firstName: 'Andrés Felipe', lastName: 'Muñoz Peña',
  phone: '3112223344', email: 'andres.munoz@correo.com', admissionDate: '2026-03-10',
  towerNumber: '5', apartmentNumber: '303', residentType: 'PROPIETARIO', status: 'ACTIVO',
};

const HISTORIAS = {
  'HU-01': ['Consultar residentes', 'Como administrador quiero ver la lista de residentes y el resumen de activos e inactivos, para conocer quién vive en el conjunto.',
    ['Se muestran las tarjetas Total, Activos e Inactivos.', 'La tabla presenta nombre, documento, torre y apartamento, celular, fecha de ingreso, tipo, estado y acciones.']],
  'HU-02': ['Registrar residente', 'Como administrador quiero registrar un residente con sus datos y su vivienda, para tener la información centralizada.',
    ['Los campos con * son obligatorios.', 'Al guardar se muestra un mensaje de confirmación y el residente aparece en la lista.']],
  'HU-03': ['Buscar residente', 'Como administrador quiero buscar un residente por nombre o documento, para encontrarlo rápidamente.',
    ['La búsqueda no distingue mayúsculas.', 'Si no hay coincidencias se informa en la tabla.']],
  'HU-04': ['Actualizar residente', 'Como administrador quiero modificar los datos de un residente, para mantener la información al día.',
    ['El formulario carga los datos actuales.', 'Al guardar se confirma la actualización y se ven los cambios.']],
  'HU-05': ['Validar los datos del residente', 'Como administrador quiero que el sistema rechace datos incorrectos, para no guardar información errónea en la base de datos.',
    ['Se validan campos obligatorios, textos, números, fechas, caracteres especiales y longitudes.', 'Cada error se muestra debajo del campo y no se guarda el registro.']],
  'HU-06': ['Eliminar residente', 'Como administrador quiero eliminar un residente, previa confirmación, para retirar registros que ya no corresponden.',
    ['Antes de eliminar se pide confirmación.', 'Si se cancela, el registro se conserva; si se acepta, desaparece de la lista.']],
};

// errores: { idDelCampo: texto que debe aparecer debajo del campo }
const VALIDACIONES = [
  { id: 'CP-V01', tipo: 'Obligatorios', titulo: 'Formulario vacío', datos: Object.fromEntries(Object.keys(BASE).filter((k) => k !== 'status').map((k) => [k, ''])),
    entrada: 'Todos los campos vacíos',
    errores: { documentType: 'Seleccione', documentNumber: 'obligatorio', firstName: 'obligatorios', lastName: 'obligatorios', phone: 'obligatorio', admissionDate: 'obligatoria', towerNumber: 'Seleccione', apartmentNumber: 'obligatorio', residentType: 'Seleccione' } },
  { id: 'CP-V02', tipo: 'Textos', titulo: 'Números en nombres y apellidos', datos: { firstName: 'Andrés 123', lastName: 'Muñoz9' },
    entrada: 'Nombres: "Andrés 123"; Apellidos: "Muñoz9"', errores: { firstName: 'Solo letras', lastName: 'Solo letras' } },
  { id: 'CP-V03', tipo: 'Caracteres especiales', titulo: 'Símbolos y código HTML en nombres', datos: { firstName: '<script>', lastName: '@#$%&' },
    entrada: 'Nombres: "<script>"; Apellidos: "@#$%&"', errores: { firstName: 'Solo letras', lastName: 'Solo letras' } },
  { id: 'CP-V04', tipo: 'Longitudes', titulo: 'Nombre y apellido de un solo carácter', datos: { firstName: 'A', lastName: 'B' },
    entrada: 'Nombres: "A"; Apellidos: "B"', errores: { firstName: 'mínimo 2', lastName: 'mínimo 2' } },
  { id: 'CP-V05', tipo: 'Caracteres especiales', titulo: 'Documento con puntos', datos: { documentNumber: '1.098.765' },
    entrada: 'Documento: "1.098.765"', errores: { documentNumber: 'Solo letras y números' } },
  { id: 'CP-V06', tipo: 'Números', titulo: 'Cédula con letras', datos: { documentNumber: 'ABC12345' },
    entrada: 'CC: "ABC12345"', errores: { documentNumber: 'entre 6 y 10 dígitos' } },
  { id: 'CP-V07', tipo: 'Longitudes', titulo: 'Cédula demasiado corta', datos: { documentNumber: '123' },
    entrada: 'CC: "123"', errores: { documentNumber: 'entre 6 y 10 dígitos' } },
  { id: 'CP-V08', tipo: 'Longitudes', titulo: 'Tarjeta de identidad corta', datos: { documentType: 'TI', documentNumber: '1234567' },
    entrada: 'TI: "1234567"', errores: { documentNumber: '10 u 11 dígitos' } },
  { id: 'CP-V09', tipo: 'Números', titulo: 'Celular que no empieza por 3', datos: { phone: '6012223344' },
    entrada: 'Celular: "6012223344"', errores: { phone: 'empiece por 3' } },
  { id: 'CP-V10', tipo: 'Números', titulo: 'Celular con letras', datos: { phone: '31122abc44' },
    entrada: 'Celular: "31122abc44"', errores: { phone: '10 dígitos' } },
  { id: 'CP-V11', tipo: 'Textos', titulo: 'Correo sin dominio completo', datos: { email: 'andres@correo' },
    entrada: 'Correo: "andres@correo"', errores: { email: 'formato válido' } },
  { id: 'CP-V12', tipo: 'Fechas', titulo: 'Fecha de ingreso futura', datos: { admissionDate: iso(manana) },
    entrada: `Fecha de ingreso: ${iso(manana)} (mañana)`, errores: { admissionDate: 'no puede ser futura' } },
  { id: 'CP-V13', tipo: 'Fechas', titulo: 'Fecha anterior al año 2000', datos: { admissionDate: '1999-12-31' },
    entrada: 'Fecha de ingreso: 1999-12-31', errores: { admissionDate: 'anterior al año 2000' } },
  { id: 'CP-V14', tipo: 'Números', titulo: 'Apartamento inexistente', datos: { apartmentNumber: '999' },
    entrada: 'Apartamento: "999"', errores: { apartmentNumber: '101 a 404' } },
  { id: 'CP-V15', tipo: 'Duplicados', titulo: 'Documento ya registrado', datos: {},
    entrada: `Documento repetido: ${BASE.documentNumber}`, errores: { documentNumber: 'Ya existe' } },
];

module.exports = { BASE, HISTORIAS, VALIDACIONES, iso };
