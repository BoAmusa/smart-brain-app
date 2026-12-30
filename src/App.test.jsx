import React, { act } from "react";
import { createRoot } from "react-dom/client";
import Particles from "react-tsparticles";
import App from "./App";
import Logo from "./components/Logo/Logo";
import { vi } from "vitest";

// jsdom has no canvas; the real component throws from an async frame after unmount.
vi.mock("react-tsparticles", () => ({ default: vi.fn(() => null) }));

it("renders without crashing", () => {
  const div = document.createElement("div");
  const root = createRoot(div);
  global.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    act(() => root.render(<App />));
    expect(div.textContent).toContain("Sign In");
    expect(Particles.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        className: "particles",
        params: expect.objectContaining({
          particles: expect.objectContaining({
            number: expect.objectContaining({ value: 30 }),
          }),
        }),
      })
    );
    act(() => root.render(<Logo />));
    expect(div.querySelector('img[alt="brain logo"]')).not.toBeNull();
  } finally {
    act(() => root.unmount());
    delete global.IS_REACT_ACT_ENVIRONMENT;
  }
});

describe("updating entries", () => {
  const signedInUser = {
    objectId: "1",
    name: "Ann",
    email: "ann@mail.com",
    entries: 4,
    token: "test-token",
  };
  let div, root, imageResponse;

  const reply = (status, body) =>
    Promise.resolve({
      ok: status < 400,
      status,
      json: () => Promise.resolve(body),
    });
  const type = (selector, value) => {
    const input = div.querySelector(selector);
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value"
    ).set.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };

  beforeEach(async () => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    vi.spyOn(console, "log").mockImplementation(() => {});
    // jsdom has no matchMedia, which toasts use to check for reduced motion.
    window.matchMedia = () => ({ matches: false });
    global.fetch = vi.fn((url) => {
      if (url.endsWith("/signin")) return reply(200, signedInUser);
      if (url.endsWith("/image")) return imageResponse;
      return reply(400, "unable to work with API");
    });
    div = document.body.appendChild(document.createElement("div"));
    root = createRoot(div);
    act(() => root.render(<App />));
    act(() => type("#email-address", signedInUser.email));
    act(() => type("#password", "Passw0rd"));
    await act(async () => div.querySelector('[type="submit"]').click());
  });

  afterEach(() => {
    act(() => root.unmount());
    div.remove();
    delete global.fetch;
    delete window.matchMedia;
    delete global.IS_REACT_ACT_ENVIRONMENT;
    vi.restoreAllMocks();
  });

  const detect = () =>
    act(async () => div.querySelector("button").click());

  it("sends the token and shows the new count", async () => {
    imageResponse = reply(200, { entries: 5 });
    await detect();
    const [, options] = global.fetch.mock.calls.find(([url]) =>
      url.endsWith("/image")
    );
    expect(options.headers.Authorization).toBe("Bearer test-token");
    expect(div.querySelector(".white.f1").textContent).toBe("5");
  });

  it("returns to sign in when the token is rejected", async () => {
    imageResponse = reply(401, "sign in required");
    await detect();
    expect(div.querySelector("legend").textContent).toBe("Sign In");
  });
});
