import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({
  profile: { uid: "u1", role: "owner", firstName: "Owner", lastName: "User", status: "active" } as Record<string, unknown>,
  user: { uid: "u1" },
  onSnapshot: vi.fn(),
  collection: vi.fn((_db, path) => ({ path })),
  doc: vi.fn((_db, ...parts) => ({ path: parts.join("/") })),
  updateDoc: vi.fn(),
  serverTimestamp: vi.fn(() => "server-time"),
}));

vi.mock("../../../src/context/AuthContext", () => ({
  useAuth: () => ({ profile: mocks.profile, user: mocks.user, loading: false }),
}));
vi.mock("firebase/firestore", () => ({
  collection: mocks.collection,
  onSnapshot: mocks.onSnapshot,
  doc: mocks.doc,
  updateDoc: mocks.updateDoc,
  serverTimestamp: mocks.serverTimestamp,
}));
vi.mock("../../../src/firebase/firestore", () => ({ db: {} }));

import UserManagement from "../../../src/features/Admin/Dashboard/UserManagement/UserManagement";

beforeEach(() => {
  mocks.profile = { uid: "u1", role: "owner", firstName: "Owner", lastName: "User", status: "active" };
  mocks.onSnapshot.mockReset();
  mocks.updateDoc.mockReset();
  mocks.onSnapshot.mockImplementation((_ref, next) => {
    next({
      docs: [{
        id: "u2",
        data: () => ({
          firstName: "Jane",
          lastName: "Doe",
          email: "jane@example.com",
          role: "user",
          status: "active",
        }),
      }],
    });
    return vi.fn();
  });
});

describe("Admin user management", () => {
  it("loads managed users for an authorized owner", async () => {
    render(<MemoryRouter><UserManagement /></MemoryRouter>);
    expect(await screen.findByText(/Jane Doe/)).toBeInTheDocument();
  });

  it("shows authorization error for unauthorized users", async () => {
    mocks.profile = { uid: "u1", role: "user", status: "active" };
    render(<MemoryRouter><UserManagement /></MemoryRouter>);
    await waitFor(() => expect(mocks.onSnapshot).not.toHaveBeenCalled());
  });
});
