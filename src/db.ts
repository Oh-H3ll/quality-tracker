import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, issues } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Issues queries
export async function createIssue(description: string, severity: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(issues).values({
    description,
    severity: severity as any,
  });
  return result;
}

export async function getIssues() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(issues).orderBy((t) => t.id);
}

export async function getIssueById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(issues).where(eq(issues.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateIssueStatus(id: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(issues).set({ status: status as any }).where(eq(issues.id, id));
}

export async function getIssueStats() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const allIssues = await db.select().from(issues);
  const totalIssues = allIssues.length;
  const openIssues = allIssues.filter((i) => i.status === "Open").length;
  const highSeverityIssues = allIssues.filter((i) => i.severity === "High").length;
  
  return {
    totalIssues,
    openIssues,
    highSeverityIssues,
  };
}

export async function filterIssues(severity?: string, status?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const conditions = [];
  
  if (severity) {
    conditions.push(eq(issues.severity, severity as any));
  }
  if (status) {
    conditions.push(eq(issues.status, status as any));
  }
  
  if (conditions.length > 0) {
    return await db.select().from(issues).where(and(...conditions));
  }
  
  return await db.select().from(issues);
}

export async function deleteIssue(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(issues).where(eq(issues.id, id));
}
