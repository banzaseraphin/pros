import { describe, it, expect, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import type { User } from "../drizzle/schema";

// Mock database functions
vi.mock("./db", () => ({
  getCompaniesByOwnerId: vi.fn(),
  createCompany: vi.fn(),
  getCompanyById: vi.fn(),
  getPropertiesByCompanyId: vi.fn(),
  createProperty: vi.fn(),
  getPropertyById: vi.fn(),
  getLocationById: vi.fn(),
  getQRCodeByCode: vi.fn(),
  getQRAssignmentsByQRCodeId: vi.fn(),
  getGuardAssignmentsByGuardId: vi.fn(),
  createScan: vi.fn(),
  getScansByGuardId: vi.fn(),
  getUserById: vi.fn(),
}));

function createMockContext(user?: Partial<User>): TrpcContext {
  const defaultUser: User = {
    id: 1,
    openId: "test-user",
    name: "Test User",
    email: "test@example.com",
    loginMethod: "manus",
    role: "admin",
    profilePictureUrl: null,
    profilePictureKey: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user: user ? { ...defaultUser, ...user } : defaultUser,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as TrpcContext["res"],
  };
}

describe("Company Router", () => {
  it("should list companies for the authenticated user", async () => {
    const ctx = createMockContext({ id: 1, role: "admin" });
    const caller = appRouter.createCaller(ctx);

    const mockCompanies = [
      { id: 1, ownerId: 1, name: "Test Company", description: null, logoUrl: null, logoKey: null, brandingColor: null, phone: null, email: null, address: null, city: null, state: null, country: null, postalCode: null, createdAt: new Date(), updatedAt: new Date() },
    ];

    const db = await import("./db");
    vi.mocked(db.getCompaniesByOwnerId).mockResolvedValueOnce(mockCompanies);

    const result = await caller.company.list();
    expect(result).toEqual(mockCompanies);
  });

  it("should create a new company", async () => {
    const ctx = createMockContext({ id: 1, role: "admin" });
    const caller = appRouter.createCaller(ctx);

    const newCompany = {
      id: 2,
      ownerId: 1,
      name: "New Company",
      description: "Test description",
      logoUrl: null,
      logoKey: null,
      brandingColor: "#0066FF",
      phone: null,
      email: null,
      address: null,
      city: null,
      state: null,
      country: null,
      postalCode: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const db = await import("./db");
    vi.mocked(db.createCompany).mockResolvedValueOnce(newCompany);

    const result = await caller.company.create({
      name: "New Company",
      description: "Test description",
      brandingColor: "#0066FF",
    });

    expect(result).toEqual(newCompany);
  });
});

describe("Property Router", () => {
  it("should list properties for a company", async () => {
    const ctx = createMockContext({ id: 1, role: "admin" });
    const caller = appRouter.createCaller(ctx);

    const mockCompany = {
      id: 1,
      ownerId: 1,
      name: "Test Company",
      description: null,
      logoUrl: null,
      logoKey: null,
      brandingColor: null,
      phone: null,
      email: null,
      address: null,
      city: null,
      state: null,
      country: null,
      postalCode: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockProperties = [
      {
        id: 1,
        companyId: 1,
        name: "Downtown Office",
        type: "office",
        description: null,
        address: "123 Main St",
        city: "New York",
        state: "NY",
        country: "USA",
        postalCode: "10001",
        latitude: "40.7128",
        longitude: "-74.0060",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const db = await import("./db");
    vi.mocked(db.getCompanyById).mockResolvedValueOnce(mockCompany);
    vi.mocked(db.getPropertiesByCompanyId).mockResolvedValueOnce(mockProperties);

    const result = await caller.property.list({ companyId: 1 });
    expect(result).toEqual(mockProperties);
  });

  it("should create a new property", async () => {
    const ctx = createMockContext({ id: 1, role: "admin" });
    const caller = appRouter.createCaller(ctx);

    const mockCompany = {
      id: 1,
      ownerId: 1,
      name: "Test Company",
      description: null,
      logoUrl: null,
      logoKey: null,
      brandingColor: null,
      phone: null,
      email: null,
      address: null,
      city: null,
      state: null,
      country: null,
      postalCode: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const newProperty = {
      id: 1,
      companyId: 1,
      name: "Downtown Office",
      type: "office",
      description: null,
      address: "123 Main St",
      city: "New York",
      state: "NY",
      country: "USA",
      postalCode: "10001",
      latitude: "40.7128",
      longitude: "-74.0060",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const db = await import("./db");
    vi.mocked(db.getCompanyById).mockResolvedValueOnce(mockCompany);
    vi.mocked(db.createProperty).mockResolvedValueOnce(newProperty);

    const result = await caller.property.create({
      companyId: 1,
      name: "Downtown Office",
      type: "office",
      address: "123 Main St",
      city: "New York",
      state: "NY",
      country: "USA",
      postalCode: "10001",
      latitude: 40.7128,
      longitude: -74.006,
    });

    expect(result).toEqual(newProperty);
  });

  it("should prevent unauthorized access to properties", async () => {
    const ctx = createMockContext({ id: 2, role: "guard" });
    const caller = appRouter.createCaller(ctx);

    const mockCompany = {
      id: 1,
      ownerId: 1, // Different owner
      name: "Test Company",
      description: null,
      logoUrl: null,
      logoKey: null,
      brandingColor: null,
      phone: null,
      email: null,
      address: null,
      city: null,
      state: null,
      country: null,
      postalCode: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const db = await import("./db");
    vi.mocked(db.getCompanyById).mockResolvedValueOnce(mockCompany);

    await expect(
      caller.property.list({ companyId: 1 })
    ).rejects.toThrow("FORBIDDEN");
  });
});

describe("Scan Router", () => {
  it("should create a scan with GPS verification", async () => {
    const ctx = createMockContext({ id: 1, role: "guard" });
    const caller = appRouter.createCaller(ctx);

    const mockLocation = {
      id: 1,
      propertyId: 1,
      name: "Front Gate",
      description: null,
      latitude: "40.7128",
      longitude: "-74.0060",
      gpsRadius: 50,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockQRAssignments = [
      {
        id: 1,
        qrCodeId: 1,
        guardId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const newScan = {
      id: 1,
      guardId: 1,
      qrCodeId: 1,
      propertyId: 1,
      locationId: 1,
      timestamp: new Date(),
      guardLatitude: "40.7128",
      guardLongitude: "-74.0060",
      gpsAccuracy: 5,
      gpsVerified: true,
      status: "on-time",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const db = await import("./db");
    vi.mocked(db.getQRAssignmentsByQRCodeId).mockResolvedValueOnce(mockQRAssignments);
    vi.mocked(db.getLocationById).mockResolvedValueOnce(mockLocation);
    vi.mocked(db.createScan).mockResolvedValueOnce(newScan);

    const result = await caller.scan.create({
      guardId: 1,
      qrCodeId: 1,
      propertyId: 1,
      locationId: 1,
      guardLatitude: 40.7128,
      guardLongitude: -74.006,
      gpsAccuracy: 5,
    });

    expect(result).toEqual(newScan);
    expect(result.gpsVerified).toBe(true);
  });

  it("should prevent scan creation if guard not assigned to QR code", async () => {
    const ctx = createMockContext({ id: 1, role: "guard" });
    const caller = appRouter.createCaller(ctx);

    const db = await import("./db");
    vi.mocked(db.getQRAssignmentsByQRCodeId).mockResolvedValueOnce([
      {
        id: 1,
        qrCodeId: 1,
        guardId: 2, // Different guard
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    await expect(
      caller.scan.create({
        guardId: 1,
        qrCodeId: 1,
        propertyId: 1,
        locationId: 1,
        guardLatitude: 40.7128,
        guardLongitude: -74.006,
      })
    ).rejects.toThrow("Guard is not assigned to this QR code");
  });

  it("should prevent unauthorized scan creation", async () => {
    const ctx = createMockContext({ id: 2, role: "guard" });
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.scan.create({
        guardId: 1, // Different guard
        qrCodeId: 1,
        propertyId: 1,
        locationId: 1,
      })
    ).rejects.toThrow("FORBIDDEN");
  });
});

describe("Auth Router", () => {
  it("should return current user", async () => {
    const user: User = {
      id: 1,
      openId: "test-user",
      name: "Test User",
      email: "test@example.com",
      loginMethod: "manus",
      role: "admin",
      profilePictureUrl: null,
      profilePictureKey: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };

    const ctx = createMockContext(user);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.me();
    expect(result).toEqual(user);
  });

  it("should logout user", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
    expect(ctx.res.clearCookie).toHaveBeenCalled();
  });
});
