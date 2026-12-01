/** ROSTER: gestión y publicación por las áreas autorizadas del panel activo.
 * JEFE_OPERACIONES pertenece al grupo de Operaciones; no constituye una etapa de aprobación.
 * La revisión documental de ausencias sigue siendo responsabilidad de RR. HH. / ADMIN.
 */
export const ROLES_GESTION_ROSTER = ["ADMIN","OPERACIONES","JEFE_OPERACIONES","RRHH"] as const;
export const ROLES_PLAN_ROSTER = ROLES_GESTION_ROSTER;
export const ROLES_VALIDAR_ROSTER = ["ADMIN","RRHH"] as const;
export const ROLES_PUBLICAR_ROSTER = ROLES_GESTION_ROSTER;
export const ROLES_REGISTRAR_ROSTER = ROLES_GESTION_ROSTER;
export function permisosRoster(roles:readonly string[]){
 const canManage=ROLES_GESTION_ROSTER.some(r=>roles.includes(r));
 return {canPlan:canManage,canHR:ROLES_VALIDAR_ROSTER.some(r=>roles.includes(r)),canPublish:canManage};
}
