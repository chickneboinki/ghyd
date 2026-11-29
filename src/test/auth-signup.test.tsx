import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  signUp: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
  getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
  onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));
vi.mock("@/components/fx/Shell", () => ({ Logo: () => null }));
vi.mock("@/integrations/lovable/index", () => ({ lovable: { auth: {} } }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  useNavigate: () => vi.fn(),
}));
import { Route } from "@/routes/auth";

afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("Username signup", () => {
  async function signup(username: string) {
    const Component = Route.options.component;
    if (!Component) throw new Error("Missing auth page");
    render(<Component />);
    fireEvent.click(screen.getByRole("button", { name: "Create an account" }));
    fireEvent.change(screen.getByPlaceholderText("Username"), { target: { value: username } });
    fireEvent.change(screen.getByPlaceholderText("Password"), { target: { value: "test-password-123" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign up" }));
    await waitFor(() => expect(auth.signUp).toHaveBeenCalledOnce());
  }

  it("creates an account with just username and password", async () => {
    await signup("BirchTester");
    expect(auth.signUp).toHaveBeenCalledWith({
      email: "birchtester@users.birchos.app", password: "test-password-123",
      options: { emailRedirectTo: window.location.origin, data: { username: "birchtester" } },
    });
  });

  it("normalizes case without collecting extra account-profile fields", async () => {
    await signup("BIRCHtester");
    expect(auth.signUp).toHaveBeenCalledWith({
      email: "birchtester@users.birchos.app", password: "test-password-123",
      options: { emailRedirectTo: window.location.origin, data: { username: "birchtester" } },
    });
  });
});