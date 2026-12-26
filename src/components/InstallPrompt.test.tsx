import { act, fireEvent, render, screen } from "@testing-library/react";
import InstallPrompt from "./InstallPrompt";

const originalAgent = Object.getOwnPropertyDescriptor(navigator, "userAgent");
const originalMatchMedia = window.matchMedia;

function setAgent(value: string) {
  Object.defineProperty(navigator, "userAgent", { configurable: true, value });
}

beforeEach(() => {
  window.matchMedia = jest.fn().mockReturnValue({
    matches: false,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  });
});

afterEach(() => {
  if (originalAgent) Object.defineProperty(navigator, "userAgent", originalAgent);
  window.matchMedia = originalMatchMedia;
});

it("shows iOS home-screen instructions", () => {
  setAgent("iPhone");
  render(<InstallPrompt />);
  fireEvent.click(screen.getByRole("button", { name: "How to install" }));
  expect(screen.getByText("Add to Home Screen")).toBeInTheDocument();
});

it("uses the native Android prompt when available", async () => {
  setAgent("Android");
  render(<InstallPrompt />);
  const prompt = jest.fn().mockResolvedValue(undefined);
  const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
    prompt,
    userChoice: Promise.resolve({ outcome: "accepted" }),
  });
  act(() => { window.dispatchEvent(event); });
  expect(event.defaultPrevented).toBe(true);
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Install app" })); });
  expect(prompt).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
});

it("offers Android menu instructions when no native prompt is available", () => {
  setAgent("Android");
  render(<InstallPrompt />);
  fireEvent.click(screen.getByRole("button", { name: "How to install" }));
  expect(screen.getByText("Install app")).toBeInTheDocument();
});

it("hides the suggestion in standalone mode", () => {
  setAgent("Android");
  jest.mocked(window.matchMedia).mockReturnValue({
    matches: true,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  } as unknown as MediaQueryList);
  const { container } = render(<InstallPrompt />);
  expect(container).toBeEmptyDOMElement();
});

it("hides the suggestion on unsupported desktop browsers", () => {
  setAgent("Desktop");
  const { container } = render(<InstallPrompt />);
  expect(container).toBeEmptyDOMElement();
});
