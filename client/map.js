import { el } from "redom";
import {
  Map as MaplibreMap,
  GeolocateControl,
  setWorkerUrl,
} from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
setWorkerUrl(workerUrl);

import "maplibre-gl/dist/maplibre-gl.css";
import "./map.css";

export default class Map {
  constructor() {
    this.el = el(".map");
  }
  async onmount() {
    const style = await fetch(
      "https://tiles.openfreemap.org/styles/positron",
    ).then((res) => res.ok && res.json());

    style.projection = {
      type: "globe",
    };

    this.map = new MaplibreMap({
      container: this.el,
      style,
      center: [0, 0],
      zoom: 2,
      hash: "p",
    });

    const geolocateControl = new GeolocateControl({
      positionOptions: {
        enableHighAccuracy: true,
      },
      trackUserLocation: true,
    });

    this.map.addControl(geolocateControl, "bottom-right");
  }
  update(data) {}
}
