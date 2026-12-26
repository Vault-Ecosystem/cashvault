import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  categories: [] as Array<{ id: string; name: string; type: string; color: string }>,
  wallets: [] as Array<{ id: string; name: string; balance: number; currency: string; type: string; color: string }>,
}));

vi.mock("../../../src/hooks/useCategories", () => ({
  useCategory: () => ({ categories: mocks.categories }),
}));
vi.mock("../../../src/hooks/useWallet", () => ({
  useWallet: () => ({ wallets: mocks.wallets }),
}));

import TransactionForm from "../../../src/features/Transactions/components/TransactionForm";

beforeEach(() => {
  mocks.categories = [
    { id: "food", name: "Food", type: "expense", color: "#f00" },
    { id: "salary", name: "Salary", type: "income", color: "#0f0" },
  ];
  mocks.wallets = [
    { id: "w1", name: "Cash", balance: 100, currency: "EGP", type: "cash", color: "#000" },
    { id: "w2", name: "Bank", balance: 200, currency: "EGP", type: "bank", color: "#111" },
  ];
});

describe("TransactionForm", () => {
  it("renders and validates an expense title and amount", () => {
    const onSubmit = vi.fn();
    render(<TransactionForm
      walletOptions={[{ value: "w1", label: "Cash" }]}
      onSubmit={onSubmit}
    />);

    vi.spyOn(window, "alert").mockImplementation(() => {});
    fireEvent.change(screen.getByLabelText("Amount"), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "Create Transaction" }));

    expect(window.alert).toHaveBeenCalledWith("Amount must be greater than zero");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits a valid expense transaction", () => {
    const onSubmit = vi.fn();
    render(<TransactionForm
      walletOptions={[{ value: "w1", label: "Cash" }]}
      onSubmit={onSubmit}
    />);

    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Lunch" } });
    fireEvent.change(screen.getByLabelText("Amount"), { target: { value: "25" } });
    fireEvent.click(screen.getByRole("button", { name: "Create Transaction" }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      title: "Lunch",
      amount: 25,
      type: "expense",
      walletId: "w1",
    }));
  });

  it("submits a same-currency transfer to a different wallet", () => {
    const onSubmit = vi.fn();
    vi.spyOn(window, "alert").mockImplementation(() => {});
    render(<TransactionForm
      walletOptions={[{ value: "w1", label: "Cash" }, { value: "w2", label: "Bank" }]}
      onSubmit={onSubmit}
    />);

    fireEvent.change(screen.getByLabelText("Type"), { target: { value: "transfer" } });
    fireEvent.change(screen.getByLabelText("Amount"), { target: { value: "10" } });
    fireEvent.change(screen.getByLabelText("To Wallet"), { target: { value: "w2" } });
    fireEvent.click(screen.getByRole("button", { name: "Transfer Money" }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      amount: 10,
      type: "transfer",
      walletId: "w1",
      toWalletId: "w2",
    }));
  });
});
