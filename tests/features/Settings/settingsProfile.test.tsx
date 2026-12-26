import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  profile: {
    uid: "u1",
    firstName: "Jane",
    lastName: "Doe",
    email: "jane@example.com",
    role: "user",
    status: "active",
    currency: "EGP",
  } as Record<string, unknown>,
  user: { uid: "u1", email: "jane@example.com" },
  loading: false,
  updateProfileData: vi.fn(),
}));

vi.mock("../../../src/context/AuthContext", () => ({
  useAuth: () => ({
    profile: mocks.profile,
    user: mocks.user,
    loading: mocks.loading,
    updateProfileData: mocks.updateProfileData,
  }),
}));
vi.mock("../../../src/utils/animations", () => ({
  animatePageIn: vi.fn(),
  animateListIn: vi.fn(),
}));

import SettingsPage from "../../../src/features/Settings/Settings";
import ProfilePage from "../../../src/features/Profile/Profile";

beforeEach(() => {
  mocks.loading = false;
  mocks.profile = {
    uid: "u1",
    firstName: "Jane",
    lastName: "Doe",
    email: "jane@example.com",
    role: "user",
    status: "active",
    currency: "EGP",
  };
  mocks.updateProfileData.mockReset();
  mocks.updateProfileData.mockResolvedValue(undefined);
});

describe("Settings and Profile UI", () => {
  it("updates the account currency preference", async () => {
    render(<SettingsPage />);
    fireEvent.change(screen.getByLabelText("Currency"), { target: { value: "USD" } });
    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    await waitFor(() => expect(mocks.updateProfileData).toHaveBeenCalledWith({ currency: "USD" }));
    expect(await screen.findByText("Saved successfully")).toBeInTheDocument();
  });

  it("renders and updates profile fields", async () => {
    render(<ProfilePage />);
    fireEvent.click(screen.getByRole("button", { name: /edit/i }));

    const firstName = screen.getByDisplayValue("Jane");
    fireEvent.change(firstName, { target: { value: "Janet" } });
    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    await waitFor(() => expect(mocks.updateProfileData).toHaveBeenCalledWith(expect.objectContaining({
      firstName: "Janet",
      lastName: "Doe",
    })));
  });

  it("shows profile loading state", () => {
    mocks.loading = true;
    render(<ProfilePage />);
    expect(document.querySelectorAll(".animate-pulse").length).toBeGreaterThan(2);
  });
});
