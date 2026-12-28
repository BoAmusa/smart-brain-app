import React, { act } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import Logo from "./components/Logo/Logo";

// jsdom has no canvas; the real component throws from an async frame after unmount.
jest.mock("react-particles-js", () => () => null);

it("renders without crashing", () => {
  const div = document.createElement("div");
  const root = createRoot(div);
  global.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    act(() => root.render(<App />));
    expect(div.textContent).toContain("Sign In");
    act(() => root.render(<Logo />));
    expect(div.querySelector('img[alt="brain logo"]')).not.toBeNull();
  } finally {
    act(() => root.unmount());
    delete global.IS_REACT_ACT_ENVIRONMENT;
  }
});
