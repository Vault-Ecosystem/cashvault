import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  transactions: [] as unknown[],
  wallets: [] as unknown[],
  categories: [] as unknown[],
}));

vi.mock("../../../src/context/AuthContext", () => ({
  useAuth: () => ({ profile: { currency: "EGP" } }),
}));
vi.mock("../../../src/hooks/useTransaction", () => ({
  useTransaction: () => ({ transactions: mocks.transactions }),
}));
vi.mock("../../../src/hooks/useWallet", () => ({
  useWallet: () => ({ wallets: mocks.wallets }),
}));
vi.mock("../../../src/hooks/useCategories", () => ({
  useCategory: () => ({ categories: mocks.categories }),
}));
vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PieChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Pie: () => <div />,
  Cell: () => <div />,
  BarChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Bar: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
}));
vi.mock("html2canvas-pro", () => ({ default: vi.fn() }));
vi.mock("jspdf", () => ({ default: vi.fn(() => ({ save: vi.fn() })) }));

import ReportsPage from "../../../src/features/Reports/Reports";

describe("Reports UI", () => {
  it("renders report period controls and an empty-state report", () => {
    render(<ReportsPage />);

    expect(screen.getByRole("button", { name: /daily/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /weekly/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /monthly/i })).toBeInTheDocument();
    expect(screen.getAllByText(/No .* recorded during this period/i).length).toBeGreaterThan(0);
  });

  it("switches report periods", () => {
    render(<ReportsPage />);
    fireEvent.click(screen.getByRole("button", { name: /weekly/i }));
    expect(screen.getByRole("button", { name: /weekly/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /monthly/i }));
    expect(screen.getByRole("button", { name: /monthly/i })).toBeInTheDocument();
  });
});
