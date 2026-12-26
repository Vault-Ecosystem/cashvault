import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
  register: vi.fn(),
  profile: null as unknown,
}));

vi.mock("../../../src/context/AuthContext", () => ({
  useAuth: () => ({
    login: mocks.login,
    register: mocks.register,
    profile: mocks.profile,
  }),
}));

import LoginPage from "../../../src/features/Auth/Login";
import RegisterPage from "../../../src/features/Auth/Register";

beforeEach(() => {
  mocks.login.mockReset();
  mocks.register.mockReset();
  mocks.profile = null;
});

describe("Authentication UI", () => {
  it("validates login fields and submits a valid sign-in", async () => {
    render(<MemoryRouter><LoginPage /></MemoryRouter>);

    fireEvent.submit(screen.getByRole("button", { name: "Sign in" }).closest("form")!);
    expect(await screen.findByText("Please enter your email.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: " test@example.com " } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret12" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => expect(mocks.login).toHaveBeenCalledWith("test@example.com", "secret12"));
  });

  it("shows mapped Firebase login errors", async () => {
    mocks.login.mockRejectedValue(new Error("Firebase: Error (auth/invalid-credential)."));
    render(<MemoryRouter><LoginPage /></MemoryRouter>);

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "bad@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Invalid email or password.")).toBeInTheDocument();
  });

  it("validates registration fields and submits a matching password", async () => {
    render(<MemoryRouter><RegisterPage /></MemoryRouter>);

    fireEvent.submit(screen.getByRole("button", { name: "Create account" }).closest("form")!);
    expect(await screen.findByText("Please enter your first and last name.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("First name"), { target: { value: "Jane" } });
    fireEvent.change(screen.getByLabelText("Last name"), { target: { value: "Doe" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "jane@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret12" } });
    fireEvent.change(screen.getByLabelText("Confirm password"), { target: { value: "secret12" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => expect(mocks.register).toHaveBeenCalledWith("Jane", "Doe", "jane@example.com", "secret12"));
  });

  it("shows password mismatch and duplicate-email errors", async () => {
    mocks.register.mockRejectedValue(new Error("Firebase: Error (auth/email-already-in-use)."));
    render(<MemoryRouter><RegisterPage /></MemoryRouter>);

    fireEvent.change(screen.getByLabelText("First name"), { target: { value: "Jane" } });
    fireEvent.change(screen.getByLabelText("Last name"), { target: { value: "Doe" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "jane@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret12" } });
    fireEvent.change(screen.getByLabelText("Confirm password"), { target: { value: "different" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Passwords do not match.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Confirm password"), { target: { value: "secret12" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("This email is already registered.")).toBeInTheDocument();
  });
});
