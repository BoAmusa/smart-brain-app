import React, { act } from "react";
import { createRoot } from "react-dom/client";
import Particles from "react-tsparticles";
import App from "./App";
import Logo from "./components/Logo/Logo";

// jsdom has no canvas; the real component throws from an async frame after unmount.
jest.mock("react-tsparticles", () => jest.fn(() => null));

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
