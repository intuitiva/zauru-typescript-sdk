export {
  addPermissionKeys,
  allPermissionKeysFromGroups,
  DEFAULT_SUPER_ADMIN_EMAIL_SUFFIXES,
  flattenPermissionRows,
  isValidPermissionKey,
  normalizeIdList,
  normalizePermissionKeys,
  removePermissionKeys,
  togglePermissionKey,
} from "./catalog.js";
export {
  emptyAccessContext,
  hasPermission,
  hasPermissionKey,
  isActiveWebappRow,
  isSuperAdminEmail,
} from "./access.js";
export {
  createWebappRbac,
  type AssignEmployeeRoleInput,
  type CreateRoleInput,
  type UpdateRoleInput,
  type WebappRbac,
} from "./createWebappRbac.js";
export {
  requirePermissionOrFail,
  requirePermissionOrMessage,
  type PermissionGateFail,
  type PermissionGateOk,
  type PermissionGateResult,
  type PermissionRbac,
} from "./permissionGate.js";
