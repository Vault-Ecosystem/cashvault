import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({
  user: null as unknown,
  loading: false,
  platform: { runtime: "web", nativePlatform: null, webPlatform: "windows", webDevice: "desktop" },
}));

vi.mock("../../../src/context/AuthContext", () => ({
  useAuth: () => ({ user: mocks.user, loading: mocks.loading }),
}));
vi.mock("../../../src/features/Landing/platform/usePlatform", () => ({
  usePlatform: () => mocks.platform,
}));
vi.mock("../../../src/features/Landing/components/Web/WebLanding", () => ({
  default: () => <div>Web landing</div>,
}));
vi.mock("../../../src/features/Landing/components/Desktop/DesktopLanding", () => ({
  default: () => <div>Desktop landing</div>,
}));
vi.mock("../../../src/features/Landing/components/Android/AndroidLanding", () => ({
  default: () => <div>Android landing</div>,
}));
vi.mock("../../../src/components/Loading", () => ({
  default: () => <div>Loading</div>,
}));

import LandingPage from "../../../src/features/Landing/LandingPage";

beforeEach(() => {
  mocks.user = null;
  mocks.loading = false;
  mocks.platform = { runtime: "web", nativePlatform: null, webPlatform: "windows", webDevice: "desktop" };
});

describe("Landing page", () => {
  it("renders loading before platform resolution", () => {
    mocks.loading = true;
    render(<MemoryRouter><LandingPage /></MemoryRouter>);
    expect(screen.getByText("Loading")).toBeInTheDocument();
  });

  it("renders web, desktop, and Android platform variants", () => {
    const { rerender } = render(<MemoryRouter><LandingPage /></MemoryRouter>);
    expect(screen.getByText("Web landing")).toBeInTheDocument();

    mocks.platform = { runtime: "electron", nativePlatform: null, webPlatform: null, webDevice: null };
    rerender(<MemoryRouter><LandingPage /></MemoryRouter>);
    expect(screen.getByText("Desktop landing")).toBeInTheDocument();

    mocks.platform = { runtime: "capacitor", nativePlatform: "android", webPlatform: null, webDevice: null };
    rerender(<MemoryRouter><LandingPage /></MemoryRouter>);
    expect(screen.getByText("Android landing")).toBeInTheDocument();
  });

  it("redirects authenticated users to the dashboard", () => {
    mocks.user = { uid: "u1" };
    render(<MemoryRouter initialEntries={["/"]}><LandingPage /></MemoryRouter>);
    expect(document.querySelector("main")).not.toBeInTheDocument();
  });
});
