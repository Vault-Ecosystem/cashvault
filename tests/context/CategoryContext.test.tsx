import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  collection: vi.fn((_db: unknown, ...parts: string[]) => ({ path: parts.join("/") })),
  doc: vi.fn((_db: unknown, ...parts: string[]) => ({ path: parts.join("/") })),
  onSnapshot: vi.fn(),
  setDoc: vi.fn(),
  updateDoc: vi.fn(),
  deleteDoc: vi.fn(),
  writeBatch: vi.fn(),
  currentUser: { uid: "u1" } as { uid: string } | null,
}));

vi.mock("firebase/firestore", () => ({
  collection: mocks.collection,
  doc: mocks.doc,
  onSnapshot: mocks.onSnapshot,
  setDoc: mocks.setDoc,
  updateDoc: mocks.updateDoc,
  deleteDoc: mocks.deleteDoc,
  writeBatch: mocks.writeBatch,
}));
vi.mock("../../src/firebase/firestore", () => ({ db: {} }));
vi.mock("../../src/context/AuthContext", () => ({ useAuth: () => ({ user: mocks.currentUser }) }));

import { CategoryProvider, useCategory } from "../../src/context/CategoryContext";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <CategoryProvider>{children}</CategoryProvider>
);

const category = {
  id: "food",
  name: "Food",
  type: "expense" as const,
  color: "#f00",
  icon: "utensils",
};

beforeEach(() => {
  Object.values(mocks).forEach((mock) => {
    if (typeof mock === "function" && "mockReset" in mock) mock.mockReset();
  });
  mocks.currentUser = { uid: "u1" };
  mocks.writeBatch.mockReturnValue({
    set: vi.fn(),
    commit: vi.fn().mockResolvedValue(undefined),
  });
  mocks.onSnapshot.mockImplementation((_ref, next) => {
    next({
      empty: false,
      docs: [{ id: "food", data: () => ({ name: "Food", type: "expense", color: "#f00", icon: "utensils" }) }],
    });
    return vi.fn();
  });
});

describe("CategoryProvider", () => {
  it("subscribes to categories and maps snapshot data", async () => {
    const { result } = renderHook(() => useCategory(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.categories).toEqual([category]);
    expect(mocks.collection).toHaveBeenCalledWith({}, "users", "u1", "categories");
  });

  it("adds, edits, and deletes category documents", async () => {
    const { result } = renderHook(() => useCategory(), { wrapper });

    await act(async () => {
      await result.current.addCategory(category);
      await result.current.editCategory({ ...category, name: "Groceries" });
      await result.current.removeCategory("food");
    });

    expect(mocks.setDoc).toHaveBeenCalledWith(
      { path: "users/u1/categories/food" },
      expect.objectContaining({ name: "Food", type: "expense" }),
    );
    expect(mocks.updateDoc).toHaveBeenCalledWith(
      { path: "users/u1/categories/food" },
      expect.objectContaining({ name: "Groceries" }),
    );
    expect(mocks.deleteDoc).toHaveBeenCalledWith({ path: "users/u1/categories/food" });
  });

it("creates default categories for an empty collection", async () => {
    const batchSet = vi.fn();
    const batchCommit = vi.fn().mockResolvedValue(undefined);

    mocks.writeBatch.mockReturnValue({
        set: batchSet,
        commit: batchCommit,
    });

    mocks.onSnapshot.mockImplementation((_ref, next) => {
        next({ empty: true, docs: [] });
        return vi.fn();
    });

    renderHook(() => useCategory(), { wrapper });

    await waitFor(() => {
        expect(mocks.writeBatch).toHaveBeenCalledWith({});
        expect(batchSet).toHaveBeenCalled();
        expect(batchCommit).toHaveBeenCalled();
    });
});

  it("clears state and rejects writes without authentication", async () => {
    mocks.currentUser = null;
    const { result } = renderHook(() => useCategory(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.categories).toEqual([]);
    await expect(result.current.addCategory(category)).rejects.toThrow("User is not authenticated");
    await expect(result.current.editCategory(category)).rejects.toThrow("User is not authenticated");
    await act(async () => result.current.removeCategory("food"));
    expect(mocks.onSnapshot).not.toHaveBeenCalled();
  });
});
