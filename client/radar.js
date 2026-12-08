import { el, list } from "redom";

import "./radar.css";

export default class Radar {
  constructor({ map, api, time }) {
    this.time = time;
    this.map = map;
    this.api = api;
    this.el = el(
      ".radar",
      (this.rangeInput = el("input", { type: "range" })),
      (this.steps = list(".steps", Step, null, { api })),
    );
  }
  async onmount() {
    const { map } = this;
    const radarInfo = await fetch(
      "https://api.librewxr.net/public/weather-maps.json",
    ).then((res) => res.ok && res.json());

    const timeline = radarInfo.radar.past
      .map((data, i) => {
        const now = i === radarInfo.radar.past.length - 1;

        const result = {
          ...data,
          _i: i,
        };

        if (now) {
          result._now = true;
        }

        return result;
      })
      .concat(
        radarInfo.radar.nowcast.map((data, i) => {
          const result = {
            ...data,
            _i: i,
            _future: true,
          };
          return result;
        }),
      )
      .sort((a, b) => a.time - b.time);

    this.time.textContent = humanTime(timeline.find((data) => data._now).time);
    this.rangeInput.value = timeline.find((data) => data._now)._i;
    this.rangeInput.min = 0;
    this.rangeInput.max = timeline.length - 1;
    this.rangeInput.step = 1;
    this.timeline = timeline;
    this.steps.update(timeline);
    this.rangeInput.oninput = () => {
      this.time.textContent = humanTime(timeline[this.rangeInput.value].time);
      const radarPath = timeline[this.rangeInput.value].path;

      map.map
        .getSource("radar")
        .setTiles([
          `https://api.librewxr.net${radarPath}/512/{z}/{x}/{y}/7/1_1.webp?lightning=bolts`,
        ]);
    };

    const radarPath = timeline.find((data) => data._now).path;

    map.map.addSource("radar", {
      type: "raster",
      tiles: [
        `https://api.librewxr.net${radarPath}/512/{z}/{x}/{y}/7/1_1.webp?lightning=bolts`,
      ],
      maxzoom: 12,
    });

    map.map.addLayer(
      {
        id: "radar",
        source: "radar",
        type: "raster",
        paint: {
          "raster-opacity": 0.75,
        },
      },
      "label_other",
    );
  }
  update(data) {
    const { timeline } = this;
    this.data = data;
    this.steps.update(timeline);
  }
}

class Step {
  constructor({ api }) {
    this.api = api;
    this.el = el(".step");
  }
  update(data, i, timeline) {
    const { api } = this;
    const now = timeline.find((data) => data._now)._i;

    this.el.style.left = `${(i / (timeline.length - 1)) * 100}%`;

    if (api.windowWidth < 480) {
      this.el.style.visibility = i % 4 !== now % 4 ? "hidden" : "";
    } else if (api.windowWidth < 768) {
      this.el.style.visibility = i % 3 !== now % 3 ? "hidden" : "";
    } else if (api.windowWidth < 1024) {
      this.el.style.visibility = i % 2 !== now % 2 ? "hidden" : "";
    } else {
      this.el.style.visibility = "";
    }

    this.el.classList[data._now ? "add" : "remove"]("now");
    this.el.classList[data._future ? "add" : "remove"]("future");
    this.el.textContent = humanTime(data.time);
  }
}

function humanTime(time) {
  const date = new Date(time * 1000);
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");

  return `${hh}:${mm}`;
}
