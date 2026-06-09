import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  json,
  datetime,
  index,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with role-based access and profile picture storage.
 */
export const users = mysqlTable(
  "users",
  {
    id: int("id").autoincrement().primaryKey(),
    openId: varchar("openId", { length: 64 }).notNull().unique(),
    name: text("name"),
    email: varchar("email", { length: 320 }),
    loginMethod: varchar("loginMethod", { length: 64 }),
    role: mysqlEnum("role", ["user", "admin", "controller", "guard"]).default("user").notNull(),
    profilePictureUrl: text("profilePictureUrl"), // S3 URL for profile picture
    profilePictureKey: text("profilePictureKey"), // S3 key for deletion
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
    lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  },
  (table) => ({
    openIdIdx: index("openId_idx").on(table.openId),
    roleIdx: index("role_idx").on(table.role),
  })
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Company/Organization settings managed by controllers
 * Stores branding, configuration, and organization-wide settings
 */
export const companies = mysqlTable(
  "companies",
  {
    id: int("id").autoincrement().primaryKey(),
    ownerId: int("ownerId").notNull(), // Controller who owns this company
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    logoUrl: text("logoUrl"), // S3 URL for company logo
    logoKey: text("logoKey"), // S3 key for deletion
    brandingColor: varchar("brandingColor", { length: 7 }), // Hex color
    phone: varchar("phone", { length: 20 }),
    email: varchar("email", { length: 320 }),
    address: text("address"),
    city: varchar("city", { length: 100 }),
    state: varchar("state", { length: 100 }),
    country: varchar("country", { length: 100 }),
    postalCode: varchar("postalCode", { length: 20 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    ownerIdIdx: index("ownerId_idx").on(table.ownerId),
  })
);

export type Company = typeof companies.$inferSelect;
export type InsertCompany = typeof companies.$inferInsert;

/**
 * Properties/Sites managed by a company
 * Each property can have multiple locations and assigned guards
 */
export const properties = mysqlTable(
  "properties",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    type: mysqlEnum("type", ["apartment", "hotel", "mine", "farm", "office", "warehouse", "other"]).notNull(),
    description: text("description"),
    address: text("address"),
    city: varchar("city", { length: 100 }),
    state: varchar("state", { length: 100 }),
    country: varchar("country", { length: 100 }),
    postalCode: varchar("postalCode", { length: 20 }),
    latitude: decimal("latitude", { precision: 10, scale: 8 }),
    longitude: decimal("longitude", { precision: 11, scale: 8 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    companyIdIdx: index("companyId_idx").on(table.companyId),
  })
);

export type Property = typeof properties.$inferSelect;
export type InsertProperty = typeof properties.$inferInsert;

/**
 * Locations within a property (e.g., Main Gate, Parking Lot, Server Room)
 */
export const locations = mysqlTable(
  "locations",
  {
    id: int("id").autoincrement().primaryKey(),
    propertyId: int("propertyId").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
    longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
    gpsRadius: int("gpsRadius").default(50), // Radius in meters for GPS verification
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    propertyIdIdx: index("propertyId_idx").on(table.propertyId),
  })
);

export type Location = typeof locations.$inferSelect;
export type InsertLocation = typeof locations.$inferInsert;

/**
 * QR codes assigned to locations
 * Each QR code can be assigned to multiple guards
 */
export const qrCodes = mysqlTable(
  "qrCodes",
  {
    id: int("id").autoincrement().primaryKey(),
    locationId: int("locationId").notNull(),
    label: varchar("label", { length: 255 }).notNull(),
    code: varchar("code", { length: 255 }).notNull().unique(), // Unique QR code identifier
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    locationIdIdx: index("locationId_idx").on(table.locationId),
    codeIdx: index("code_idx").on(table.code),
  })
);

export type QRCode = typeof qrCodes.$inferSelect;
export type InsertQRCode = typeof qrCodes.$inferInsert;

/**
 * Guard assignments to properties
 * Tracks which guards work at which properties
 */
export const guardAssignments = mysqlTable(
  "guardAssignments",
  {
    id: int("id").autoincrement().primaryKey(),
    guardId: int("guardId").notNull(),
    propertyId: int("propertyId").notNull(),
    shift: mysqlEnum("shift", ["morning", "afternoon", "night", "flexible"]).default("flexible").notNull(),
    active: boolean("active").default(true).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    guardIdIdx: index("guardId_idx").on(table.guardId),
    propertyIdIdx: index("propertyId_idx").on(table.propertyId),
  })
);

export type GuardAssignment = typeof guardAssignments.$inferSelect;
export type InsertGuardAssignment = typeof guardAssignments.$inferInsert;

/**
 * QR code assignments to guards
 * Tracks which guards are assigned to scan which QR codes
 */
export const qrAssignments = mysqlTable(
  "qrAssignments",
  {
    id: int("id").autoincrement().primaryKey(),
    qrCodeId: int("qrCodeId").notNull(),
    guardId: int("guardId").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    qrCodeIdIdx: index("qrCodeId_idx").on(table.qrCodeId),
    guardIdIdx: index("guardId_idx").on(table.guardId),
  })
);

export type QRAssignment = typeof qrAssignments.$inferSelect;
export type InsertQRAssignment = typeof qrAssignments.$inferInsert;

/**
 * Scan events logged by guards
 * Records when a guard scans a QR code with GPS verification
 */
export const scans = mysqlTable(
  "scans",
  {
    id: int("id").autoincrement().primaryKey(),
    guardId: int("guardId").notNull(),
    qrCodeId: int("qrCodeId").notNull(),
    propertyId: int("propertyId").notNull(),
    locationId: int("locationId").notNull(),
    guardLatitude: decimal("guardLatitude", { precision: 10, scale: 8 }),
    guardLongitude: decimal("guardLongitude", { precision: 11, scale: 8 }),
    gpsAccuracy: int("gpsAccuracy"), // Accuracy in meters
    gpsVerified: boolean("gpsVerified").default(false).notNull(),
    status: mysqlEnum("status", ["on-time", "late", "overdue", "missed"]).default("on-time").notNull(),
    timestamp: datetime("timestamp").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    guardIdIdx: index("guardId_idx").on(table.guardId),
    qrCodeIdIdx: index("qrCodeId_idx").on(table.qrCodeId),
    propertyIdIdx: index("propertyId_idx").on(table.propertyId),
    timestampIdx: index("timestamp_idx").on(table.timestamp),
  })
);

export type Scan = typeof scans.$inferSelect;
export type InsertScan = typeof scans.$inferInsert;

/**
 * Shift schedules for guards
 * Defines expected scan checkpoints and timing requirements
 */
export const shifts = mysqlTable(
  "shifts",
  {
    id: int("id").autoincrement().primaryKey(),
    guardId: int("guardId").notNull(),
    propertyId: int("propertyId").notNull(),
    shiftDate: datetime("shiftDate").notNull(),
    shiftType: mysqlEnum("shiftType", ["morning", "afternoon", "night"]).notNull(),
    startTime: datetime("startTime").notNull(),
    endTime: datetime("endTime").notNull(),
    requiredScans: int("requiredScans").default(8).notNull(),
    completedScans: int("completedScans").default(0).notNull(),
    status: mysqlEnum("status", ["scheduled", "in-progress", "completed", "missed"]).default("scheduled").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    guardIdIdx: index("guardId_idx").on(table.guardId),
    propertyIdIdx: index("propertyId_idx").on(table.propertyId),
    shiftDateIdx: index("shiftDate_idx").on(table.shiftDate),
  })
);

export type Shift = typeof shifts.$inferSelect;
export type InsertShift = typeof shifts.$inferInsert;

/**
 * Reports generated for compliance and auditing
 */
export const reports = mysqlTable(
  "reports",
  {
    id: int("id").autoincrement().primaryKey(),
    propertyId: int("propertyId").notNull(),
    reportType: mysqlEnum("reportType", ["shift", "compliance", "scan-log", "summary"]).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    generatedBy: int("generatedBy").notNull(), // User ID of controller
    dateRange: json("dateRange"), // { startDate, endDate }
    data: json("data"), // Report data as JSON
    pdfUrl: text("pdfUrl"), // S3 URL for generated PDF
    pdfKey: text("pdfKey"), // S3 key for deletion
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    propertyIdIdx: index("propertyId_idx").on(table.propertyId),
    generatedByIdx: index("generatedBy_idx").on(table.generatedBy),
  })
);

export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;
