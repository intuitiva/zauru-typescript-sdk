/**
 * One Redis key per webapp (roles table + employee-roles table).
 * Overwrites on refresh so storage stays a single blob, not a key per user.
 */
export declare const rbacSnapshotRedisKey: (rolesTableId: string, employeeRolesTableId: string) => string;
export declare const readRbacSnapshot: <T>(key: string) => Promise<T | null>;
export declare const writeRbacSnapshot: <T>(key: string, value: T, ttlSeconds: number) => Promise<void>;
export declare const deleteRbacSnapshot: (key: string) => Promise<void>;
