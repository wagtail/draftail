import React from "react";
import { mount } from "enzyme";

const stories = import.meta.glob("../../examples/*.story.tsx", { eager: true });
for (const module of Object.values(stories)) {
  for (const [key, story] of Object.entries(module)) {
    if (key !== "default") {
      it(`${module.default.title} / ${story.name}`, () => {
        mount(React.createElement(story.render)).unmount();
      });
    }
  }
}
