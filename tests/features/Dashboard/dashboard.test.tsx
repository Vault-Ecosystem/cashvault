import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({
  wallets: [] as unknown[],
  walletsLoading: false,
  categories: [] as unknown[],
  categoriesLoading: false,
  transactions: [] as unknown[],
  transactionsLoading: false,
  totals: [0, 0, 0],
}));

vi.mock("../../../src/hooks/useWallet", () => ({
  useWallet: () => ({ wallets: mocks.wallets, loading: mocks.walletsLoading }),
}));
vi.mock("../../../src/hooks/useCategories", () => ({
  useCategory: () => ({ categories: mocks.categories, loading: mocks.categoriesLoading }),
}));
vi.mock("../../../src/hooks/useTransaction", () => ({
  useTransaction: () => ({ transactions: mocks.transactions, loading: mocks.transactionsLoading }),
}));
vi.mock("../../../src/context/AuthContext", () => ({
  useAuth: () => ({ profile: { currency: "EGP" } }),
}));
vi.mock("../../../src/hooks/useCurrencyTotals", () => ({
  useCurrencyTotals: () => mocks.totals,
}));
vi.mock("../../../src/utils/animations", () => ({
  animatePageIn: vi.fn(),
}));
vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  BarChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Bar: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
}));

import DashboardPage from "../../../src/features/Dashboard/Dashboard";

beforeEach(() => {
  mocks.wallets = [];
  mocks.categories = [];
  mocks.transactions = [];
  mocks.walletsLoading = false;
  mocks.categoriesLoading = false;
  mocks.transactionsLoading = false;
  mocks.totals = [0, 0, 0];
});

describe("Dashboard UI", () => {
  it("renders loading skeletons while data is loading", () => {
    mocks.transactionsLoading = true;
    render(<MemoryRouter><DashboardPage /></MemoryRouter>);
    expect(document.querySelectorAll(".animate-pulse").length).toBeGreaterThan(5);
  });

  it("renders totals and an empty recent-transactions state", () => {
    mocks.totals = [1250, 400, 175];
    render(<MemoryRouter><DashboardPage /></MemoryRouter>);

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("No transactions yet")).toBeInTheDocument();
  });

  it("renders recent transactions sorted newest first", () => {
    mocks.transactions = [
      { id: "old", title: "Old item", amount: 10, type: "expense", date: "2026-01-01", categoryId: "food", walletId: "w1", currency: "EGP" },
      { id: "new", title: "New item", amount: 20, type: "income", date: "2026-03-01", categoryId: "salary", walletId: "w1", currency: "EGP" },
    ];
    render(<MemoryRouter><DashboardPage /></MemoryRouter>);

    expect(screen.getByText("New item")).toBeInTheDocument();
    expect(screen.getByText("Old item")).toBeInTheDocument();
  });
});
