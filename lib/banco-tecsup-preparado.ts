/** Banco recuperado del trabajo previo del 01/12/2026. Alternativas internas, no oficiales. */
export type PreguntaPreparada={statement:string;optionA:string;optionB:string;optionC:string;optionD:string;correctOption:string};
export type EntradaBanco={id:string;original:number;topicCode:string;statement:string;status:string;answer?:string;question?:PreguntaPreparada};
export const BANCO_VERSION="TECSUP_PDF_20261202_V1";
export const BANCO_PREPARADO:readonly EntradaBanco[] = [
 {
  "id": "IG-01",
  "original": 1,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "MMG LAS BAMBAS ES EL PROYECTO MINERO MAS GRANDE PROSPECTADO HASTA AHORA PARA EXTRACCION DE MINERAL.",
  "status": "PENDIENTE — NO PUBLICAR. Validar afirmación histórica y contenido de inducción actual.",
  "answer": "COBRE Y MOLIBDENO"
 },
 {
  "id": "IG-02",
  "original": 2,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "SON 3 PARTES VITALES DEL PROCESO PRODUCTIVO DE MMG LAS BAMBAS",
  "status": "PENDIENTE — NO PUBLICAR. Validar denominación de instalaciones (MOLINAS SAC en el PDF).",
  "answer": "YACIMIENTO FERROBAMBA, CHANCADO PRIMARIO Y MOLINAS SAC"
 },
 {
  "id": "IG-03",
  "original": 3,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "SON 3 DE LOS 5 VALORES CORPORATIVOS EN MMG LAS BAMBAS",
  "status": "PENDIENTE — NO PUBLICAR. Validar valores corporativos vigentes.",
  "answer": "PENSAMOS EN LA SEGURIDAD ANTE TODO, NOS RESPETAMOS UNOS A OTROS, TRABAJAMOS EN EQUIPO."
 },
 {
  "id": "IG-04",
  "original": 4,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "LA VISION 2021 DE MMG LAS BAMBAS BUSCA",
  "status": "PENDIENTE — NO PUBLICAR. Referencia expresa a 2021; validar vigencia.",
  "answer": "CONSTRUIR LA EMPRESA DE METALES BASE MAS RESPETADA DEL MUNDO"
 },
 {
  "id": "IG-05",
  "original": 5,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "EL PRIMERO DE LOS 5 PILARES DE MMG LAS BAMBAS ES",
  "status": "PENDIENTE — NO PUBLICAR. Validar pilares corporativos vigentes.",
  "answer": "OPERAMOS CON CERO LESIONES"
 },
 {
  "id": "IG-06",
  "original": 6,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "PARA LOGRAR SU VISION Y MISION 2021, PARA MMG LAS BAMBAS ES CRUCIAL",
  "status": "PENDIENTE — NO PUBLICAR. Referencia expresa a 2021; validar vigencia.",
  "answer": "GENERAR VALORES"
 },
 {
  "id": "IG-07",
  "original": 7,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "DE ACUERDO CON EL D.S.N. 024-2016 EM Y SU MODIFICATORIA D.S.N 023- 2017 EM, ES UNA OBLIGACION DE LOS SUPERVISORES",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "DE ACUERDO CON EL D.S.N. 024-2016 EM Y SU MODIFICATORIA D.S.N 023- 2017 EM, ES UNA OBLIGACION DE LOS SUPERVISORES",
   "optionA": "VERIFICAR ÚNICAMENTE EL AVANCE DE PRODUCCIÓN AL FINALIZAR EL TURNO",
   "optionB": "REGISTRAR EXCLUSIVAMENTE LAS HORAS TRABAJADAS POR EL EQUIPO",
   "optionC": "REVISAR SOLO EL INVENTARIO DE MATERIALES SIN VERIFICAR LOS CONTROLES",
   "optionD": "VERIFICAR QUE SE HAYAN REALIZADO EL IPERC, PET Y OTROS CONTROLES ANTES DE INICIAR LOS TRABAJOS DIARIOS",
   "correctOption": "D"
  }
 },
 {
  "id": "IG-08",
  "original": 8,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "EL D.S.N 024-2016-EM, DEFINE PELIGRO COMO",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "EL D.S.N 024-2016-EM, DEFINE PELIGRO COMO",
   "optionA": "SITUACION O CARACTERISTICA INTRINSECA DE ALGO CAPAZ DE OCACIONAR DAÑOS A LAS PERSONAS, EQUIPOS, PROCESOS Y AMBIENTE",
   "optionB": "PROBABILIDAD DE OCURRENCIA DE UN DAÑO EN DETERMINADAS CONDICIONES",
   "optionC": "MEDIDA DESTINADA A ELIMINAR O REDUCIR UN RIESGO",
   "optionD": "RESULTADO DE LA APLICACIÓN DE UNA MEDIDA CORRECTIVA",
   "correctOption": "A"
  }
 },
 {
  "id": "IG-09",
  "original": 9,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "SEGÚN LA JERARQUIA DE CONTROLES DEL IPERC, EL ORDEN EN QUE SE DEBEN BUSCAR LOS CONTROLES ES.",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "SEGÚN LA JERARQUIA DE CONTROLES DEL IPERC, EL ORDEN EN QUE SE DEBEN BUSCAR LOS CONTROLES ES.",
   "optionA": "EPP, CONTROLES ADMINISTRATIVOS, INGENIERÍA, SUSTITUCIÓN, ELIMINACIÓN",
   "optionB": "ELIMINACION, SUSTITUCION, MEDIDAS TECNICAS, MEDIDAS ADMINISTRATIVAS, EPP",
   "optionC": "SUSTITUCIÓN, EPP, ELIMINACIÓN, INGENIERÍA, CONTROLES ADMINISTRATIVOS",
   "optionD": "CONTROLES ADMINISTRATIVOS, EPP, SUSTITUCIÓN, INGENIERÍA, ELIMINACIÓN",
   "correctOption": "B"
  }
 },
 {
  "id": "IG-10",
  "original": 10,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "DE ACUERDO CON EL D.S.N 024-2016-EM Y SU MODIFICATORIA D.S.N.023-2017-EM, ES UNA OBLIGACION DEL TRABAJADOR",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "DE ACUERDO CON EL D.S.N 024-2016-EM Y SU MODIFICATORIA D.S.N.023-2017-EM, ES UNA OBLIGACION DEL TRABAJADOR",
   "optionA": "MODIFICAR LOS ESTÁNDARES SIN AUTORIZACIÓN",
   "optionB": "APLICAR LOS PROCEDIMIENTOS SOLO CUANDO SE ENCUENTRA PRESENTE EL SUPERVISOR",
   "optionC": "CUMPLIR CON LOS ESTANDARES, PETS Y PRACTICAS DE TRABAJO SEGURO",
   "optionD": "PRIORIZAR LA PRODUCCIÓN INDEPENDIENTEMENTE DE LOS CONTROLES ESTABLECIDOS",
   "correctOption": "C"
  }
 },
 {
  "id": "IG-11",
  "original": 11,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "IPERC ES",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "IPERC ES",
   "optionA": "UN REGISTRO DE ASISTENCIA Y HORAS DE TRABAJO",
   "optionB": "UN PROCESO DE CÁLCULO DE COSTOS DE OPERACIÓN",
   "optionC": "UN PROCEDIMIENTO DE INVENTARIO DE HERRAMIENTAS",
   "optionD": "UN PROCESO DE EVALUACION PARA IDENTIFICAR PELIGROS, EVALUAR RIESGOS QUE IMPLICAN TALES PELIGROS Y ESTABLECER MEDIDAS DE CONTROL PARA DICHOS RIESGOS",
   "correctOption": "D"
  }
 },
 {
  "id": "IG-12",
  "original": 12,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "EN MMG LAS BAMBAS , SE USA UN ATS CUANDO",
  "status": "PENDIENTE — NO PUBLICAR. Validar procedimiento interno vigente.",
  "answer": "CUANDO VAMOS A REALIZAR UNA TAREA NO RUTINARIA,Y SE USA EL ATS Y EL IPERC"
 },
 {
  "id": "IG-13",
  "original": 13,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "PARA QUE REPORTAMOS INCIDENTES",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "PARA QUE REPORTAMOS INCIDENTES",
   "optionA": "PARA ARCHIVAR EVENTOS SIN ANALIZARLOS",
   "optionB": "PARA PREVENIR QUE VUELVAN A OCURRIR Y CAUSEN LESIONES",
   "optionC": "PARA ELABORAR ÚNICAMENTE ESTADÍSTICAS DE PRODUCCIÓN",
   "optionD": "PARA REGISTRAR DAÑOS SIN ESTABLECER ACCIONES PREVENTIVAS",
   "correctOption": "B"
  }
 },
 {
  "id": "IG-14",
  "original": 14,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "LOS ACTOS INSEGUROS Y LAS CONDICIONES INSEGURAS SON",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "LOS ACTOS INSEGUROS Y LAS CONDICIONES INSEGURAS SON",
   "optionA": "CAUSAS BÁSICAS ORGANIZACIONALES EXCLUSIVAMENTE",
   "optionB": "CONSECUENCIAS ADMINISTRATIVAS DE LOS ACCIDENTES",
   "optionC": "CAUSAS INMEDIATAS DE LOS ACCIDENTES",
   "optionD": "MEDIDAS CORRECTIVAS PARA EVITAR ACCIDENTES",
   "correctOption": "C"
  }
 },
 {
  "id": "IG-15",
  "original": 15,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "DOS DE LOS OBJETIVOS DE LA SALUD OCUPACIONAL SON",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "DOS DE LOS OBJETIVOS DE LA SALUD OCUPACIONAL SON",
   "optionA": "INCREMENTAR LA PRODUCCIÓN Y REDUCIR LOS TIEMPOS DE DESCANSO",
   "optionB": "CONTROLAR EXCLUSIVAMENTE LOS COSTOS MÉDICOS Y DE SEGUROS",
   "optionC": "REGISTRAR ÚNICAMENTE EL NÚMERO DE TRABAJADORES ATENDIDOS",
   "optionD": "PREVENIR ENFERMEDADES OCUPACIONALES, Y PROMOVER Y MANTENER EL MAYOR GRADO POSIBLE DE BIENESTAR FISICO, MENTAL Y SOCIAL.",
   "correctOption": "D"
  }
 },
 {
  "id": "IG-16",
  "original": 16,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "QUE DEBEMOS HACER SI AL IR CONDUCIENDO UN VEHICULO O MAQUINARIA DESCUBRO QUE ESTOY SOMNOLIENTO",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE DEBEMOS HACER SI AL IR CONDUCIENDO UN VEHICULO O MAQUINARIA DESCUBRO QUE ESTOY SOMNOLIENTO",
   "optionA": "PARAR INMEDIATAMENTE Y DAR AVISO A MI SUPERVISOR",
   "optionB": "CONTINUAR LA CONDUCCIÓN HASTA FINALIZAR EL SERVICIO",
   "optionC": "INCREMENTAR LA VELOCIDAD PARA LLEGAR ANTES AL DESTINO",
   "optionD": "CONTINUAR CONDUCIENDO CON LAS VENTANAS ABIERTAS COMO ÚNICA MEDIDA",
   "correctOption": "A"
  }
 },
 {
  "id": "IG-17",
  "original": 17,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "QUE ME PUEDE PASAR SI NO USO TAPONES AUDITIVOS, O MASCARILLA ANTI POLVOS.",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE ME PUEDE PASAR SI NO USO TAPONES AUDITIVOS, O MASCARILLA ANTI POLVOS.",
   "optionA": "AUMENTAR LA PROTECCIÓN AUDITIVA Y RESPIRATORIA",
   "optionB": "PUEDO EXPONERME A UNA ENFERMEDAD OCUPACIONAL, POR UN ACCIDENTE O POR DISMINUCION DE MIS CAPACIDADES AUDITIVAS Y RESPIRATORIAS POCO A POCO",
   "optionC": "ELIMINAR LA EXPOSICIÓN AL RUIDO Y AL POLVO",
   "optionD": "EVITAR ENFERMEDADES OCUPACIONALES SIN MEDIDAS DE CONTROL",
   "correctOption": "B"
  }
 },
 {
  "id": "IG-18",
  "original": 18,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "LOS NIVELES DE ALERTA POR TORMENTAS ELECTRICAS SON",
  "status": "PENDIENTE — NO PUBLICAR. Validar niveles, alcance y respuesta según protocolo vigente.",
  "answer": "NIVEL 1 AMARILLA DONDE SE DEBE PARAR LOS TRABAJOS A LA INTERPERIE Y NIVEL 2 ROJA DONDE SE DEBE IR A REFUGIOS O ZONAS SEGURAS"
 },
 {
  "id": "IG-19",
  "original": 19,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "EL LINEAMIENTO AMBIENTAL DE MINIMIZAR LOS RECURSOS NATURALES EN MMG LAS BAMBAS SE REFIERE A",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "EL LINEAMIENTO AMBIENTAL DE MINIMIZAR LOS RECURSOS NATURALES EN MMG LAS BAMBAS SE REFIERE A",
   "optionA": "UTILIZAR LA MAYOR CANTIDAD DE RECURSOS DISPONIBLES",
   "optionB": "PRIORIZAR EL CONSUMO DE ENERGÍA SIN CONTROL",
   "optionC": "INCREMENTAR EL CONSUMO DE AGUA AUNQUE NO SEA NECESARIO",
   "optionD": "HACER UN USO EFECIENTE Y EL INIMO POSIBLE DE RECURSOS DE ENERGIA, AIRE, AGUA Y SUELOS",
   "correctOption": "D"
  }
 },
 {
  "id": "IG-20",
  "original": 20,
  "topicCode": "TEC_SSO_AMBIENTE",
  "statement": "SON 3 DE LOS COLORES USADOS EN MMG LAS BAMBAS PARA LA CLASIFICACION DE RESIDUOS SOLIDOS",
  "status": "PENDIENTE — NO PUBLICAR. Validar código de colores vigente.",
  "answer": "AZUL PARA PAPEL Y CARTON, BLANCO PARA PLASTICOS, MARRON PARA RESIDUOS ORGANICOS"
 },
 {
  "id": "TS-01",
  "original": 1,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "EL OBJETIVO DEL MANEJO DE TAREAS SEGURAS ES:",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "EL OBJETIVO DEL MANEJO DE TAREAS SEGURAS ES:",
   "optionA": "LOGRAR EL CERO DAÑOS A TRAVES DEL CUMPLIMIENTO DE LAS RESPONSABILIDADES DE LOS SUPERVISORES Y TRABAJADORES",
   "optionB": "INCREMENTAR LA PRODUCCIÓN MEDIANTE LA REDUCCIÓN DE LOS TIEMPOS DE TRABAJO",
   "optionC": "CUMPLIR SOLAMENTE LOS REGISTROS DE ASISTENCIA Y PRODUCCIÓN",
   "optionD": "REDUCIR LOS COSTOS OPERATIVOS MEDIANTE EL CONTROL DE RECURSOS",
   "correctOption": "A"
  }
 },
 {
  "id": "TS-02",
  "original": 2,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "CUAL NO ES LA RESPONSABILIDAD DEL TRABAJADOR",
  "status": "PENDIENTE — NO PUBLICAR. Validar el reparto específico de responsabilidades del estándar; no interpretar como ausencia de participación en planificación.",
  "answer": "PLANIFICAR EL TRABAJO"
 },
 {
  "id": "TS-03",
  "original": 3,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "CUAL ES EL OBJETIVO DEL IPERC",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "CUAL ES EL OBJETIVO DEL IPERC",
   "optionA": "EVALUAR EL RENDIMIENTO DE LOS EQUIPOS Y CALCULAR SU VIDA ÚTIL",
   "optionB": "REGISTRAR LAS ACTIVIDADES EJECUTADAS Y LOS COSTOS DEL SERVICIO",
   "optionC": "PROCESO SISTEMATICO PARA IDENTIFICAR PELIGROS, EVALUAR RIESGOS, PARA IMPLEMENTAR LOS CONTROLES ADECUADOS.",
   "optionD": "IDENTIFICAR LAS NECESIDADES DE CAPACITACIÓN SIN EVALUAR RIESGOS",
   "correctOption": "C"
  }
 },
 {
  "id": "TS-04",
  "original": 4,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "QUE SIGNIFICADO TIENE LA OTEC Y QUIEN LO REALIZA",
  "status": "PENDIENTE — NO PUBLICAR. Validar denominación y responsables OTEC.",
  "answer": "OBSERVACIONES DE TAREAS EN CAMPO - SUPERVISOR SENIOR, SUPER INTENDENTES Y GERENTE EN CAMPO"
 },
 {
  "id": "TS-05",
  "original": 5,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "QUE CONCEPTO NO PERTENECE AL CPORTS",
  "status": "PENDIENTE — NO PUBLICAR. Faltan alternativas y definición del CPORTS.",
  "answer": "PLANIFICACION"
 },
 {
  "id": "TS-06",
  "original": 6,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "QUIENES DEBEN DE REALIZAR LOS REPORTES DE INCIDENTES",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUIENES DEBEN DE REALIZAR LOS REPORTES DE INCIDENTES",
   "optionA": "ÚNICAMENTE LOS SUPERVISORES DE ÁREA",
   "optionB": "TODOS LOS EMPLEADOS, CONTRATISTAS Y VISITANTES",
   "optionC": "SOLO EL PERSONAL DE SEGURIDAD Y SALUD OCUPACIONAL",
   "optionD": "EXCLUSIVAMENTE LOS TRABAJADORES DE LA EMPRESA TITULAR",
   "correctOption": "B"
  }
 },
 {
  "id": "TS-07",
  "original": 7,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "QUE SIGNIFICA EMPODERAMIENTO AL TRABAJADOR",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE SIGNIFICA EMPODERAMIENTO AL TRABAJADOR",
   "optionA": "CONCENTRAR LAS DECISIONES EN LA SUPERVISIÓN SIN PARTICIPACIÓN DEL EQUIPO",
   "optionB": "DELEGAR EXCLUSIVAMENTE LAS DECISIONES DE PRODUCCIÓN",
   "optionC": "HACER RESPONSABLES AL EQUIPO DE TRABAJO",
   "optionD": "LIMITAR LA PARTICIPACIÓN DEL TRABAJADOR AL REGISTRO DE ASISTENCIA",
   "correctOption": "C"
  }
 },
 {
  "id": "TS-08",
  "original": 8,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "CUALES SON LOS CONTROLES MAS EFECTIVOS DE LA JERARQUIA DE CONTROLES",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "CUALES SON LOS CONTROLES MAS EFECTIVOS DE LA JERARQUIA DE CONTROLES",
   "optionA": "CONTROLES ADMINISTRATIVOS, SEÑALIZACIÓN Y EPP",
   "optionB": "CAPACITACIÓN, INSPECCIÓN Y EPP",
   "optionC": "PROCEDIMIENTOS, PERMISOS Y SEÑALIZACIÓN",
   "optionD": "ELIMINACION, SUSTITUCION E INGENIERIA",
   "correctOption": "D"
  }
 },
 {
  "id": "TS-09",
  "original": 9,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "QUE ASPECTOS CONSIDERAMOS DENTRO DE LOS RECURSOS",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE ASPECTOS CONSIDERAMOS DENTRO DE LOS RECURSOS",
   "optionA": "PERSONAS, EQUIPOS, EQUIPOS DE SEGURIDAD, DOCUMENTOS",
   "optionB": "ÚNICAMENTE PRESUPUESTO Y CRONOGRAMA",
   "optionC": "SOLO PERSONAL Y HORAS TRABAJADAS",
   "optionD": "SOLAMENTE EQUIPOS DE PRODUCCIÓN Y COMBUSTIBLE",
   "correctOption": "A"
  }
 },
 {
  "id": "TS-10",
  "original": 10,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "CUAL NO ES UN PASO A CONSIDERAR DENTRO DE UNA PLANIFICACION",
  "status": "PENDIENTE — NO PUBLICAR. Validar las etapas exactas del estándar.",
  "answer": "SEGUIR EL PLAN"
 },
 {
  "id": "TS-11",
  "original": 11,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "QUE NO SE NECESITA PARA REALIZAR UN TRABAJO SEGURO",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE NO SE NECESITA PARA REALIZAR UN TRABAJO SEGURO",
   "optionA": "PERSONAL COMPETENTE Y AUTORIZADO",
   "optionB": "EQUIPOS ADECUADOS PARA LA TAREA",
   "optionC": "PERSONAS QUE TRABAJEN SIN AUTORIZACION DEL SUPERVISOR",
   "optionD": "MEDIDAS DE CONTROL DE LOS RIESGOS IDENTIFICADOS",
   "correctOption": "C"
  }
 },
 {
  "id": "TS-12",
  "original": 12,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "CUAL NO ES UNA DE LAS RESPONSABILIDADES DEL SUPERVISOR",
  "status": "PENDIENTE — NO PUBLICAR. La supervisión también tiene deberes de seguridad; revisar el contexto de la pregunta.",
  "answer": "CREAR Y MANTENER UN AMBIENTE DE TRABAJO SEGURO"
 },
 {
  "id": "TS-13",
  "original": 13,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "LAS OTEC/FTO DEBEN SER REALIZADOS POR",
  "status": "PENDIENTE — NO PUBLICAR. Validar responsables OTEC/FTO.",
  "answer": "GERENTES, SUPERINTENDENTES Y SUPERVISORES SENIO"
 },
 {
  "id": "TS-14",
  "original": 14,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "QUE SIGNIFICA CREAR Y MANTENER UN AMBIENTE DE TRABAJO SEGURO",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE SIGNIFICA CREAR Y MANTENER UN AMBIENTE DE TRABAJO SEGURO",
   "optionA": "REGISTRAR EXCLUSIVAMENTE LA ASISTENCIA DEL EQUIPO",
   "optionB": "DELIMITAR, ORDEN Y LIMPIEZA, IMPLEMENTAR Y MANTENER MEDIDAS DE CONTROL",
   "optionC": "ORGANIZAR LOS HORARIOS SIN CONSIDERAR LAS CONDICIONES DEL ÁREA",
   "optionD": "INSPECCIONAR ÚNICAMENTE LA PRODUCCIÓN OBTENIDA",
   "correctOption": "B"
  }
 },
 {
  "id": "TS-15",
  "original": 15,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "CUANDO SE CONSIDERA UN TRABAJO RUTINARIO",
  "status": "PENDIENTE — NO PUBLICAR. Validar criterio de trabajo rutinario.",
  "answer": "SI EL TRABAJO SI ESTA DENTRO DEL IPERC LINEA BASE"
 },
 {
  "id": "TS-16",
  "original": 16,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "QUE NOS POERMITE EL REPORTE DE PELIGROS",
  "status": "PENDIENTE — NO PUBLICAR. Faltan alternativas originales.",
  "answer": "TODAS SON CORRECTAS"
 },
 {
  "id": "TS-17",
  "original": 17,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "DURANTE LA ASIGNACION Y ACEPTACION DE LA TAREA ES FUNFAMENTAL",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "DURANTE LA ASIGNACION Y ACEPTACION DE LA TAREA ES FUNFAMENTAL",
   "optionA": "QUE EL TRABAJADOR ESTE EMPODERADO PARA LEVANTAR LA MANO",
   "optionB": "QUE LA ACEPTACIÓN DE LA TAREA SEA AUTOMÁTICA",
   "optionC": "QUE EL TRABAJADOR CONOZCA ÚNICAMENTE EL TIEMPO DE EJECUCIÓN",
   "optionD": "QUE EL TRABAJADOR ACEPTE LA TAREA SIN CONSULTAR DUDAS",
   "correctOption": "A"
  }
 },
 {
  "id": "TS-18",
  "original": 18,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "SEGÚN EL ESTANDAR DE GESTION DE TRABAJO , SON RESPONSABILIDADES DEL TRABAJADOR.",
  "status": "PENDIENTE — NO PUBLICAR. Validar texto vigente del estándar.",
  "answer": "ACEPTAR EL TRABAJO, CREAR UN AMBIENTE DE TRABAJO SUGURO Y SEGUIR EL PLAN"
 },
 {
  "id": "TS-19",
  "original": 19,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "SEGÚN EL ESTANDAR DE GESTION DE TRABAJO SEGURO, SON RESPONSABILIDADES DEL SUPERVISOR",
  "status": "PENDIENTE — NO PUBLICAR. Validar texto vigente del estándar.",
  "answer": "PLANIFICAR, ASIGNAR LA TAREA, EMPODERAR A LOS TRABAJADORES Y MONITOREAR EL TRABAJO"
 },
 {
  "id": "TS-20",
  "original": 20,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "EN LA PLANIFICACION DEL TRABAJO SE DEBE CONSIDERAR",
  "status": "PENDIENTE — NO PUBLICAR. Faltan alternativas originales.",
  "answer": "TODAS SON CORRECTAS"
 },
 {
  "id": "TS-21",
  "original": 21,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "DURANTE LA ASIGNACION DEL TRABAJO EL SUPERVISOR DEBE ASUGURARSE QUE",
  "status": "PENDIENTE — NO PUBLICAR. Faltan alternativas originales.",
  "answer": "TODAS SON CORRECTAS"
 },
 {
  "id": "TS-22",
  "original": 22,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "ANTES DE ACEPTAR UN TRABAJO EL TRABAJADOR DEBE LEVANTAR LA MANO CUANDO",
  "status": "PENDIENTE — NO PUBLICAR. No se conocen A ni C.",
  "answer": "A Y C SON CORRECTAS"
 },
 {
  "id": "TS-23",
  "original": 23,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "CREAR UN AMBIENTE DE TRABAJO SEGURO ES",
  "status": "PENDIENTE — NO PUBLICAR. Faltan alternativas originales.",
  "answer": "TODAS SON CORRECTAS"
 },
 {
  "id": "TS-24",
  "original": 24,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "PARA LOGRAR EL MANEJO DE TAREAS SEGURAS ES FUNDAMENTAL",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "PARA LOGRAR EL MANEJO DE TAREAS SEGURAS ES FUNDAMENTAL",
   "optionA": "EL CUMPLIMIENTO DE METAS SIN COMUNICACIÓN CON LA SUPERVISIÓN",
   "optionB": "LA COORDINACIÓN LIMITADA A LA ENTREGA DE EQUIPOS",
   "optionC": "LA ASIGNACIÓN DE TAREAS SIN PARTICIPACIÓN DEL TRABAJADOR",
   "optionD": "LA CONFIANZA, EL LIDERAZGO Y LA BUENA COMUNICACIÓN ENTRE EL TRABAJADOR Y EL SUPERVISOR",
   "correctOption": "D"
  }
 },
 {
  "id": "TS-25",
  "original": 25,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "EN LA PLANIFICACION DEL TRABAJO SE DEBE CONSIDERAR",
  "status": "PENDIENTE — NO PUBLICAR. Faltan alternativas originales.",
  "answer": "TODAS LAS ANTERIORES"
 },
 {
  "id": "TS-26",
  "original": 26,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "CUALES SON LAS RESPONSABILIDADES PARA REALIZAR UNA TAREA SEGURA",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "CUALES SON LAS RESPONSABILIDADES PARA REALIZAR UNA TAREA SEGURA",
   "optionA": "PLANIFICAR Y ASIGNAR LA TAREA SIN MONITOREAR SU EJECUCIÓN",
   "optionB": "PLANIFICAR, ASIGNAR, ACEPTAR, CREAR UN AMBIENTE SEGURO, SEGUIR EL PLAN, EMPODERAR A LOS TRABAJADORES Y MONITOREAR LA TAREA",
   "optionC": "ACEPTAR Y EJECUTAR LA TAREA SIN REVISAR LOS CONTROLES",
   "optionD": "REGISTRAR LOS RESULTADOS SIN PLANIFICAR NI ASIGNAR RESPONSABILIDADES",
   "correctOption": "B"
  }
 },
 {
  "id": "TS-27",
  "original": 27,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "EN LA ETAPADE ACEPTACION DE TAREA QUIEN EMPODERA AL TRABAJADOR A LEVANTAR LA MANO",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "EN LA ETAPADE ACEPTACION DE TAREA QUIEN EMPODERA AL TRABAJADOR A LEVANTAR LA MANO",
   "optionA": "VISITANTE",
   "optionB": "PROVEEDOR DE MATERIALES",
   "optionC": "SUPERVISOR",
   "optionD": "PERSONAL DE CONTROL DE ACCESO",
   "correctOption": "C"
  }
 },
 {
  "id": "TS-28",
  "original": 28,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "PARA QUE TIPO DE TRABAJO SE RECOMIENDA REALIZAR UN CPORTS",
  "status": "PENDIENTE — NO PUBLICAR. Faltan alternativas originales.",
  "answer": "TODAS SON CORRECTAS"
 },
 {
  "id": "TS-29",
  "original": 29,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "QUIEN TIENE LA RESPONSABILIDAD DE CREAR UN AMBIENTE DE TRABAJO SEGURO",
  "status": "PENDIENTE — NO PUBLICAR. La seguridad es responsabilidad compartida; validar el alcance del estándar.",
  "answer": "TRABAJADORES"
 },
 {
  "id": "TS-30",
  "original": 30,
  "topicCode": "TEC_TAREAS_SEGURAS",
  "statement": "CUANDO SE UTILIZA UN ANALISIS DE TRABAJO SEGURO (ATS)",
  "status": "PENDIENTE — NO PUBLICAR. Validar criterio y documentación aplicables según procedimiento vigente.",
  "answer": "PARA TRABAJOS NO RUTINARIOS"
 },
 {
  "id": "MP-01",
  "original": 1,
  "topicCode": "TEC_MATPEL",
  "statement": "DEFINICION DE MATERIALES PELIGROS SEGÚN LA NFPA",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "DEFINICION DE MATERIALES PELIGROS SEGÚN LA NFPA",
   "optionA": "UNA SUSTANCIA QUE SOLO PUEDE CAUSAR DAÑOS CUANDO ES RADIACTIVA",
   "optionB": "UNA SUSTANCIA QUE SOLO REPRESENTA PELIGRO EN ESTADO GASEOSO",
   "optionC": "UNA SUSTANCIA ( SOLIDA, LIQUIDA O GASEOSA) QUE CUANDO SE LIBERA ES CAPAZ DE CREAR DAÑOS A LAS PERSONAS, EL MEDIO AMBIENTE Y LA PROPIEDAD",
   "optionD": "UNA SUSTANCIA QUE ÚNICAMENTE CAUSA DAÑOS A LA PROPIEDAD",
   "correctOption": "C"
  }
 },
 {
  "id": "MP-02",
  "original": 2,
  "topicCode": "TEC_MATPEL",
  "statement": "MENSIONA UNA CONSECUENCIA SOBRE LA EXPOSICION A MATERIALES PELIGROSOS",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "MENSIONA UNA CONSECUENCIA SOBRE LA EXPOSICION A MATERIALES PELIGROSOS",
   "optionA": "MEJORA DE LA CAPACIDAD RESPIRATORIA",
   "optionB": "AUMENTO DE LA RESISTENCIA DE LA PIEL A LOS AGENTES CORROSIVOS",
   "optionC": "DISMINUCIÓN DE LA EXPOSICIÓN POR CONTACTO DIRECTO SIN MEDIDAS DE PROTECCIÓN",
   "optionD": "QUEMADURAS QUIMICAS (ACIDOS/ ALCALINOS)",
   "correctOption": "D"
  }
 },
 {
  "id": "MP-03",
  "original": 3,
  "topicCode": "TEC_MATPEL",
  "statement": "QUE SIGNIFICA SGA",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE SIGNIFICA SGA",
   "optionA": "SISTEMA GLOBALMENTE ARMONIZADO",
   "optionB": "SISTEMA GENERAL DE ALMACENAMIENTO",
   "optionC": "SISTEMA DE GESTIÓN AMBIENTAL",
   "optionD": "SISTEMA GENERAL DE AUTORIZACIONES",
   "correctOption": "A"
  }
 },
 {
  "id": "MP-04",
  "original": 4,
  "topicCode": "TEC_MATPEL",
  "statement": "QUE SIGNIFICA HDS Y CUANTAS SECCIONES DEBEN TENER",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE SIGNIFICA HDS Y CUANTAS SECCIONES DEBEN TENER",
   "optionA": "HOJA DE DISTRIBUCIÓN DE SUSTANCIAS, 8 SECCIONES",
   "optionB": "HOJA DE SEGURIDAD 16 SECCIONES",
   "optionC": "HOJA DE SEGURIDAD, 10 SECCIONES",
   "optionD": "HOJA DE SEGURIDAD, 12 SECCIONES",
   "correctOption": "B"
  }
 },
 {
  "id": "MP-05",
  "original": 5,
  "topicCode": "TEC_MATPEL",
  "statement": "ES UNA PLACA QUE COMPRENDE 4 COLORES Y ES UTILIZADA POR BOMBEROS Y RESCATISTAS",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "ES UNA PLACA QUE COMPRENDE 4 COLORES Y ES UTILIZADA POR BOMBEROS Y RESCATISTAS",
   "optionA": "ETIQUETA DE INSPECCIÓN TRIMESTRAL",
   "optionB": "SEÑAL DE TRÁNSITO REGLAMENTARIA",
   "optionC": "ROMBO NFPA 704",
   "optionD": "PANEL DE IDENTIFICACIÓN DE RUTAS DE EVACUACIÓN",
   "correctOption": "C"
  }
 },
 {
  "id": "MP-06",
  "original": 6,
  "topicCode": "TEC_MATPEL",
  "statement": "ACERCA DEL PROCEDIMIENTO PARA CONTROL DE DERRAMES PEQUEÑOS MARQUE LA AFIRMACION CORRECTA",
  "status": "PENDIENTE — NO PUBLICAR. Secuencia operativa específica: validar procedimiento y competencias antes de publicar.",
  "answer": "EVALUAR EL EVENTO, SELECCIÓN DE EPP, CONTECION, AISLAR EL AREA, CONTROL DEL DERRAME, DISPOSICION DE RESIDUOS, DESCONTAMINE, REPORTE, REMEDIACION, REPONER MATERIALES."
 },
 {
  "id": "MP-07",
  "original": 7,
  "topicCode": "TEC_MATPEL",
  "statement": "QUIENES PUEDEN ACCIONAR EL PROCEDIMIENTO EN CASO DE DERRAMES PEQUEÑOS",
  "status": "PENDIENTE — NO PUBLICAR. No toda persona puede intervenir sin capacitación, autorización y evaluación de riesgos; validar.",
  "answer": "TODO TRABAJADOR DE MMG/ EMPRESAS CONTRATISTAS"
 },
 {
  "id": "MP-08",
  "original": 8,
  "topicCode": "TEC_MATPEL",
  "statement": "MARCA LA ALTERNATIVA INCORRECTA",
  "status": "PENDIENTE — NO PUBLICAR. Enunciado sin contexto suficiente ni alternativas originales.",
  "answer": "LAS AREAS DE ALMACENAMIENTO DEBEN ESTAR SIEMPRE ABIERTAS"
 },
 {
  "id": "MP-09",
  "original": 9,
  "topicCode": "TEC_MATPEL",
  "statement": "CUAL ES EL SISTEMA DE SEÑALIZACION Y ETIQUETADO QUE SE UTILIZA PARA EL ALMACENAMIENTO DE SUSTANCIAS PELIGROSAS EN BAMBAS",
  "status": "PENDIENTE — NO PUBLICAR. Validar sistema de etiquetado exigido en Las Bambas.",
  "answer": "ETIQUETA SGA"
 },
 {
  "id": "MP-10",
  "original": 10,
  "topicCode": "TEC_MATPEL",
  "statement": "SEGÚN LA CLASIFICACION DE RESIDUOS SOLIDOS QUE TIPO DE RESIDUOS DEPOSITAREMOS EN EL CONTENEDOR ROJO",
  "status": "PENDIENTE — NO PUBLICAR. Validar código de colores vigente y naturaleza de los residuos.",
  "answer": "MATERIALES PELIGROS"
 },
 {
  "id": "MP-11",
  "original": 11,
  "topicCode": "TEC_MATPEL",
  "statement": "QUE ES UN MATERIAL PELIGROSO SEGÚN EL PROCEDIMIENTO COMUN DE GESTION DE MATPEL MMG LAS BAMBAS",
  "status": "PENDIENTE — NO PUBLICAR. Validar definición del procedimiento MMG.",
  "answer": "MATERIAL QUE PUEDE TENER UN EFECTO ADVERSO A LA SALUD DEL TRABAJADOR"
 },
 {
  "id": "MP-12",
  "original": 12,
  "topicCode": "TEC_MATPEL",
  "statement": "CUALES SON LAS VIAS DE EXPOSICION DE MATERIALES PELIGROSOS",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "CUALES SON LAS VIAS DE EXPOSICION DE MATERIALES PELIGROSOS",
   "optionA": "RESPIRATORIA Y DIGESTIVA ÚNICAMENTE",
   "optionB": "RESPIRATORIA,CONTACTO DIRECTO, DIGESTIVA, PARENTERAL",
   "optionC": "CONTACTO DIRECTO Y RESPIRATORIA ÚNICAMENTE",
   "optionD": "DIGESTIVA, RESPIRATORIA Y CONTACTO DIRECTO ÚNICAMENTE",
   "correctOption": "B"
  }
 },
 {
  "id": "MP-13",
  "original": 13,
  "topicCode": "TEC_MATPEL",
  "statement": "CUAL NO ES UNA PARTE DE LA ETIQUETA DEL SGA",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "CUAL NO ES UNA PARTE DE LA ETIQUETA DEL SGA",
   "optionA": "PICTOGRAMAS DE PELIGRO",
   "optionB": "PALABRA DE ADVERTENCIA",
   "optionC": "NUMERO DE SERIE DEL PRODUCTO",
   "optionD": "INDICACIONES DE PELIGRO",
   "correctOption": "C"
  }
 },
 {
  "id": "MP-14",
  "original": 14,
  "topicCode": "TEC_MATPEL",
  "statement": "CUANTO VOLUMEN DEBE RETENER POR LO MENOS LA SEGUNDA CONTENSION",
  "status": "PENDIENTE — NO PUBLICAR. Validar capacidad de contención y base del porcentaje.",
  "answer": "110%"
 },
 {
  "id": "MP-15",
  "original": 15,
  "topicCode": "TEC_MATPEL",
  "statement": "PARA EL TRANSPORTE DE MERCANCIAS PELIGROSAS, NOS BASAMOS EN EL LIBRO NARANJA DE LAS NACIONES UNIDAS, LA CUAL CLASIFICA LOS MATERIALES PELIGROSOS EN ___________ Y LA CLASE 3 ES ______",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "PARA EL TRANSPORTE DE MERCANCIAS PELIGROSAS, NOS BASAMOS EN EL LIBRO NARANJA DE LAS NACIONES UNIDAS, LA CUAL CLASIFICA LOS MATERIALES PELIGROSOS EN ___________ Y LA CLASE 3 ES ______",
   "optionA": "9 CLASES, CLASE 3 LIQUIDOS INFLAMABLES",
   "optionB": "8 CLASES, CLASE 3 GASES",
   "optionC": "9 CLASES, CLASE 3 SÓLIDOS INFLAMABLES",
   "optionD": "10 CLASES, CLASE 3 SUSTANCIAS CORROSIVAS",
   "correctOption": "A"
  }
 },
 {
  "id": "MP-16",
  "original": 16,
  "topicCode": "TEC_MATPEL",
  "statement": "LAS HDS SON IMPORTANTES EN EL CONTEXTO DE MATERIALES PELIGROSOS, INDICAR UNA DE SUS CARACTERISTICAS PRICIPALES",
  "status": "PENDIENTE — NO PUBLICAR. Validar vigencia de HDS según procedimiento específico.",
  "answer": "NO DEBE SER MAYOR DE 4 AÑOS DESDE SU ULTIMA EVALUACION"
 },
 {
  "id": "MP-17",
  "original": 17,
  "topicCode": "TEC_MATPEL",
  "statement": "QUE ES UNA HOJA DE EVALUACION MATPEL",
  "status": "PENDIENTE — NO PUBLICAR. Validar definición interna.",
  "answer": "ES UN CONTROL DE LAS BAMBAS PARA EL INGRESO, MENEJO Y RESPONSABILIDADES DE LOS MATERIALES PELIGROSOS"
 },
 {
  "id": "MP-18",
  "original": 18,
  "topicCode": "TEC_MATPEL",
  "statement": "CUANDO ES UN DERRAME GRANDE",
  "status": "PENDIENTE — NO PUBLICAR. Validar umbrales y criterios de gravedad; no usar como instrucción operativa.",
  "answer": "DERRAMES MAYORES A 208 LITROS O 300 KILOGRAMOS"
 },
 {
  "id": "MP-19",
  "original": 19,
  "topicCode": "TEC_MATPEL",
  "statement": "QUE SIGNIFICA EL COLOR ROJO DE ROMBO NFPA",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE SIGNIFICA EL COLOR ROJO DE ROMBO NFPA",
   "optionA": "INFLAMABLE",
   "optionB": "PELIGRO PARA LA SALUD",
   "optionC": "INESTABILIDAD O REACTIVIDAD",
   "optionD": "RIESGOS ESPECIALES",
   "correctOption": "A"
  }
 },
 {
  "id": "MP-20",
  "original": 20,
  "topicCode": "TEC_MATPEL",
  "statement": "CUANTAS CLASES DE MATERIALES PELIGROSOS CONSIDERA EL LIBRO NARANJA DE LAS NACIONES UNIDAS",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "CUANTAS CLASES DE MATERIALES PELIGROSOS CONSIDERA EL LIBRO NARANJA DE LAS NACIONES UNIDAS",
   "optionA": "6 CLASES",
   "optionB": "9 CLASES",
   "optionC": "8 CLASES",
   "optionD": "10 CLASES",
   "correctOption": "B"
  }
 },
 {
  "id": "MP-21",
  "original": 21,
  "topicCode": "TEC_MATPEL",
  "statement": "MARCA LA ALTERNATIVA INCORRECTA",
  "status": "PENDIENTE — NO PUBLICAR. Enunciado sin contexto suficiente ni alternativas originales.",
  "answer": "NO DEBE DE HABER SEÑALIZACION Y ETIQUETADO"
 },
 {
  "id": "MP-22",
  "original": 22,
  "topicCode": "TEC_MATPEL",
  "statement": "PORQUE CAUSAN DAÑO LOS MATERIALES PELIGROSOS",
  "status": "PENDIENTE — NO PUBLICAR. Respuesta parcial: los materiales peligrosos pueden causar daño por múltiples mecanismos.",
  "answer": "EMISION DE VAPOR TOXICO INODOROS QUE NO HA SIDO DETECTADO"
 },
 {
  "id": "MP-23",
  "original": 23,
  "topicCode": "TEC_MATPEL",
  "statement": "QUE AREAS DEBEN REVISAR Y APROBAR LA HOJA DE EVALUACION DE MATPEL",
  "status": "PENDIENTE — NO PUBLICAR. Validar áreas responsables vigentes.",
  "answer": "SALUD OCUPACIONAL, HIGIENE OCUPACIONAL, MEDIO AMBIENTE Y RESPUESTA A EMERGENCIA"
 },
 {
  "id": "MP-24",
  "original": 24,
  "topicCode": "TEC_MATPEL",
  "statement": "EL SISTEMA GLOBALMENTE ARMONIZADO (SGA) CLASIFICA A LOS PRODUCTOS QUIMICOS EN",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "EL SISTEMA GLOBALMENTE ARMONIZADO (SGA) CLASIFICA A LOS PRODUCTOS QUIMICOS EN",
   "optionA": "POR ORIGEN, PRECIO Y VOLUMEN",
   "optionB": "FISICO, PELIGROSO PARA LA SALUD, AMBIENTALES",
   "optionC": "POR TAMAÑO, COLOR Y FABRICANTE",
   "optionD": "POR PRESENTACIÓN COMERCIAL, PESO Y FECHA DE COMPRA",
   "correctOption": "B"
  }
 },
 {
  "id": "MP-25",
  "original": 25,
  "topicCode": "TEC_MATPEL",
  "statement": "SI SE LLEGARAN A DERRAMAR 208 LITROS DE X SUSTANCIA LIQUIDA, QUE TIPO DE DERRAME CONSIDERAMOS",
  "status": "PENDIENTE — NO PUBLICAR. Validar clasificación y criterios de riesgo; el volumen no basta por sí solo.",
  "answer": "PEQUEÑO"
 },
 {
  "id": "MP-26",
  "original": 26,
  "topicCode": "TEC_MATPEL",
  "statement": "CUAL ES LA DEFINICION DE UN MATERIAL PELIGROSO",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "CUAL ES LA DEFINICION DE UN MATERIAL PELIGROSO",
   "optionA": "SUSTANCIA PELIGROSA SOLO SI SE ENCUENTRA EN ESTADO GASEOSO",
   "optionB": "MATERIAL QUE ÚNICAMENTE PUEDE AFECTAR LOS EQUIPOS",
   "optionC": "SUSTANCIA QUE SOLO PRESENTA PELIGRO SI SE ENCUENTRA A ALTA TEMPERATURA",
   "optionD": "SUSTACIA QUE, EN CUALQUIER ESTADO FISICO Y POR SUS CARACTERISTICAS PONEN EN RIESGO LA SALUD, EL MEDIO AMBIENTE Y PROPIEDADES AL SER LIBERADOS",
   "correctOption": "D"
  }
 },
 {
  "id": "MP-27",
  "original": 27,
  "topicCode": "TEC_MATPEL",
  "statement": "QUE ES UNA SUSTANCIA QUIMICA",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE ES UNA SUSTANCIA QUIMICA",
   "optionA": "ES UN TIPO DE MATERIA QUIMICAMENTE HOMOGENEA Y QUE POSEE UNA COMPOSICION QUIMICA FIJA",
   "optionB": "MEZCLA DE COMPOSICIÓN VARIABLE",
   "optionC": "MATERIAL FORMADO NECESARIAMENTE POR VARIAS FASES VISIBLES",
   "optionD": "CONJUNTO DE MATERIALES SIN COMPOSICIÓN QUÍMICA DEFINIDA",
   "correctOption": "A"
  }
 },
 {
  "id": "MP-28",
  "original": 28,
  "topicCode": "TEC_MATPEL",
  "statement": "QUE SE ENTIENDE POR AISLAMIENTO EN INCIDENTES CON MATERIALES PELIGROSOS",
  "status": "PENDIENTE — NO PUBLICAR. Definición de aislamiento se superpone con evacuación; validar distinción.",
  "answer": "ACCION DE ALEJAR A LAS PERSONAS DE LAS AREAS AFECTADAS POR LA LIBERACION DE UN PRODUCTO PELIGROSO"
 },
 {
  "id": "MP-29",
  "original": 29,
  "topicCode": "TEC_MATPEL",
  "statement": "A QUE SE LE DENOMINA INCIDENTE POR MATERIAL PELIGROSO",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "A QUE SE LE DENOMINA INCIDENTE POR MATERIAL PELIGROSO",
   "optionA": "RECEPCIÓN PROGRAMADA DE MATERIALES SIN LIBERACIÓN",
   "optionB": "INVENTARIO RUTINARIO DE SUSTANCIAS DEBIDAMENTE ALMACENADAS",
   "optionC": "EVENTO NO DESEADO QUE INVOLUCRA LA LIBERACION DE MATERIALES PELIGROSOS",
   "optionD": "TRASLADO AUTORIZADO SIN PÉRDIDA DE CONTENCIÓN",
   "correctOption": "C"
  }
 },
 {
  "id": "MP-30",
  "original": 30,
  "topicCode": "TEC_MATPEL",
  "statement": "QUE SON LOS VAPORES",
  "status": "PENDIENTE — NO PUBLICAR. Los vapores también se generan por evaporación sin calentamiento intencional; clave cuestionable.",
  "answer": "SON SUSTANCIAS LIQUIDAS QUE DEBEN SER CALENTADAS PARA PASAR AL ESTADO GASEOSO"
 },
 {
  "id": "MP-31",
  "original": 31,
  "topicCode": "TEC_MATPEL",
  "statement": "QUE SE ENTIENDE POR EVACUACION EN INCIDENTES CON MATERIALES PELIGROSOS",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE SE ENTIENDE POR EVACUACION EN INCIDENTES CON MATERIALES PELIGROSOS",
   "optionA": "ACCION DE RETIRAR A LAS PERSONAS DE LAS AREAS AFECTADAS POR LA LIBERACION DE UN PRODUCTO PELIGROSO",
   "optionB": "INGRESO DE PERSONAS AL ÁREA AFECTADA",
   "optionC": "REANUDACIÓN DE LABORES EN EL ÁREA AFECTADA",
   "optionD": "REGISTRO DE INVENTARIO DE SUSTANCIAS SIN RETIRAR PERSONAS",
   "correctOption": "A"
  }
 },
 {
  "id": "MP-32",
  "original": 32,
  "topicCode": "TEC_MATPEL",
  "statement": "INDIQUE CUALES SON LOS RIESGOS DE LOS MATERIALES PELIGROSOS",
  "status": "PENDIENTE — NO PUBLICAR. Faltan alternativas originales.",
  "answer": "TODAS LAS ANTERIORES"
 },
 {
  "id": "MD-01",
  "original": 1,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "QUE SE ENTIENDE POR EFECTO TUNEL",
  "status": "PENDIENTE — NO PUBLICAR. La clave no define efecto túnel; es reducción del campo visual.",
  "answer": "REDUCION DE VELOCIDAD"
 },
 {
  "id": "MD-02",
  "original": 2,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "LOS VEHICULOS DE EMERGENCIA TIENEN PRIORIDAD DE PASO CUANDO",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "LOS VEHICULOS DE EMERGENCIA TIENEN PRIORIDAD DE PASO CUANDO",
   "optionA": "CUANDO SE ENCUENTRAN ESTACIONADOS SIN SEÑALES DE EMERGENCIA",
   "optionB": "CUANDO CIRCULAN SIN SEÑALES DE EMERGENCIA POR UNA VÍA PREFERENTE",
   "optionC": "CUANDO TRANSPORTAN PERSONAL SIN ESTAR ATENDIENDO UNA EMERGENCIA",
   "optionD": "CUANDO TIENEN ACTIVADO LAS SEÑALES AUDIBLES Y VISIBLES",
   "correctOption": "D"
  }
 },
 {
  "id": "MD-03",
  "original": 3,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "EL REPOSACABEZAS ES IMPORTANTE DURANTE LA CONDUCCION, PORQUEN REDUCE EL EFECTO LATIGAZO EN UN ACCIDENTE DE TRANSITO",
  "status": "PENDIENTE — NO PUBLICAR. El original es verdadero/falso; el formulario requiere cuatro alternativas. No inventar opciones equivalentes.",
  "answer": "VERDADERO"
 },
 {
  "id": "MD-04",
  "original": 4,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "QUE HACER CUANDO ENFRENTA CONDICIONES CLIMATICAS ADVERSAS",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE HACER CUANDO ENFRENTA CONDICIONES CLIMATICAS ADVERSAS",
   "optionA": "MANTENER LA VELOCIDAD Y REDUCIR LA DISTANCIA DE SEGUIMIENTO",
   "optionB": "REDUCIR LA VELOCIDAD Y AUMENTAR LA DISTANCIA DE SEGUIMIENTO",
   "optionC": "INCREMENTAR LA VELOCIDAD PARA ATRAVESAR MÁS RÁPIDO LA ZONA",
   "optionD": "MANTENER LA DISTANCIA HABITUAL SIN ADAPTAR LA VELOCIDAD",
   "correctOption": "B"
  }
 },
 {
  "id": "MD-05",
  "original": 5,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "CUAL NO ES PARTE DE LAS TRES ETAPAS DE UN IMPACTO",
  "status": "PENDIENTE — NO PUBLICAR. Validar nomenclatura de las tres etapas.",
  "answer": "ROTACIONAL"
 },
 {
  "id": "MD-06",
  "original": 6,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "CUAL ES EL ORDEN DE LOS COLORES DE INSPECCION TRIMESTRAL DE HERRAMIENTAS Y EQUIPOS",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "CUAL ES EL ORDEN DE LOS COLORES DE INSPECCION TRIMESTRAL DE HERRAMIENTAS Y EQUIPOS",
   "optionA": "VERDE, ROJO, AMARILLO Y AZUL",
   "optionB": "AZUL, AMARILLO, ROJO Y VERDE",
   "optionC": "AMARILLO, AZUL, VERDE Y ROJO",
   "optionD": "ROJO,VERDE,AZUL Y AMARILLO",
   "correctOption": "D"
  }
 },
 {
  "id": "MD-07",
  "original": 7,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "CUANTO ES LA DISTACIA SEGURA DE SEGUIMIENTO DE VEHICULO A VEHICULO",
  "status": "PENDIENTE — NO PUBLICAR. Validar regla específica de mina y condiciones de aplicación.",
  "answer": "50M"
 },
 {
  "id": "MD-08",
  "original": 8,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "EL CINTURON DE SEGURIDAD DE UN VEHICULO SE CONSIDERA COMO",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "EL CINTURON DE SEGURIDAD DE UN VEHICULO SE CONSIDERA COMO",
   "optionA": "SISTEMA DE SEGURIDAD ACTIVA",
   "optionB": "SISTEMA DE SEGURIDAD PASIVO",
   "optionC": "SISTEMA DE PROPULSIÓN",
   "optionD": "SISTEMA DE DIRECCIÓN",
   "correctOption": "B"
  }
 },
 {
  "id": "MD-09",
  "original": 9,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "EL MANEJO AGRESIVO IMPLICA",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "EL MANEJO AGRESIVO IMPLICA",
   "optionA": "CONTROL PREVENTIVO DE LAS EMOCIONES",
   "optionB": "PLANIFICACIÓN ANTICIPADA DE LAS MANIOBRAS",
   "optionC": "PERDIDA DE CONTROL EMOCIONAL",
   "optionD": "RESPETO DE LA DISTANCIA DE SEGUIMIENTO",
   "correctOption": "C"
  }
 },
 {
  "id": "MD-10",
  "original": 10,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "CUANTOS NIVELES DE EXCESO DE VELOCIDAD CONTEMPLA EL RIT",
  "status": "PENDIENTE — NO PUBLICAR. Validar RIT vigente.",
  "answer": "NIVEL 1,2 Y 3"
 },
 {
  "id": "MD-11",
  "original": 11,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "LA DISTANCIA DE REACCION ES",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "LA DISTANCIA DE REACCION ES",
   "optionA": "LA DISTANCIA RRECORRIDA MIENTRAS DEMORA EN PISAR EL PEDAL DE FRENO",
   "optionB": "LA DISTANCIA RECORRIDA DESDE EL INICIO DEL FRENADO HASTA DETENERSE",
   "optionC": "LA DISTANCIA RECORRIDA DURANTE EL ESTACIONAMIENTO",
   "optionD": "LA DISTANCIA TOTAL RECORRIDA DESDE QUE PERCIBE EL PELIGRO HASTA DETENERSE",
   "correctOption": "A"
  }
 },
 {
  "id": "MD-12",
  "original": 12,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "QUE ES EL EXCESO DE VELOCIDAD",
  "status": "PENDIENTE — NO PUBLICAR. La definición no equivale a exceder el límite permitido; revisar.",
  "answer": "AQUELLA VELOCIDAD EN LA CUAL EL CONDUCTOR PIERDE EL CONTROL DEL VEHICULO"
 },
 {
  "id": "MD-13",
  "original": 13,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "LA SEÑAL DE TRANSITO REGULADORA CUMPLE CON",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "LA SEÑAL DE TRANSITO REGULADORA CUMPLE CON",
   "optionA": "INFORMA DESTINOS Y SERVICIOS DISPONIBLES",
   "optionB": "ADVIERTE SOBRE POSIBLES PELIGROS EN LA VÍA",
   "optionC": "RESTRINGE, LIMITA, PROHIBE EL USO DE LA VIA",
   "optionD": "INDICA DISTANCIAS A LOCALIDADES Y RUTAS",
   "correctOption": "C"
  }
 },
 {
  "id": "MD-14",
  "original": 14,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "TRANSITAR EN LAS CARRETERAS, COMUNIDADES U OTRAS VIAS A EXCESO DE VELOCIDAD SERA CONSIDERADA",
  "status": "PENDIENTE — NO PUBLICAR. Validar clasificación de infracciones vigente.",
  "answer": "FALTA GRAVE"
 },
 {
  "id": "MD-15",
  "original": 15,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "EL CORRECTO USO DEL CINTURON DE SEGURIDAD NOS OFRECE",
  "status": "PENDIENTE — NO PUBLICAR. El porcentaje carece de contexto; no usar como probabilidad universal.",
  "answer": "50% DE PROBABILIDAD DE SUPERVIVENCIA"
 },
 {
  "id": "MD-16",
  "original": 16,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "QUE ES EL MANEJO DEFENSIVO",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE ES EL MANEJO DEFENSIVO",
   "optionA": "CONDUCIR PRIORIZANDO EXCLUSIVAMENTE EL TIEMPO DE LLEGADA",
   "optionB": "MANEJAR PARA EVITAR ACCIDENTES",
   "optionC": "CONDUCIR CONFIANDO ÚNICAMENTE EN LA REACCIÓN DE OTROS USUARIOS",
   "optionD": "CONDUCIR ATENDIENDO SOLO A LAS CONDICIONES DEL VEHÍCULO",
   "correctOption": "B"
  }
 },
 {
  "id": "MD-17",
  "original": 17,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "DE LAS PERSONALIDADES DE LOS CONDUCTORES, CUAL NO ES UNA RESPONSABILIDAD",
  "status": "PENDIENTE — NO PUBLICAR. Enunciado ambiguo y error de transcripción aparente.",
  "answer": "ASEGURAR EMTREGA DEL RIT Y MANTENER REGISTRO DE ENTREGA"
 },
 {
  "id": "MD-18",
  "original": 18,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "CUALES SON LOS TRES PASOS PARA RECUPERAR EL CONTROL EMOCIONAL",
  "status": "PENDIENTE — NO PUBLICAR. Validar metodología exacta del curso.",
  "answer": "REFLEXIONAR, REFORMULAR, REFOCALIZAR"
 },
 {
  "id": "MD-19",
  "original": 19,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "CON REFERENCIA AL CODIGO DE TOQUE DE BOCINA, TOCAR TRES VECES ES PARA",
  "status": "PENDIENTE — NO PUBLICAR. Validar código de bocina vigente.",
  "answer": "LA ACCION DE RETROCESO"
 },
 {
  "id": "MD-20",
  "original": 20,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "SON BUENOS COMPAÑEROS DE VIAJE",
  "status": "PENDIENTE — NO PUBLICAR. El PDF indica N/A: no hay respuesta utilizable.",
  "answer": "N/A"
 },
 {
  "id": "MD-21",
  "original": 21,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "SE CONSIDERA EXESO DE VELOCIDADNIVEL I",
  "status": "PENDIENTE — NO PUBLICAR. Validar umbral del RIT vigente.",
  "answer": "EXEDER LA VELOCIDAD DE 1 A 5 KM/H"
 },
 {
  "id": "MD-22",
  "original": 22,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "QUE ES EL RIESGO",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE ES EL RIESGO",
   "optionA": "LA FUENTE O SITUACIÓN CON CAPACIDAD DE PRODUCIR DAÑO",
   "optionB": "LA MEDIDA UTILIZADA PARA CONTROLAR UN PELIGRO",
   "optionC": "EL REGISTRO DE UNA INSPECCIÓN PREVENTIVA",
   "optionD": "ES LA PROBABILIDAD QUE EL PELIGRO SE MATERIALICE EN DETERMINADAS CONDICIONES Y GENERE DAÑOS A LAS PERSONAS, EQUIPOS Y MEDIO AMBIENTE",
   "correctOption": "D"
  }
 },
 {
  "id": "MD-23",
  "original": 23,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "LA FUNCION DEL AIRBAG ES",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "LA FUNCION DEL AIRBAG ES",
   "optionA": "ABSORVER LA ENERGIA DEL CHOQUE Y AYUDA A PROTEGER LA CABEZA, CUELLO Y TORAX",
   "optionB": "EVITAR QUE LAS RUEDAS SE BLOQUEEN DURANTE EL FRENADO",
   "optionC": "CONTROLAR LA TRAYECTORIA DEL VEHÍCULO MEDIANTE LA DIRECCIÓN",
   "optionD": "DETECTAR LA PRESIÓN DE LOS NEUMÁTICOS",
   "correctOption": "A"
  }
 },
 {
  "id": "MD-24",
  "original": 24,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "UNA INFRACCION GRAVE POR SEGUNDA VEZ TENDRA COMO SANCION",
  "status": "PENDIENTE — NO PUBLICAR. Validar sanción del RIT vigente.",
  "answer": "SUSPENSION DE LA LICENCIA INTERNA POR 30 DIAS Y REINDUCCION DE MANEJO DEFENSIVO"
 },
 {
  "id": "MD-25",
  "original": 25,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "QUE CONDICIONES FISICAS PUEDEN AFECTAR LA CONDUCCION",
  "status": "PENDIENTE — NO PUBLICAR. Faltan alternativas originales.",
  "answer": "TODAS SON CORRECTAS"
 },
 {
  "id": "MD-26",
  "original": 26,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "QUE ES LA DISTACIA DE FRENADO",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE ES LA DISTACIA DE FRENADO",
   "optionA": "LA DISTANCIA RECORRIDA ANTES DE COMENZAR A FRENAR",
   "optionB": "LA DISTANCIA RECORRIDA DURANTE EL TIEMPO DE PERCEPCIÓN",
   "optionC": "LA DISTANCIA QUE SEPARA A DOS VEHÍCULOS ANTES DE UN PELIGRO",
   "optionD": "ES LA DISTANCIA QUE RECORRE EL VEHICULO MIENTRAS SE PISA EL PEDAL DE FRENO",
   "correctOption": "D"
  }
 },
 {
  "id": "MD-27",
  "original": 27,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "QUE ES SOMNOLENCIA",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE ES SOMNOLENCIA",
   "optionA": "ESTADO INTERMEDIO ENTRE EL SUEÑO Y LA VIGILIA",
   "optionB": "ESTADO DE ALERTA PLENA Y SOSTENIDA",
   "optionC": "ESTADO DE SUEÑO PROFUNDO",
   "optionD": "ESTADO DE CONCENTRACIÓN MÁXIMA Y SOSTENIDA",
   "correctOption": "A"
  }
 },
 {
  "id": "MD-28",
  "original": 28,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "QUE COLOR IDENTIFICA LAS SEÑALES TRANSITORIAS",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "QUE COLOR IDENTIFICA LAS SEÑALES TRANSITORIAS",
   "optionA": "FONDO AZUL Y PICTOGRAMA BLANCO",
   "optionB": "FONDO NARANJA PICTOGRAMA NEGRO",
   "optionC": "FONDO VERDE Y PICTOGRAMA BLANCO",
   "optionD": "FONDO ROJO Y PICTOGRAMA BLANCO",
   "correctOption": "B"
  }
 },
 {
  "id": "MD-29",
  "original": 29,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "CUANDO EXAMINA EL ESPACIO ENTRE UD. Y EL LIMITE DE VISIBILIDAD SE DIVIDE ENTRES DISTANCIAS, UNA VISION A LO LEJOS SIGNIFICA",
  "status": "PENDIENTE — NO PUBLICAR. Validar terminología exacta del curso.",
  "answer": "PLANEACION DE LA CONDUCCION"
 },
 {
  "id": "MD-30",
  "original": 30,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "CUANDO NO ES SINTOMA DE LA SOMNOLENCIA",
  "status": "PENDIENTE — NO PUBLICAR. Los cabeceos sí son un síntoma de somnolencia; clave incorrecta.",
  "answer": "CABECEOS"
 },
 {
  "id": "MD-31",
  "original": 31,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "LA INSPECCION DE PRE USO SE REALIZA",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "LA INSPECCION DE PRE USO SE REALIZA",
   "optionA": "ANTES DE LA JORNADA DE CONDUCCION",
   "optionB": "ÚNICAMENTE DESPUÉS DE FINALIZAR LA JORNADA",
   "optionC": "SOLO DESPUÉS DE UNA REPARACIÓN CORRECTIVA",
   "optionD": "EXCLUSIVAMENTE CUANDO EL VEHÍCULO PRESENTA UNA FALLA",
   "correctOption": "A"
  }
 },
 {
  "id": "MD-32",
  "original": 32,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "HASTA CUANTOS PUNTOS SIEGOS TIENE UN VEHICULO",
  "status": "PENDIENTE — NO PUBLICAR. Los puntos ciegos dependen del vehículo; validar contexto.",
  "answer": "4"
 },
 {
  "id": "MD-33",
  "original": 33,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "MARQUE LA ALTERNATIVA CORRECTA",
  "status": "PENDIENTE — NO PUBLICAR. Revisar fórmula y terminología; enunciado sin contexto.",
  "answer": "LA DISTANCIA DE DETENSION ES LA SUMATORIA DE RECEPCION, REACCION Y DETENCION"
 },
 {
  "id": "MD-34",
  "original": 34,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "EL CINTURON DE SEGURIDAD NO NOS OFRECE",
  "status": "PENDIENTE — NO PUBLICAR. Validar significado de soporte en el curso.",
  "answer": "SOPORTE"
 },
 {
  "id": "MD-35",
  "original": 35,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "PORQUE ES IMPORTANTE MANTENER LA DISTANCIA SEGURA DE SEGUIMIENTO",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "PORQUE ES IMPORTANTE MANTENER LA DISTANCIA SEGURA DE SEGUIMIENTO",
   "optionA": "PERMITE TENER TIEMPO Y ESPACIO ANTE LA MIOBRA TEMERARIA DEL VEHICULO QUE LO ANTECEDE",
   "optionB": "PERMITE AUMENTAR LA VELOCIDAD DE CIRCULACIÓN",
   "optionC": "PERMITE REDUCIR EL ESPACIO DISPONIBLE PARA REACCIONAR",
   "optionD": "PERMITE MANTENER LA MISMA VELOCIDAD QUE EL VEHÍCULO DELANTERO SIN EVALUAR RIESGOS",
   "correctOption": "A"
  }
 },
 {
  "id": "MD-36",
  "original": 36,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "LO PRIMERO QUE TENEMOS QUE TENER EN CUENTA CUANDO HACEMOS MANIOBRAS ES",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "LO PRIMERO QUE TENEMOS QUE TENER EN CUENTA CUANDO HACEMOS MANIOBRAS ES",
   "optionA": "QUE SEA RÁPIDA AUNQUE NO SE HAYA COMPROBADO SU SEGURIDAD",
   "optionB": "TIENE QUE SER SEGURA Y LEGAL",
   "optionC": "QUE SEA LA MÁS CORTA SIN IMPORTAR LA SEÑALIZACIÓN",
   "optionD": "QUE PERMITA LLEGAR PRIMERO AUNQUE SE INCUMPLAN LAS NORMAS",
   "correctOption": "B"
  }
 },
 {
  "id": "MD-37",
  "original": 37,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "CUALES SON LOS LOS FACTORES QUE INTERVIENEN EN EL MANEJO SEGURO.",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "CUALES SON LOS LOS FACTORES QUE INTERVIENEN EN EL MANEJO SEGURO.",
   "optionA": "FACTOR ECONÓMICO, COMERCIAL Y ADMINISTRATIVO",
   "optionB": "FACTOR DE HORARIO, COMBUSTIBLE Y PRESUPUESTO",
   "optionC": "FACTOR CONDUCTOR, VIA Y VEHICULO",
   "optionD": "FACTOR DOCUMENTAL, CONTABLE Y LOGÍSTICO",
   "correctOption": "C"
  }
 },
 {
  "id": "MD-38",
  "original": 38,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "CUAL ES LA FORMULA DE PREVENCION DE ACCIDENTES",
  "status": "PENDIENTE — NO PUBLICAR. Validar fórmula pedagógica exacta.",
  "answer": "RECONOCER, ENTERDER, ACTUAR"
 },
 {
  "id": "MD-39",
  "original": 39,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "CUANDO RECONOCEMOS EL PELIGRO NUESTRA VISION VE LO MAS LEJOS ENTONCES TENEMOS",
  "status": "PENDIENTE — NO PUBLICAR. Enunciado ambiguo; validar.",
  "answer": "PERCEPCION"
 },
 {
  "id": "MD-40",
  "original": 40,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "EL CORRECTO USO DEL CINTURON DE SEGURIDAD NOS OFRECE",
  "status": "PENDIENTE — NO PUBLICAR. Validar sentido de control y supervivencia.",
  "answer": "PROTECCION, CONTROL Y SUPERVIVENCIA"
 },
 {
  "id": "MD-41",
  "original": 41,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "CUAL ES EL FACTOR PREDOMINANTE FRENTE A UN ACCIDENTE DE TRANSITO",
  "status": "PENDIENTE — NO PUBLICAR. Validar fundamento y contexto estadístico.",
  "answer": "FACTOR HUMANO"
 },
 {
  "id": "MD-42",
  "original": 42,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "ESTAR DISTRAIDO SIGNIFICA",
  "status": "BORRADOR — revisar con instructor.",
  "question": {
   "statement": "ESTAR DISTRAIDO SIGNIFICA",
   "optionA": "MANTENER LA ATENCIÓN ENFOCADA EN LA CONDUCCIÓN",
   "optionB": "ANTICIPAR RIESGOS SIN DESVIAR LA ATENCIÓN",
   "optionC": "MANTENER VIGILANCIA ACTIVA DEL ENTORNO",
   "optionD": "TENER LA ATENSION DIVIDIDA",
   "correctOption": "D"
  }
 },
 {
  "id": "MD-43",
  "original": 43,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "LA VELOCIDAD MAXIMA PERMITIDA EN EL TRANSITO DE CENTROS POBLADOS ES DE",
  "status": "PENDIENTE — NO PUBLICAR. Validar RIT y señalización aplicable; no extrapolar a todos los centros poblados.",
  "answer": "20 KM"
 },
 {
  "id": "MD-44",
  "original": 44,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "QUE ES LA ACELERACION DEMORADA",
  "status": "PENDIENTE — NO PUBLICAR. Enunciado y definición ambiguos.",
  "answer": "EL TIEMPO QUE DEMORAS EN ACELERAR"
 },
 {
  "id": "MD-45",
  "original": 45,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "CUANTOS SEGUNDOS SE DEBE ADICIONAR POR CADA CONDICION ADVERSA ( DISTANCIA DE SEGUIMIENTO)",
  "status": "PENDIENTE — NO PUBLICAR. Validar regla de segundos adicionales del curso.",
  "answer": "1"
 },
 {
  "id": "MD-46",
  "original": 45,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "LA VELOCIDAD MAXIMA PERMITIDA EN EL CENTRO DE OPERACIONES MINA ES",
  "status": "PENDIENTE — NO PUBLICAR. Validar límite específico por zona, tipo de vía y señalización.",
  "answer": "60 KM/H"
 },
 {
  "id": "MD-47",
  "original": 46,
  "topicCode": "TEC_MANEJO_DEFENSIVO",
  "statement": "NO ES UNA RESPONSABILIDAD DEL OFICIAL DE AISLAMIENTO (OA)",
  "status": "PENDIENTE — NO PUBLICAR. Curso sin campo específico en el panel actual; conservar por separado.",
  "answer": "DAR LA AUTORIZACION PARA TRABAJAR DESPUES DE HABER REALIZADO EL AISLAMIENTO."
 }
];
export const CURSOS_CON_FUENTE=["TEC_SSO_AMBIENTE","TEC_TAREAS_SEGURAS","TEC_MATPEL","TEC_MANEJO_DEFENSIVO"] as const;
export function entradasCurso(code:string){return BANCO_PREPARADO.filter(r=>r.topicCode===code);}
export function preguntasPreparadas(code:string){return entradasCurso(code).flatMap(r=>r.question?[{id:r.id,...r.question}]:[]);}
