// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AuthProvider from "@/components/providers/AuthProvider";
import Header from "./Header";

const { signOut, push, refresh } = vi.hoisted(() => ({
  signOut: vi.fn().mockResolvedValue(undefined),
  push: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/tasks",
  useRouter: () => ({ push, refresh }),
}));
vi.mock("next/image", () => ({
  default: () => <span data-testid="account-avatar" />,
}));
vi.mock("@/lib/auth-client", () => ({ authClient: { signOut } }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Header menus", () => {
  function renderHeader() {
    return render(
      <AuthProvider user={{ id: "user-1", name: "Test User", mail: "test@example.com" }}>
        <Header />
      </AuthProvider>,
    );
  }

  it("keeps account and notification menus mutually exclusive and closes outside", async () => {
    renderHeader();
    await userEvent.click(screen.getByRole("button", { name: "Notifications" }));
    expect(screen.getByText("No new notifications.")).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "Open account menu" }));
    expect(screen.queryByText("No new notifications.")).toBeNull();
    expect(screen.getByText("test@example.com")).toBeTruthy();

    await userEvent.click(document.body);
    expect(screen.queryByText("test@example.com")).toBeNull();
  });

  it("signs out through Better Auth", async () => {
    renderHeader();
    await userEvent.click(screen.getByRole("button", { name: "Open account menu" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Sign out" }));
    expect(signOut).toHaveBeenCalledOnce();
    expect(push).toHaveBeenCalledWith("/login");
    expect(refresh).toHaveBeenCalledOnce();
  });
});
