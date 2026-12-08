import { mount } from "redom";
import App from "./app.js";
import api from "./api.js";

import "./index.css";

const app = new App({ api });

app.update();

mount(document.body, app);

window.addEventListener("resize", () => {
  api.windowWidth = window.innerWidth;
  app.update(api);
});
