import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { systemRouter } from "./_core/systemRouter";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import * as db from "./db";
import { storagePut } from "./storage";

// ==================== COMPANY ROUTERS ====================

const companyRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return db.getCompaniesByOwnerId(ctx.user.id);
  }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        brandingColor: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const company = await db.createCompany(
        ctx.user.id,
        input.name,
        input.description,
        input.brandingColor
      );
      return company;
    }),

  get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
    const company = await db.getCompanyById(input.id);
    if (!company) throw new TRPCError({ code: "NOT_FOUND" });
    return company;
  }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        logoUrl: z.string().optional(),
        logoKey: z.string().optional(),
        brandingColor: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        country: z.string().optional(),
        postalCode: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const company = await db.getCompanyById(input.id);
      if (!company || company.ownerId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const { id, ...updates } = input;
      await db.updateCompany(id, updates);
      return db.getCompanyById(id);
    }),

  uploadLogo: protectedProcedure
    .input(
      z.object({
        companyId: z.number(),
        fileData: z.string(), // Base64 encoded
        mimeType: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const company = await db.getCompanyById(input.companyId);
      if (!company || company.ownerId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const buffer = Buffer.from(input.fileData, "base64");
      const { url, key } = await storagePut(
        `company-${input.companyId}-logo`,
        buffer,
        input.mimeType
      );

      await db.updateCompany(input.companyId, {
        logoUrl: url,
        logoKey: key,
      });

      return { url, key };
    }),
});

// ==================== PROPERTY ROUTERS ====================

const propertyRouter = router({
  list: protectedProcedure.input(z.object({ companyId: z.number() })).query(async ({ ctx, input }) => {
    const company = await db.getCompanyById(input.companyId);
    if (!company || company.ownerId !== ctx.user.id) {
      throw new TRPCError({ code: "FORBIDDEN" });
    }
    return db.getPropertiesByCompanyId(input.companyId);
  }),

  create: protectedProcedure
    .input(
      z.object({
        companyId: z.number(),
        name: z.string().min(1),
        type: z.enum(["apartment", "hotel", "mine", "farm", "office", "warehouse", "other"]),
        description: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        country: z.string().optional(),
        postalCode: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const company = await db.getCompanyById(input.companyId);
      if (!company || company.ownerId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const { companyId, ...rest } = input;
      return db.createProperty(companyId, rest.name, rest.type, rest.address, rest.city, rest.state, rest.country, rest.postalCode, rest.latitude, rest.longitude);
    }),

  get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
    const property = await db.getPropertyById(input.id);
    if (!property) throw new TRPCError({ code: "NOT_FOUND" });
    return property;
  }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        country: z.string().optional(),
        postalCode: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const property = await db.getPropertyById(input.id);
      if (!property) throw new TRPCError({ code: "NOT_FOUND" });

      const company = await db.getCompanyById(property.companyId);
      if (!company || company.ownerId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const { id, ...updates } = input;
      await db.updateProperty(id, updates);
      return db.getPropertyById(id);
    }),

  delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
    const property = await db.getPropertyById(input.id);
    if (!property) throw new TRPCError({ code: "NOT_FOUND" });

    const company = await db.getCompanyById(property.companyId);
    if (!company || company.ownerId !== ctx.user.id) {
      throw new TRPCError({ code: "FORBIDDEN" });
    }

    await db.deleteProperty(input.id);
    return { success: true };
  }),
});

// ==================== LOCATION ROUTERS ====================

const locationRouter = router({
  list: protectedProcedure.input(z.object({ propertyId: z.number() })).query(async ({ input }) => {
    return db.getLocationsByPropertyId(input.propertyId);
  }),

  create: protectedProcedure
    .input(
      z.object({
        propertyId: z.number(),
        name: z.string().min(1),
        latitude: z.number(),
        longitude: z.number(),
        gpsRadius: z.number().optional(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return db.createLocation(
        input.propertyId,
        input.name,
        input.latitude,
        input.longitude,
        input.gpsRadius,
        input.description
      );
    }),

  get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
    const location = await db.getLocationById(input.id);
    if (!location) throw new TRPCError({ code: "NOT_FOUND" });
    return location;
  }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        gpsRadius: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      await db.updateLocation(id, updates);
      return db.getLocationById(id);
    }),
});

// ==================== QR CODE ROUTERS ====================

const qrCodeRouter = router({
  list: protectedProcedure.input(z.object({ locationId: z.number() })).query(async ({ input }) => {
    return db.getQRCodesByLocationId(input.locationId);
  }),

  create: protectedProcedure
    .input(
      z.object({
        locationId: z.number(),
        label: z.string().min(1),
        code: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      return db.createQRCode(input.locationId, input.label, input.code);
    }),

  getByCode: publicProcedure.input(z.object({ code: z.string() })).query(async ({ input }) => {
    const qrCode = await db.getQRCodeByCode(input.code);
    if (!qrCode) throw new TRPCError({ code: "NOT_FOUND" });
    return qrCode;
  }),

  assignToGuard: protectedProcedure
    .input(
      z.object({
        qrCodeId: z.number(),
        guardId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      return db.assignQRToGuard(input.qrCodeId, input.guardId);
    }),

  getAssignments: protectedProcedure.input(z.object({ guardId: z.number() })).query(async ({ input }) => {
    return db.getQRAssignmentsByGuardId(input.guardId);
  }),
});

// ==================== GUARD MANAGEMENT ROUTERS ====================

const guardRouter = router({
  getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
    const user = await db.getUserById(input.id);
    if (!user || user.role !== "guard") {
      throw new TRPCError({ code: "NOT_FOUND" });
    }
    return user;
  }),

  getAssignments: protectedProcedure.input(z.object({ guardId: z.number() })).query(async ({ input }) => {
    return db.getGuardAssignmentsByGuardId(input.guardId);
  }),
});

// ==================== GUARD ASSIGNMENT ROUTERS ====================

const guardAssignmentRouter = router({
  assignToProperty: protectedProcedure
    .input(
      z.object({
        guardId: z.number(),
        propertyId: z.number(),
        shift: z.enum(["morning", "afternoon", "night", "flexible"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      return db.assignGuardToProperty(input.guardId, input.propertyId, input.shift);
    }),

  getByGuard: protectedProcedure.input(z.object({ guardId: z.number() })).query(async ({ input }) => {
    return db.getGuardAssignmentsByGuardId(input.guardId);
  }),

  getByProperty: protectedProcedure.input(z.object({ propertyId: z.number() })).query(async ({ input }) => {
    return db.getGuardAssignmentsByPropertyId(input.propertyId);
  }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        shift: z.enum(["morning", "afternoon", "night", "flexible"]).optional(),
        active: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      await db.updateGuardAssignment(id, updates);
      return { success: true };
    }),
});

// ==================== SCAN ROUTERS ====================

const scanRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        guardId: z.number(),
        qrCodeId: z.number(),
        propertyId: z.number(),
        locationId: z.number(),
        guardLatitude: z.number().optional(),
        guardLongitude: z.number().optional(),
        gpsAccuracy: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify the requesting user is the guard or a controller
      if (ctx.user.id !== input.guardId && ctx.user.role !== "controller" && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      // Verify guard is assigned to this QR code
      const qrAssignments = await db.getQRAssignmentsByQRCodeId(input.qrCodeId);
      const isAssigned = qrAssignments.some((a) => a.guardId === input.guardId);
      if (!isAssigned) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Guard is not assigned to this QR code",
        });
      }

      // Get location details for GPS verification
      const location = await db.getLocationById(input.locationId);
      if (!location) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Location not found" });
      }

      // Verify GPS if coordinates provided
      let gpsVerified = false;
      if (input.guardLatitude !== undefined && input.guardLongitude !== undefined) {
        const R = 6371000; // Earth's radius in meters
        const lat1 = (parseFloat(location.latitude as any) * Math.PI) / 180;
        const lat2 = (input.guardLatitude * Math.PI) / 180;
        const deltaLat = ((input.guardLatitude - parseFloat(location.latitude as any)) * Math.PI) / 180;
        const deltaLon = ((input.guardLongitude - parseFloat(location.longitude as any)) * Math.PI) / 180;

        const a =
          Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
          Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;

        gpsVerified = distance <= (location.gpsRadius || 50);
      }

      return db.createScan(
        input.guardId,
        input.qrCodeId,
        input.propertyId,
        input.locationId,
        new Date(),
        input.guardLatitude,
        input.guardLongitude,
        input.gpsAccuracy,
        gpsVerified,
        "on-time"
      );
    }),

  getByGuard: protectedProcedure
    .input(z.object({ guardId: z.number(), limit: z.number().optional() }))
    .query(async ({ input }) => {
      return db.getScansByGuardId(input.guardId, input.limit);
    }),

  getByProperty: protectedProcedure
    .input(
      z.object({
        propertyId: z.number(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      })
    )
    .query(async ({ input }) => {
      return db.getScansByPropertyId(input.propertyId, input.startDate, input.endDate);
    }),

  getByQRCode: protectedProcedure.input(z.object({ qrCodeId: z.number() })).query(async ({ input }) => {
    return db.getScansByQRCodeId(input.qrCodeId);
  }),

  verifyGPS: protectedProcedure
    .input(
      z.object({
        scanId: z.number(),
        guardLatitude: z.number(),
        guardLongitude: z.number(),
        locationLatitude: z.number(),
        locationLongitude: z.number(),
        gpsRadius: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      // Calculate distance using Haversine formula
      const R = 6371000; // Earth's radius in meters
      const lat1 = (input.locationLatitude * Math.PI) / 180;
      const lat2 = (input.guardLatitude * Math.PI) / 180;
      const deltaLat = ((input.guardLatitude - input.locationLatitude) * Math.PI) / 180;
      const deltaLon = ((input.guardLongitude - input.locationLongitude) * Math.PI) / 180;

      const a =
        Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
        Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c;

      const isVerified = distance <= input.gpsRadius;
      return { isVerified, distance };
    }),
});

// ==================== SHIFT ROUTERS ====================

const shiftRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        guardId: z.number(),
        propertyId: z.number(),
        shiftDate: z.date(),
        shiftType: z.enum(["morning", "afternoon", "night"]),
        startTime: z.date(),
        endTime: z.date(),
        requiredScans: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return db.createShift(
        input.guardId,
        input.propertyId,
        input.shiftDate,
        input.shiftType,
        input.startTime,
        input.endTime,
        input.requiredScans
      );
    }),

  getByGuard: protectedProcedure.input(z.object({ guardId: z.number() })).query(async ({ input }) => {
    return db.getShiftsByGuardId(input.guardId);
  }),

  getByProperty: protectedProcedure
    .input(z.object({ propertyId: z.number(), date: z.date().optional() }))
    .query(async ({ input }) => {
      return db.getShiftsByPropertyId(input.propertyId, input.date);
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        completedScans: z.number().optional(),
        status: z.enum(["scheduled", "in-progress", "completed", "missed"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      await db.updateShift(id, updates);
      return { success: true };
    }),
});

// ==================== REPORT ROUTERS ====================

const reportRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        propertyId: z.number(),
        reportType: z.enum(["shift", "compliance", "scan-log", "summary"]),
        title: z.string().min(1),
        description: z.string().optional(),
        dateRange: z
          .object({
            startDate: z.date(),
            endDate: z.date(),
          })
          .optional(),
        data: z.any().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return db.createReport(
        input.propertyId,
        input.reportType,
        input.title,
        ctx.user.id,
        input.dateRange,
        input.data
      );
    }),

  getByProperty: protectedProcedure.input(z.object({ propertyId: z.number() })).query(async ({ input }) => {
    return db.getReportsByPropertyId(input.propertyId);
  }),

  get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
    const report = await db.getReportById(input.id);
    if (!report) throw new TRPCError({ code: "NOT_FOUND" });
    return report;
  }),
});

// ==================== PROFILE PICTURE ROUTERS ====================

const profileRouter = router({
  uploadProfilePicture: protectedProcedure
    .input(
      z.object({
        fileData: z.string(), // Base64 encoded
        mimeType: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const buffer = Buffer.from(input.fileData, "base64");
      const { url, key } = await storagePut(
        `profile-${ctx.user.id}-picture`,
        buffer,
        input.mimeType
      );

      await db.updateUserProfilePicture(ctx.user.id, url, key);
      return { url, key };
    }),

  removeProfilePicture: protectedProcedure.mutation(async ({ ctx }) => {
    await db.removeUserProfilePicture(ctx.user.id);
    return { success: true };
  }),

  getProfile: protectedProcedure.query(async ({ ctx }) => {
    return db.getUserById(ctx.user.id);
  }),
});

// ==================== ROOT ROUTER ====================

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  company: companyRouter,
  property: propertyRouter,
  location: locationRouter,
  qrCode: qrCodeRouter,
  guardAssignment: guardAssignmentRouter,
  scan: scanRouter,
  shift: shiftRouter,
  report: reportRouter,
  profile: profileRouter,
});

export type AppRouter = typeof appRouter;
