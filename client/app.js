import { el } from "redom";
import Map from "./map.js";
import Radar from "./radar.js";

import "./app.css";

export default class App {
  constructor({ api }) {
    this.api = api;
    this.el = el(
      ".app",
      (this.map = new Map()),
      (this.time = el(".time")),
      (this.radar = new Radar({ map: this.map, api, time: this.time })),
    );
  }
  update(data) {
    this.map.update(data);
    this.radar.update(data);
  }
}
