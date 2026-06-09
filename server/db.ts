import { eq, and, desc, gte, lte, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  companies,
  properties,
  locations,
  qrCodes,
  guardAssignments,
  qrAssignments,
  scans,
  shifts,
  reports,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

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
      values.role = "admin";
      updateSet.role = "admin";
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

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserProfilePicture(
  userId: number,
  profilePictureUrl: string,
  profilePictureKey: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(users)
    .set({
      profilePictureUrl,
      profilePictureKey,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
}

export async function removeUserProfilePicture(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(users)
    .set({
      profilePictureUrl: null,
      profilePictureKey: null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
}

// ==================== COMPANY QUERIES ====================

export async function createCompany(
  ownerId: number,
  name: string,
  description?: string,
  brandingColor?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(companies).values({
    ownerId,
    name,
    description,
    brandingColor,
  });

  return result[0];
}

export async function getCompanyById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(companies).where(eq(companies.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getCompaniesByOwnerId(ownerId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(companies).where(eq(companies.ownerId, ownerId));
}

export async function updateCompany(
  id: number,
  updates: Partial<{
    name: string;
    description: string;
    logoUrl: string;
    logoKey: string;
    brandingColor: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(companies).set({ ...updates, updatedAt: new Date() }).where(eq(companies.id, id));
}

// ==================== PROPERTY QUERIES ====================

export async function createProperty(
  companyId: number,
  name: string,
  type: string,
  address?: string,
  city?: string,
  state?: string,
  country?: string,
  postalCode?: string,
  latitude?: number,
  longitude?: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(properties).values({
    companyId,
    name,
    type: type as any,
    address,
    city,
    state,
    country,
    postalCode,
    latitude: latitude ? String(latitude) : undefined,
    longitude: longitude ? String(longitude) : undefined,
  });

  return result[0];
}

export async function getPropertyById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(properties).where(eq(properties.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPropertiesByCompanyId(companyId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(properties).where(eq(properties.companyId, companyId));
}

export async function updateProperty(
  id: number,
  updates: Partial<{
    name: string;
    description: string;
    address: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    latitude: number;
    longitude: number;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { ...updates, updatedAt: new Date() };
  if (updates.latitude !== undefined) {
    updateData.latitude = String(updates.latitude);
  }
  if (updates.longitude !== undefined) {
    updateData.longitude = String(updates.longitude);
  }

  await db.update(properties).set(updateData).where(eq(properties.id, id));
}

export async function deleteProperty(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(properties).where(eq(properties.id, id));
}

// ==================== LOCATION QUERIES ====================

export async function createLocation(
  propertyId: number,
  name: string,
  latitude: number,
  longitude: number,
  gpsRadius?: number,
  description?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(locations).values({
    propertyId,
    name,
    latitude: String(latitude),
    longitude: String(longitude),
    gpsRadius,
    description,
  });

  return result[0];
}

export async function getLocationById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(locations).where(eq(locations.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getLocationsByPropertyId(propertyId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(locations).where(eq(locations.propertyId, propertyId));
}

export async function updateLocation(
  id: number,
  updates: Partial<{
    name: string;
    description: string;
    latitude: number;
    longitude: number;
    gpsRadius: number;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { ...updates, updatedAt: new Date() };
  if (updates.latitude !== undefined) {
    updateData.latitude = String(updates.latitude);
  }
  if (updates.longitude !== undefined) {
    updateData.longitude = String(updates.longitude);
  }

  await db.update(locations).set(updateData).where(eq(locations.id, id));
}

// ==================== QR CODE QUERIES ====================

export async function createQRCode(locationId: number, label: string, code: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(qrCodes).values({
    locationId,
    label,
    code,
  });

  return result[0];
}

export async function getQRCodeById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(qrCodes).where(eq(qrCodes.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getQRCodeByCode(code: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(qrCodes).where(eq(qrCodes.code, code)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getQRCodesByLocationId(locationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(qrCodes).where(eq(qrCodes.locationId, locationId));
}

// ==================== GUARD ASSIGNMENT QUERIES ====================

export async function assignGuardToProperty(
  guardId: number,
  propertyId: number,
  shift?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(guardAssignments).values({
    guardId,
    propertyId,
    shift: (shift as any) || "flexible",
  });

  return result[0];
}

export async function getGuardAssignmentsByGuardId(guardId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(guardAssignments).where(eq(guardAssignments.guardId, guardId));
}

export async function getGuardAssignmentsByPropertyId(propertyId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(guardAssignments).where(eq(guardAssignments.propertyId, propertyId));
}

export async function updateGuardAssignment(
  id: number,
  updates: Partial<{ shift: "morning" | "afternoon" | "night" | "flexible"; active: boolean }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(guardAssignments).set({ ...updates, updatedAt: new Date() }).where(eq(guardAssignments.id, id));
}

// ==================== QR ASSIGNMENT QUERIES ====================

export async function assignQRToGuard(qrCodeId: number, guardId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(qrAssignments).values({
    qrCodeId,
    guardId,
  });

  return result[0];
}

export async function getQRAssignmentsByGuardId(guardId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(qrAssignments).where(eq(qrAssignments.guardId, guardId));
}

export async function getQRAssignmentsByQRCodeId(qrCodeId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(qrAssignments).where(eq(qrAssignments.qrCodeId, qrCodeId));
}

// ==================== SCAN QUERIES ====================

export async function createScan(
  guardId: number,
  qrCodeId: number,
  propertyId: number,
  locationId: number,
  timestamp: Date,
  guardLatitude?: number,
  guardLongitude?: number,
  gpsAccuracy?: number,
  gpsVerified?: boolean,
  status?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(scans).values({
    guardId,
    qrCodeId,
    propertyId,
    locationId,
    timestamp,
    guardLatitude: guardLatitude ? String(guardLatitude) : undefined,
    guardLongitude: guardLongitude ? String(guardLongitude) : undefined,
    gpsAccuracy,
    gpsVerified,
    status: (status as any) || "on-time",
  });

  return result[0];
}

export async function getScansByGuardId(guardId: number, limit?: number) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(scans).where(eq(scans.guardId, guardId)).orderBy(desc(scans.timestamp));

  if (limit) {
    return query.limit(limit);
  }

  return query;
}

export async function getScansByPropertyId(propertyId: number, startDate?: Date, endDate?: Date) {
  const db = await getDb();
  if (!db) return [];

  let conditions = [eq(scans.propertyId, propertyId)];

  if (startDate && endDate) {
    conditions.push(gte(scans.timestamp, startDate));
    conditions.push(lte(scans.timestamp, endDate));
  }

  return db
    .select()
    .from(scans)
    .where(and(...conditions))
    .orderBy(desc(scans.timestamp));
}

export async function getScansByQRCodeId(qrCodeId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(scans)
    .where(eq(scans.qrCodeId, qrCodeId))
    .orderBy(desc(scans.timestamp));
}

// ==================== SHIFT QUERIES ====================

export async function createShift(
  guardId: number,
  propertyId: number,
  shiftDate: Date,
  shiftType: string,
  startTime: Date,
  endTime: Date,
  requiredScans?: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(shifts).values({
    guardId,
    propertyId,
    shiftDate,
    shiftType: shiftType as any,
    startTime,
    endTime,
    requiredScans,
  });

  return result[0];
}

export async function getShiftsByGuardId(guardId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(shifts).where(eq(shifts.guardId, guardId)).orderBy(desc(shifts.shiftDate));
}

export async function getShiftsByPropertyId(propertyId: number, date?: Date) {
  const db = await getDb();
  if (!db) return [];

  let conditions = [eq(shifts.propertyId, propertyId)];

  if (date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    conditions.push(gte(shifts.shiftDate, startOfDay));
    conditions.push(lte(shifts.shiftDate, endOfDay));
  }

  return db.select().from(shifts).where(and(...conditions)).orderBy(desc(shifts.shiftDate));
}

export async function updateShift(
  id: number,
  updates: Partial<{
    completedScans: number;
    status: "scheduled" | "in-progress" | "completed" | "missed";
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(shifts).set({ ...updates, updatedAt: new Date() }).where(eq(shifts.id, id));
}

// ==================== REPORT QUERIES ====================

export async function createReport(
  propertyId: number,
  reportType: string,
  title: string,
  generatedBy: number,
  dateRange?: { startDate: Date; endDate: Date },
  data?: any,
  pdfUrl?: string,
  pdfKey?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(reports).values({
    propertyId,
    reportType: reportType as any,
    title,
    generatedBy,
    dateRange: dateRange ? JSON.stringify(dateRange) : undefined,
    data: data ? JSON.stringify(data) : undefined,
    pdfUrl,
    pdfKey,
  });

  return result[0];
}

export async function getReportsByPropertyId(propertyId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(reports).where(eq(reports.propertyId, propertyId)).orderBy(desc(reports.createdAt));
}

export async function getReportById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(reports).where(eq(reports.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}
