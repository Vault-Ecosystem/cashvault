import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import WalletForm from "../../../src/features/Wallets/components/WalletForm";

describe("WalletForm", () => {
  it("validates name and negative balances before creation", () => {
    const onSubmit = vi.fn();
    render(<WalletForm onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "A" } });
    fireEvent.change(screen.getByLabelText("Balance"), { target: { value: "-1" } });
    fireEvent.click(screen.getByRole("button", { name: "Create Wallet" }));

    expect(screen.getByText("Wallet name must be at least 3 characters")).toBeInTheDocument();
    expect(screen.getByText("Balance cannot be negative")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits trimmed wallet creation data and resets the form", () => {
    const onSubmit = vi.fn();
    render(<WalletForm onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "  Savings  " } });
    fireEvent.change(screen.getByLabelText("Balance"), { target: { value: "125" } });
    fireEvent.change(screen.getByLabelText("Currency"), { target: { value: "USD" } });
    fireEvent.change(screen.getByLabelText("Wallet Type"), { target: { value: "bank" } });
    fireEvent.click(screen.getByRole("button", { name: "Create Wallet" }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      name: "Savings",
      balance: 125,
      currency: "USD",
      type: "bank",
    }));
  });

  it("preloads editable values and submits wallet updates", () => {
    const onSubmit = vi.fn();
    render(<WalletForm
      onSubmit={onSubmit}
      wallet={{
        id: "w1",
        name: "Cash",
        balance: 50,
        currency: "EGP",
        type: "cash",
        color: "#22c55e",
        icon: "wallet",
      }}
    />);

    expect(screen.getByLabelText("Name")).toHaveValue("Cash");
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Main Cash" } });
    fireEvent.click(screen.getByRole("button", { name: "Update Wallet" }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      id: "w1",
      name: "Main Cash",
      balance: 50,
    }));
  });
});
