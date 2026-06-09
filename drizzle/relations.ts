import { relations } from "drizzle-orm";
import {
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
} from "./schema";

/**
 * Define relationships between tables for easier querying with Drizzle
 */

export const usersRelations = relations(users, ({ many, one }) => ({
  ownedCompanies: many(companies, {
    relationName: "ownerToCompany",
  }),
  guardAssignments: many(guardAssignments, {
    relationName: "guardToAssignment",
  }),
  qrAssignments: many(qrAssignments, {
    relationName: "guardToQRAssignment",
  }),
  scans: many(scans, {
    relationName: "guardToScan",
  }),
  shifts: many(shifts, {
    relationName: "guardToShift",
  }),
  generatedReports: many(reports, {
    relationName: "userToReport",
  }),
}));

export const companiesRelations = relations(companies, ({ one, many }) => ({
  owner: one(users, {
    fields: [companies.ownerId],
    references: [users.id],
    relationName: "ownerToCompany",
  }),
  properties: many(properties, {
    relationName: "companyToProperty",
  }),
}));

export const propertiesRelations = relations(properties, ({ one, many }) => ({
  company: one(companies, {
    fields: [properties.companyId],
    references: [companies.id],
    relationName: "companyToProperty",
  }),
  locations: many(locations, {
    relationName: "propertyToLocation",
  }),
  guardAssignments: many(guardAssignments, {
    relationName: "propertyToAssignment",
  }),
  scans: many(scans, {
    relationName: "propertyToScan",
  }),
  shifts: many(shifts, {
    relationName: "propertyToShift",
  }),
  reports: many(reports, {
    relationName: "propertyToReport",
  }),
}));

export const locationsRelations = relations(locations, ({ one, many }) => ({
  property: one(properties, {
    fields: [locations.propertyId],
    references: [properties.id],
    relationName: "propertyToLocation",
  }),
  qrCodes: many(qrCodes, {
    relationName: "locationToQRCode",
  }),
  scans: many(scans, {
    relationName: "locationToScan",
  }),
}));

export const qrCodesRelations = relations(qrCodes, ({ one, many }) => ({
  location: one(locations, {
    fields: [qrCodes.locationId],
    references: [locations.id],
    relationName: "locationToQRCode",
  }),
  assignments: many(qrAssignments, {
    relationName: "qrCodeToAssignment",
  }),
  scans: many(scans, {
    relationName: "qrCodeToScan",
  }),
}));

export const guardAssignmentsRelations = relations(guardAssignments, ({ one }) => ({
  guard: one(users, {
    fields: [guardAssignments.guardId],
    references: [users.id],
    relationName: "guardToAssignment",
  }),
  property: one(properties, {
    fields: [guardAssignments.propertyId],
    references: [properties.id],
    relationName: "propertyToAssignment",
  }),
}));

export const qrAssignmentsRelations = relations(qrAssignments, ({ one }) => ({
  qrCode: one(qrCodes, {
    fields: [qrAssignments.qrCodeId],
    references: [qrCodes.id],
    relationName: "qrCodeToAssignment",
  }),
  guard: one(users, {
    fields: [qrAssignments.guardId],
    references: [users.id],
    relationName: "guardToQRAssignment",
  }),
}));

export const scansRelations = relations(scans, ({ one }) => ({
  guard: one(users, {
    fields: [scans.guardId],
    references: [users.id],
    relationName: "guardToScan",
  }),
  qrCode: one(qrCodes, {
    fields: [scans.qrCodeId],
    references: [qrCodes.id],
    relationName: "qrCodeToScan",
  }),
  property: one(properties, {
    fields: [scans.propertyId],
    references: [properties.id],
    relationName: "propertyToScan",
  }),
  location: one(locations, {
    fields: [scans.locationId],
    references: [locations.id],
    relationName: "locationToScan",
  }),
}));

export const shiftsRelations = relations(shifts, ({ one }) => ({
  guard: one(users, {
    fields: [shifts.guardId],
    references: [users.id],
    relationName: "guardToShift",
  }),
  property: one(properties, {
    fields: [shifts.propertyId],
    references: [properties.id],
    relationName: "propertyToShift",
  }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  property: one(properties, {
    fields: [reports.propertyId],
    references: [properties.id],
    relationName: "propertyToReport",
  }),
  generatedBy: one(users, {
    fields: [reports.generatedBy],
    references: [users.id],
    relationName: "userToReport",
  }),
}));
