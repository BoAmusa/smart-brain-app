import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import "tachyons";
import "react-hot-toast";

createRoot(document.getElementById("root")).render(<App />);
