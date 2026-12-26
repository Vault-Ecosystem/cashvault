import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  collection: vi.fn((_db: unknown, ...parts: string[]) => ({ path: parts.join("/") })),
  doc: vi.fn((_db: unknown, ...parts: string[]) => ({ path: parts.join("/") })),
  onSnapshot: vi.fn(),
  setDoc: vi.fn(),
  updateDoc: vi.fn(),
  deleteDoc: vi.fn(),
  currentUser: { uid: "u1" } as { uid: string } | null,
}));

vi.mock("firebase/firestore", () => ({
  collection: mocks.collection,
  doc: mocks.doc,
  onSnapshot: mocks.onSnapshot,
  setDoc: mocks.setDoc,
  updateDoc: mocks.updateDoc,
  deleteDoc: mocks.deleteDoc,
}));
vi.mock("../../src/firebase/firestore", () => ({ db: {} }));
vi.mock("../../src/context/AuthContext", () => ({ useAuth: () => ({ user: mocks.currentUser }) }));

import { DraftProvider } from "../../src/context/DraftsContext";
import { useDrafts } from "../../src/hooks/useDrafts";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <DraftProvider>{children}</DraftProvider>
);

const draft = {
  id: "d1",
  title: "Budget",
  content: "Draft content",
  createdAt: "2026-01-01",
  updatedAt: "2026-01-02",
};

beforeEach(() => {
  mocks.collection.mockClear();
  mocks.doc.mockClear();
  mocks.onSnapshot.mockReset();
  mocks.setDoc.mockReset();
  mocks.updateDoc.mockReset();
  mocks.deleteDoc.mockReset();
  mocks.currentUser = { uid: "u1" };
  mocks.onSnapshot.mockImplementation((_ref, next) => {
    next({
      docs: [{
        id: "d1",
        data: () => ({
          title: "Budget",
          content: "Draft content",
          createdAt: "2026-01-01",
          updatedAt: "2026-01-02",
        }),
      }],
    });
    return vi.fn();
  });
});

describe("DraftProvider", () => {
  it("subscribes and maps draft snapshot documents", async () => {
    const { result } = renderHook(() => useDrafts(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.drafts).toEqual([draft]);
    expect(mocks.collection).toHaveBeenCalledWith({}, "users", "u1", "drafts");
  });

  it("adds, updates, and removes drafts", async () => {
    const { result } = renderHook(() => useDrafts(), { wrapper });

    await act(async () => {
      await result.current.addDraft(draft);
      await result.current.updateDraft({ ...draft, title: "Updated" });
      await result.current.removeDraft("d1");
    });

    expect(mocks.setDoc).toHaveBeenCalledWith(
      { path: "users/u1/drafts/d1" },
      expect.objectContaining({ title: "Budget", content: "Draft content" }),
    );
    expect(mocks.updateDoc).toHaveBeenCalledWith(
      { path: "users/u1/drafts/d1" },
      expect.objectContaining({ title: "Updated", updatedAt: "2026-01-02" }),
    );
    expect(mocks.deleteDoc).toHaveBeenCalledWith({ path: "users/u1/drafts/d1" });
  });

  it("clears drafts and rejects writes when signed out", async () => {
    mocks.currentUser = null;
    const { result } = renderHook(() => useDrafts(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.drafts).toEqual([]);
    await expect(result.current.addDraft(draft)).rejects.toThrow("User is not authenticated");
    await expect(result.current.updateDraft(draft)).rejects.toThrow("User is not authenticated");
    await act(async () => result.current.removeDraft("d1"));
    expect(mocks.onSnapshot).not.toHaveBeenCalled();
  });

  it("propagates Firestore write failures", async () => {
    mocks.setDoc.mockRejectedValue(new Error("draft write failed"));
    const { result } = renderHook(() => useDrafts(), { wrapper });

    await expect(result.current.addDraft(draft)).rejects.toThrow("draft write failed");
  });
});
