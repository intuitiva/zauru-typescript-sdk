import { Redis } from "@upstash/redis";
import { config } from "@zauru-sdk/config";

/**
 * One Redis key per webapp (roles table + employee-roles table).
 * Overwrites on refresh so storage stays a single blob, not a key per user.
 */
export const rbacSnapshotRedisKey = (
  rolesTableId: string,
  employeeRolesTableId: string,
): string => `webapp-rbac:${rolesTableId}:${employeeRolesTableId}`;

let redis: Redis | undefined;

const getRedis = (): Redis | null => {
  const url = config.redisBaseURL;
  const token = config.redisToken;
  if (!url || !token) {
    return null;
  }
  if (!redis) {
    redis = new Redis({ url, token });
  }
  return redis;
};

export const readRbacSnapshot = async <T>(
  key: string,
): Promise<T | null> => {
  const client = getRedis();
  if (!client) return null;
  try {
    const value = await client.get<T>(key);
    return value ?? null;
  } catch (error) {
    console.warn("[rbacSnapshot] Redis GET failed; falling back to Hasura.", error);
    return null;
  }
};

export const writeRbacSnapshot = async <T>(
  key: string,
  value: T,
  ttlSeconds: number,
): Promise<void> => {
  const client = getRedis();
  if (!client || ttlSeconds <= 0) return;
  try {
    await client.set(key, value, { ex: ttlSeconds });
  } catch (error) {
    console.warn("[rbacSnapshot] Redis SET failed; snapshot was not stored.", error);
  }
};

export const deleteRbacSnapshot = async (key: string): Promise<void> => {
  const client = getRedis();
  if (!client) return;
  try {
    await client.del(key);
  } catch (error) {
    console.warn("[rbacSnapshot] Redis DEL failed.", error);
  }
};
