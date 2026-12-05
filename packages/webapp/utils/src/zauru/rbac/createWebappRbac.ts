import { redirect, type Session } from "@remix-run/node";
import { handlePossibleAxiosErrors } from "@zauru-sdk/common";
import {
  createWebAppTableRegister,
  getHeaders,
  getVariablesByName,
  getWebAppRow,
  getWebAppTableRegisters,
  rbacSnapshotRedisKey,
  readRbacSnapshot,
  updateWebAppTableRegister,
  writeRbacSnapshot,
  deleteRbacSnapshot,
} from "@zauru-sdk/services";
import type {
  AxiosUtilsResponse,
  WebappAccessContext,
  WebappEmployeeRole,
  WebappRbacConfig,
  WebappRole,
  WebAppRowGraphQL,
  WebAppTableUpdateResponse,
} from "@zauru-sdk/types";
import {
  hasPermission as hasPermissionInContext,
  isActiveWebappRow,
  isSuperAdminEmail,
} from "./access.js";
import {
  DEFAULT_SUPER_ADMIN_EMAIL_SUFFIXES,
  isValidPermissionKey,
  normalizePermissionKeys,
} from "./catalog.js";
import { createAccessCache } from "./accessCache.js";
import {
  requirePermissionOrFail as gateOrFail,
  requirePermissionOrMessage as gateOrMessage,
} from "./permissionGate.js";

const deletedAt = () => new Date().toISOString();

/**
 * Access rarely changes between two page loads. A minute keeps permission edits
 * a step away from taking effect while removing the per-catalog RBAC queries.
 * Redis stores one snapshot per webapp; this TTL is how long that key lives.
 */
const DEFAULT_ACCESS_CACHE_TTL_MS = 60_000;

type RbacSnapshot = {
  roles: WebAppRowGraphQL<WebappRole>[];
  employeeRoles: WebAppRowGraphQL<WebappEmployeeRole>[];
};

const toNumber = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

type TableIds = {
  rolesTableId: string;
  employeeRolesTableId: string;
};

export type CreateRoleInput = {
  name: string;
  description?: string;
  permission_keys?: string[];
};

export type UpdateRoleInput = Partial<
  Pick<WebappRole, "name" | "description" | "permission_keys">
>;

export type AssignEmployeeRoleInput = {
  employee_id: number;
  role_id: number | null;
  extra?: Record<string, unknown>;
};

export function createWebappRbac(config: WebappRbacConfig) {
  const suffixes =
    config.superAdminEmailSuffixes ?? DEFAULT_SUPER_ADMIN_EMAIL_SUFFIXES;
  const validKeys = new Set(config.allPermissionKeys);

  const resolveHeaders = async (headers: any, session: Session) => {
    if (headers?.["X-User-Token"] || headers?.["x-user-token"]) {
      return headers;
    }
    return getHeaders(null, session);
  };

  const getTableIds = async (
    headers: any,
    session: Session,
  ): Promise<TableIds> => {
    const vars = await getVariablesByName(
      await resolveHeaders(headers, session),
      session,
      [config.rolesTableVar, config.employeeRolesTableVar],
    );
    return {
      rolesTableId: vars[config.rolesTableVar],
      employeeRolesTableId: vars[config.employeeRolesTableVar],
    };
  };

  const snapshotTtlMs =
    config.accessCacheTtlMs ?? DEFAULT_ACCESS_CACHE_TTL_MS;
  const snapshotCache = createAccessCache<RbacSnapshot>({
    ttlMs: snapshotTtlMs,
  });

  const redisKeyFor = (ids: TableIds) =>
    rbacSnapshotRedisKey(ids.rolesTableId, ids.employeeRolesTableId);

  let lastSnapshotIds: TableIds | undefined;

  const forgetSnapshot = (ids?: TableIds) => {
    if (ids) lastSnapshotIds = ids;
    snapshotCache.clear();
    const target = ids ?? lastSnapshotIds;
    if (target) {
      void deleteRbacSnapshot(redisKeyFor(target));
    }
  };

  const sanitizeKeys = (keys: unknown): string[] =>
    normalizePermissionKeys(keys).filter((key) =>
      isValidPermissionKey(key, validKeys),
    );

  const listRoles = (
    headers: any,
    session: Session,
  ): Promise<AxiosUtilsResponse<WebAppRowGraphQL<WebappRole>[]>> =>
    handlePossibleAxiosErrors(async () => {
      const { rolesTableId } = await getTableIds(headers, session);
      const response = await getWebAppTableRegisters<WebappRole>(
        session,
        rolesTableId,
      );
      if (response.error) {
        throw new Error(
          `Ocurrió un error al consultar los roles: ${response.userMsg}`,
        );
      }
      return (response.data ?? [])
        .filter(isActiveWebappRow)
        .map((row) => ({
          ...row,
          data: {
            ...row.data,
            permission_keys: sanitizeKeys(row.data.permission_keys),
          },
        }));
    });

  const getRoleById = (
    session: Session,
    roleId: number,
  ): Promise<AxiosUtilsResponse<WebappRole | null>> =>
    handlePossibleAxiosErrors(async () => {
      const response = await getWebAppRow<WebappRole>(session, roleId);
      if (response.error) {
        throw new Error(
          `Ocurrió un error al consultar el rol: ${response.userMsg}`,
        );
      }
      if (!response.data || response.data.fechaEliminacion) {
        return null;
      }
      return {
        ...response.data,
        permission_keys: sanitizeKeys(response.data.permission_keys),
      };
    });

  const listEmployeeRoles = (
    headers: any,
    session: Session,
    employeeId?: number,
  ): Promise<AxiosUtilsResponse<WebAppRowGraphQL<WebappEmployeeRole>[]>> =>
    handlePossibleAxiosErrors(async () => {
      const { employeeRolesTableId } = await getTableIds(headers, session);
      const response = await getWebAppTableRegisters<WebappEmployeeRole>(
        session,
        employeeRolesTableId,
        employeeId
          ? { data: { employee_id: employeeId } }
          : undefined,
      );
      if (response.error) {
        throw new Error(
          `Ocurrió un error al consultar las asignaciones de rol: ${response.userMsg}`,
        );
      }
      const rows = (response.data ?? []).filter(isActiveWebappRow);
      if (employeeId == null) {
        return rows;
      }
      return rows.filter(
        (row) => Number(row.data.employee_id) === Number(employeeId),
      );
    });

  const createRole = (
    headers: any,
    session: Session,
    body: CreateRoleInput,
  ): Promise<AxiosUtilsResponse<WebAppTableUpdateResponse>> =>
    handlePossibleAxiosErrors(async () => {
      const name = body.name.trim();
      if (!name) {
        throw new Error("El nombre del rol es requerido.");
      }
      const ids = await getTableIds(headers, session);
      const created = await createWebAppTableRegister<WebappRole>(
        headers,
        ids.rolesTableId,
        {
          name,
          description: body.description?.trim() ?? "",
          permission_keys: sanitizeKeys(body.permission_keys),
          fechaEliminacion: "",
        },
      );
      forgetSnapshot(ids);
      return created;
    });

  const updateRole = (
    headers: any,
    session: Session,
    roleId: number,
    body: UpdateRoleInput,
  ): Promise<AxiosUtilsResponse<WebAppTableUpdateResponse>> =>
    handlePossibleAxiosErrors(async () => {
      const ids = await getTableIds(headers, session);
      const current = await getWebAppRow<WebappRole>(session, roleId);
      if (current.error || !current.data || current.data.fechaEliminacion) {
        throw new Error("El rol no existe o fue eliminado.");
      }
      const next: WebappRole = {
        name: body.name?.trim() || current.data.name,
        description:
          body.description !== undefined
            ? body.description.trim()
            : (current.data.description ?? ""),
        permission_keys:
          body.permission_keys !== undefined
            ? sanitizeKeys(body.permission_keys)
            : sanitizeKeys(current.data.permission_keys),
        fechaEliminacion: current.data.fechaEliminacion ?? "",
      };
      const updated = await updateWebAppTableRegister<WebappRole>(
        headers,
        ids.rolesTableId,
        roleId,
        next,
      );
      forgetSnapshot(ids);
      return updated;
    });

  const deleteRole = (
    headers: any,
    session: Session,
    roleId: number,
  ): Promise<AxiosUtilsResponse<WebAppTableUpdateResponse>> =>
    handlePossibleAxiosErrors(async () => {
      const assignments = await listEmployeeRoles(headers, session);
      if (assignments.error) {
        throw new Error(
          assignments.userMsg ?? "No se pudieron consultar las asignaciones.",
        );
      }
      const inUse = (assignments.data ?? []).some(
        (row) => Number(row.data.role_id) === Number(roleId),
      );
      if (inUse) {
        throw new Error(
          "No se puede eliminar el rol: hay empleados asignados. Reasígnalos primero.",
        );
      }
      const ids = await getTableIds(headers, session);
      const current = await getWebAppRow<WebappRole>(session, roleId);
      if (current.error || !current.data) {
        throw new Error("El rol no existe.");
      }
      const deleted = await updateWebAppTableRegister<WebappRole>(
        headers,
        ids.rolesTableId,
        roleId,
        {
          ...current.data,
          permission_keys: sanitizeKeys(current.data.permission_keys),
          fechaEliminacion: deletedAt(),
        },
      );
      forgetSnapshot(ids);
      return deleted;
    });

  const syncRolePermissionKeys = (
    headers: any,
    session: Session,
    roleId: number,
    keys: string[],
  ): Promise<AxiosUtilsResponse<WebAppTableUpdateResponse>> =>
    updateRole(headers, session, roleId, { permission_keys: keys });

  const assignEmployeeRole = (
    headers: any,
    session: Session,
    body: AssignEmployeeRoleInput,
  ): Promise<AxiosUtilsResponse<WebAppTableUpdateResponse>> =>
    handlePossibleAxiosErrors(async () => {
      const employeeId = toNumber(body.employee_id);
      if (!employeeId) {
        throw new Error("El empleado es requerido.");
      }
      const existing = await listEmployeeRoles(headers, session, employeeId);
      if (existing.error) {
        throw new Error(
          existing.userMsg ?? "No se pudieron consultar las asignaciones.",
        );
      }
      const current = existing.data?.[0];
      const ids = await getTableIds(headers, session);
      const { employeeRolesTableId } = ids;

      if (body.role_id == null) {
        if (!current) {
          return {
            id: 0,
            webapp_table_id: Number(employeeRolesTableId),
            data: { Nombre: "" },
            creator_id: 0,
            updater_id: null,
            created_at: "",
            updated_at: "",
          };
        }
        const removed = await updateWebAppTableRegister<WebappEmployeeRole>(
          headers,
          employeeRolesTableId,
          current.id,
          {
            ...current.data,
            fechaEliminacion: deletedAt(),
          },
        );
        forgetSnapshot(ids);
        return removed;
      }

      const payload = {
        ...current?.data,
        ...(body.extra ?? {}),
        employee_id: employeeId,
        role_id: toNumber(body.role_id),
        fechaEliminacion: "",
      };

      if (current) {
        const updated = await updateWebAppTableRegister<WebappEmployeeRole>(
          headers,
          employeeRolesTableId,
          current.id,
          payload,
        );
        forgetSnapshot(ids);
        return updated;
      }

      const created = await createWebAppTableRegister<WebappEmployeeRole>(
        headers,
        employeeRolesTableId,
        payload,
      );
      forgetSnapshot(ids);
      return created;
    });

  const resolveAccessUncached = async (
    headers: any,
    session: Session,
  ): Promise<WebappAccessContext | null> => {
    const email = String(session.get("email") ?? "");
    const employeeId = toNumber(session.get("employee_id"));
    const superAdmin = isSuperAdminEmail(email, suffixes);

    if (superAdmin) {
      return {
        employeeId,
        email,
        superAdmin: true,
        roleId: null,
        roleName: null,
        assignmentId: null,
        assignment: null,
        permissionKeys: [...config.allPermissionKeys],
      };
    }

    if (!employeeId) {
      return null;
    }

    const snapshot = await loadSnapshot(headers, session);
    const assignment = snapshot.employeeRoles.find(
      (row) => Number(row.data.employee_id) === employeeId,
    );
    if (!assignment) {
      return null;
    }

    const roleId = Number(assignment.data.role_id);
    const roleRow = snapshot.roles.find((row) => Number(row.id) === roleId);
    const roleData = roleRow?.data;
    if (!roleData) {
      return null;
    }

    return {
      employeeId,
      email,
      superAdmin: false,
      roleId,
      roleName: roleData.name,
      assignmentId: assignment.id,
      assignment: assignment.data,
      permissionKeys: sanitizeKeys(roleData.permission_keys),
    };
  };

  const loadSnapshot = async (
    headers: any,
    session: Session,
  ): Promise<RbacSnapshot> => {
    const ids = await getTableIds(headers, session);
    lastSnapshotIds = ids;
    const cacheKey = `${ids.rolesTableId}:${ids.employeeRolesTableId}`;
    return snapshotCache.read(cacheKey, async () => {
      const redisKey = redisKeyFor(ids);
      if (snapshotTtlMs > 0) {
        const cached = await readRbacSnapshot<RbacSnapshot>(redisKey);
        if (
          cached &&
          Array.isArray(cached.roles) &&
          Array.isArray(cached.employeeRoles)
        ) {
          return cached;
        }
      }

      const [rolesResponse, assignmentsResponse] = await Promise.all([
        listRoles(headers, session),
        listEmployeeRoles(headers, session),
      ]);
      if (rolesResponse.error) {
        throw new Error(
          rolesResponse.userMsg ?? "No se pudieron consultar los roles.",
        );
      }
      if (assignmentsResponse.error) {
        throw new Error(
          assignmentsResponse.userMsg ??
            "No se pudieron consultar las asignaciones de rol.",
        );
      }

      const snapshot: RbacSnapshot = {
        roles: rolesResponse.data ?? [],
        employeeRoles: assignmentsResponse.data ?? [],
      };
      if (snapshotTtlMs > 0) {
        await writeRbacSnapshot(
          redisKey,
          snapshot,
          Math.max(1, Math.ceil(snapshotTtlMs / 1000)),
        );
      }
      return snapshot;
    });
  };

  const resolveAccess = (
    headers: any,
    session: Session,
  ): Promise<WebappAccessContext | null> =>
    resolveAccessUncached(headers, session);

  /** Drops the app snapshot so a permission change is visible right away. */
  const invalidateAccessCache = (_employeeId?: number) => {
    forgetSnapshot();
  };

  const hasAppAccess = async (
    headers: any,
    session: Session,
  ): Promise<boolean> => {
    if (isSuperAdminEmail(session.get("email"), suffixes)) {
      return true;
    }
    const context = await resolveAccess(headers, session);
    return context != null;
  };

  const hasAppAccessFromSession = (session: Session): Promise<boolean> =>
    hasAppAccess(undefined, session);

  const requireAppAccess = async (
    headers: any,
    session: Session,
  ): Promise<WebappAccessContext> => {
    if (!session.has("username")) {
      throw redirect("/");
    }
    const context = await resolveAccess(headers, session);
    if (!context) {
      throw redirect("/");
    }
    return context;
  };

  const requireAppAccessFromSession = (
    session: Session,
  ): Promise<WebappAccessContext> => requireAppAccess(undefined, session);

  const requirePermission = async (
    headers: any,
    session: Session,
    key: string,
  ): Promise<WebappAccessContext> => {
    const context = await requireAppAccess(headers, session);
    if (!hasPermissionInContext(context, key)) {
      throw redirect("/");
    }
    return context;
  };

  const rbacApi = {
    requirePermission,
  };

  const requirePermissionOrFail = (
    request: Request,
    headers: unknown,
    session: Session,
    permission: string,
  ) => gateOrFail(rbacApi, request, headers, session, permission);

  const requirePermissionOrMessage = (
    request: Request,
    headers: unknown,
    session: Session,
    permission: string,
  ) => gateOrMessage(rbacApi, request, headers, session, permission);

  return {
    config,
    getTableIds,
    listRoles,
    getRoleById,
    createRole,
    updateRole,
    deleteRole,
    syncRolePermissionKeys,
    listEmployeeRoles,
    assignEmployeeRole,
    resolveAccess,
    hasAppAccess,
    hasAppAccessFromSession,
    requireAppAccess,
    requireAppAccessFromSession,
    requirePermission,
    requirePermissionOrFail,
    requirePermissionOrMessage,
    hasPermission: hasPermissionInContext,
    invalidateAccessCache,
    isSuperAdminEmail: (email: string | null | undefined) =>
      isSuperAdminEmail(email, suffixes),
  };
}

export type WebappRbac = ReturnType<typeof createWebappRbac>;
