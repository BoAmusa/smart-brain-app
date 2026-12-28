import React from "react";
import ReactDOM from "react-dom";
import App from "./App";

// jsdom has no canvas; the real component throws from an async frame after unmount.
jest.mock("react-particles-js", () => () => null);

it("renders without crashing", () => {
  const div = document.createElement("div");
  ReactDOM.render(<App />, div);
  ReactDOM.unmountComponentAtNode(div);
});
