import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  initializeApp: vi.fn(() => ({ name: "cashvault-app" })),
  getAuth: vi.fn(() => ({ name: "cashvault-auth" })),
  initializeFirestore: vi.fn(() => ({ name: "cashvault-db" })),
  persistentLocalCache: vi.fn(() => ({ kind: "persistent-cache" })),
  persistentMultipleTabManager: vi.fn(() => ({ kind: "tab-manager" })),
  enableNetwork: vi.fn(),
  disableNetwork: vi.fn(),
}));

vi.mock("firebase/app", () => ({
  initializeApp: mocks.initializeApp,
}));

vi.mock("firebase/auth", () => ({
  getAuth: mocks.getAuth,
}));

vi.mock("firebase/firestore", () => ({
  initializeFirestore: mocks.initializeFirestore,
  persistentLocalCache: mocks.persistentLocalCache,
  persistentMultipleTabManager: mocks.persistentMultipleTabManager,
  enableNetwork: mocks.enableNetwork,
  disableNetwork: mocks.disableNetwork,
}));

beforeEach(() => {
  vi.resetModules();
  mocks.initializeApp.mockClear();
  mocks.getAuth.mockClear();
  mocks.initializeFirestore.mockClear();
  mocks.persistentLocalCache.mockClear();
  mocks.persistentMultipleTabManager.mockClear();
  mocks.enableNetwork.mockClear();
  mocks.disableNetwork.mockClear();
});

describe("Firebase modules", () => {
  it("initializes the app with the configured environment values", async () => {
    const { app } = await import("../../src/firebase/config");

    expect(app).toEqual({ name: "cashvault-app" });
    expect(mocks.initializeApp).toHaveBeenCalledOnce();
    const firebaseConfig = mocks.initializeApp.mock.calls[0][0];
    expect(Object.keys(firebaseConfig)).toEqual(
      expect.arrayContaining([
        "apiKey",
        "authDomain",
        "projectId",
        "storageBucket",
        "messagingSenderId",
        "appId",
        "measurementId",
      ]),
    );
  });

  it("creates the shared Auth instance from the initialized app", async () => {
    const { app } = await import("../../src/firebase/config");
    const { auth } = await import("../../src/firebase/auth");

    expect(mocks.getAuth).toHaveBeenCalledWith(app);
    expect(auth).toEqual({ name: "cashvault-auth" });
  });

  it("creates the shared Firestore instance from the initialized app", async () => {
    const { app } = await import("../../src/firebase/config");
    const { db, goOnline, goOffline } = await import("../../src/firebase/firestore");

    expect(mocks.initializeFirestore).toHaveBeenCalledWith(app, {
      localCache: { kind: "persistent-cache" },
    });
    expect(db).toEqual({ name: "cashvault-db" });
    await goOnline();
    await goOffline();
    expect(mocks.enableNetwork).toHaveBeenCalledWith(db);
    expect(mocks.disableNetwork).toHaveBeenCalledWith(db);
  });

  it("recovers from offline/network failures and can reconnect", async () => {
    const { db, goOffline, goOnline } = await import("../../src/firebase/firestore");

    mocks.disableNetwork.mockRejectedValueOnce(new Error("offline unavailable"));
    await expect(goOffline()).rejects.toThrow("offline unavailable");

    mocks.enableNetwork.mockResolvedValueOnce(undefined);
    await expect(goOnline()).resolves.toBeUndefined();
    expect(mocks.enableNetwork).toHaveBeenCalledWith(db);
  });
});
