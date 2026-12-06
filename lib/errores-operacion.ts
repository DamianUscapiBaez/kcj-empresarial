/** Diagnósticos públicos acotados: nunca se devuelve el mensaje crudo de Prisma ni datos de formulario. */
export type EstadoAlta={ok:boolean;message:string;reference?:string};
export function codigoOperacion(error:unknown):string {
 const code=error&&typeof error==='object'&&'code' in error?error.code:undefined;
 return typeof code==='string'&&/^P\d{4}$/.test(code)?code:'SIN_CODIGO';
}
export function mensajeOperacion(error:unknown):string {
 const code=codigoOperacion(error);
 if(['P2021','P2022'].includes(code))return 'La base de datos no tiene una tabla o columna requerida. TI debe verificar las migraciones del entorno antes de repetir la operación.';
 if(['P1001','P1002','P1003','P1017','P2024'].includes(code))return 'No se pudo completar la conexión con PostgreSQL. Consulta con TI antes de reintentar.';
 if(['P1000','P1010'].includes(code))return 'PostgreSQL rechazó el acceso del servicio. TI debe revisar la configuración y los permisos.';
 if(code==='P2002')return 'Ya existe un registro con la misma identificación o vínculo. Busca la ficha y la cuenta existentes; no dupliques registros.';
 if(code==='P2003'||code==='P2025')return 'Un registro relacionado no está disponible. Actualiza la pantalla y verifica la ficha y sus vínculos.';
 if(code==='P2034')return 'Hubo un conflicto con otra operación. Consulta si el registro ya existe antes de repetir el alta.';
 if(code==='P2028')return 'La transacción no pudo completarse. Comprueba el padrón y consulta con TI antes de repetir el alta.';
 if(code==='P2004')return 'La base rechazó una restricción de integridad. TI debe revisar el registro técnico y el esquema.';
 if(error instanceof Error&&error.name==='ZodError')return 'Revisa los campos obligatorios, el formato y la longitud de los datos.';
 // Solo frases de validación conocidas del propio sistema, no prefijos abiertos ni texto de SQL.
 const known=new Set([
 "La pregunta ya existe en este curso.",
 "Confirma el archivado de las preguntas actuales del curso.",
 "El contenido preparado fue editado. Revisa esa pregunta antes de reemplazar el banco.","No hay contenido preparado para este curso.",
 "Despublica antes de editar preguntas","Agrega al menos una pregunta completa antes de publicar el simulacro","Agrega texto, enlace o archivo de estudio","Utiliza una dirección https:// válida","El enlace debe usar HTTPS","Registra cuatro alternativas y selecciona exactamente una respuesta correcta",
 "El lote contiene preguntas que ya existen, incluso archivadas. No se importó ninguna.",
 "El descanso, traslado o ausencia se cruza con trabajo histórico registrado. Revisa el ROSTER sin modificar el tareo validado ni el servicio finalizado.","Para un régimen permanente, la fecha de subida debe permitir cubrir el día actual dentro de 366 días. Proyecta los períodos históricos por separado.","Vigencia no válida para el régimen seleccionado.","Ya existe un régimen permanente vigente. Anula o finaliza la programación anterior antes de reemplazarlo.","La proyección no puede preceder la subida inicial.","Selecciona un segmento de hasta 365 días.",
 "RR. HH. debe validar la ausencia antes de publicar.","Selecciona de 1 a 1000 preguntas.","Despublica el simulacro antes de modificar preguntas","La selección cambió. Actualiza el banco de preguntas.","El cuestionario cambió. Vuelve a iniciar el simulacro actualizado.","El simulacro aún no ha sido publicado","Responde todas las preguntas antes de finalizar","Tu perfil no está autorizado para este simulacro",
 "Selecciona entre 1 y 5000 registros para publicar.","Selecciona un alcance válido.","El final del período debe ser posterior al inicio.","No hay programación elegible para anular.","Reduce el período: máximo 5000 registros por operación.","No se puede anular programación publicada histórica o iniciada.","La programación tiene servicios, tareos o relevos vinculados. Regulariza esas dependencias antes de anular.","El ROSTER ya fue publicado o no está en borrador","Existe un servicio asignado o en curso: regulariza la programación antes de publicar descanso, traslado o ausencia.","La versión anterior dejó de ser rectificable.","La rectificación deja servicios sin cobertura. Regulariza asignaciones primero.","Cruce de horarios con un ROSTER ya publicado: revisa la programación antes de aprobar",
 'Tipo de unidad no válido. Seleccione Camioneta, Microbús, Minibús u Ómnibus.',
 'Placa inválida. Ingresa entre 5 y 12 letras o números, con o sin guion.',
 'Ya existe una unidad con esa placa, activa o inactiva. Consulta su ficha; no registres otra.',
 'Protección de placa única pendiente. TI debe aplicar y verificar la migración antes de registrar unidades.',
 'El propietario seleccionado no existe.',
 'Selecciona entre 1 y 50 conductores.','Forma de programación inválida.','Máximo 5000 registros por lote.','Solo conductores activos.','Existe programación que se cruza con el lote; no se guardó ningún registro.','Selecciona fechas válidas.','Selecciona una fecha final igual o posterior al inicio, hasta 366 días inclusive.','Cantidad de días inválida (1 a 366).','Fecha de subida inválida.',
 'No autorizado para esta operación desde el panel seleccionado','Solo Centro de Control puede confirmar la titularidad vehicular.',
 'La creación simultánea de una cuenta requiere autorización de ADMIN','Para crear cuenta automática se requiere DNI de 8 dígitos. Los otros documentos necesitan alta administrativa verificada.',
 'Selecciona un área de trabajo principal del catálogo autorizado.','La segunda área de trabajo no figura en el catálogo autorizado.','El área principal y la segunda área deben ser distintas.',
 'El DNI/documento ya está registrado. Busca la ficha existente: no se permiten duplicados.','Ya existe un colaborador con el mismo nombre y otro documento. Verifica la identidad antes de continuar para evitar duplicados.',
 'Celular inválido. Ingresa un número de contacto con sus dígitos y, si corresponde, el prefijo del país.','Indica el número de licencia o deja todos los campos de licencia vacíos.','Selecciona la categoría de la licencia registrada.','Indica el vencimiento de la licencia registrada.','La emisión de la licencia no puede ser posterior al vencimiento.','Fecha de nacimiento no válida.',
 'Fecha no válida: licenseIssuedAt','Fecha no válida: licenseExpires','Ya existe una cuenta con ese DNI. No se creó otra cuenta.','Ya existe una cuenta con este DNI.','Existe una cuenta de propietario para este DNI. Confirma la titularidad para reutilizarla; no se creará otra cuenta.',
 'No se puede crear acceso para una ficha laboral inactiva.','El colaborador ya tiene cuenta. No la dupliques.','Ya existe una cuenta de propietario. Confirma titularidad para reutilizarla sin duplicar acceso.',
 'El DNI o el nombre no coincide con la ficha de propietario. Revisa la identidad antes de vincular.','La cuenta de propietario requiere revisión de Centro de Control antes de vincularla. No se creará otra cuenta.',
 'Hay varias cuentas de propietario. Requiere conciliación antes de continuar.','El DNI ya tiene otra cuenta. Requiere conciliación.','Cuenta incompatible con la titularidad confirmada.','El propietario tiene otra cuenta. Centro de Control debe conciliarla sin borrar historial.',
 'Las cuentas de colaboradores se crean desde su ficha laboral y áreas de trabajo.','La contraseña debe tener entre 8 y 256 caracteres.','La confirmación de la contraseña no coincide.','Ese usuario ya existe. Busca la cuenta existente en lugar de duplicarla.','El propietario seleccionado no existe.','El propietario ya dispone de una cuenta. No se creará otra.',
 'Selecciona un propietario válido.','El propietario ya no existe.','La ficha tiene varias cuentas existentes. TI debe conciliarlas antes de continuar.','El propietario ya tiene cuenta. No se creará una segunda. Si tiene también cuenta laboral, TI debe conciliar ambas sin borrar historial.','Existe ficha laboral con ese DNI. Revisa primero la cuenta del colaborador; no se creará otra.','La cuenta ya está vinculada a otro proveedor. Requiere revisión de TI.','El usuario derivado del documento ya está utilizado. Revisa con el administrador antes de continuar.','Documento del propietario inválido para crear su cuenta. Corrige la ficha primero.','Solo se puede restablecer una cuenta de propietario activa. Si está desactivada, el administrador debe revisar su estado.',
 ]);
 if(error instanceof Error&&known.has(error.message))return error.message;
 return 'El servidor no pudo completar la operación. Consulta el estado del registro antes de reintentar y comparte la referencia técnica con TI.';
}
