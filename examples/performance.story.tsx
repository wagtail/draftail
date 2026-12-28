import React from "react";
import { RawDraftContentState } from "draft-js";
import markovContentStates from "markov_draftjs";

import { DraftailEditor } from "../src/index";

import EditorBenchmark from "./components/EditorBenchmark";
import { benchmarkProps } from "../tests/performance/MarkovBenchmark";

const contentStates = markovContentStates as RawDraftContentState[];

const NB_EDITORS = 50;
const NB_EDITORS_LOW = 5;
const MAX_EDITORS = contentStates.length;

const header = (
  <p>
    Enable the{" "}
    <a
      className="link"
      href="https://developers.google.com/web/tools/chrome-devtools/evaluate-performance/reference#fps-meter"
    >
      Chrome DevTools FPS meter
    </a>
  </p>
);
export default { title: "Performance" };

export const MarkovDraftjs41 = {
  name: `markov_draftjs 41`,
  render: () => (
    <>
      {header}
      <EditorBenchmark
        componentProps={{
          rawContentState: contentStates[41],
          ...benchmarkProps,
        }}
        runOnMount
      />
      <DraftailEditor rawContentState={contentStates[41]} {...benchmarkProps} />
    </>
  ),
};

export const MarkovRange4 = {
  name: `markov_draftjs 0-${NB_EDITORS_LOW}`,
  render: () => (
    <>
      {header}
      <>
        {contentStates.slice(0, NB_EDITORS_LOW).map((contentState, i) => (
          <DraftailEditor
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            rawContentState={contentState}
            {...benchmarkProps}
          />
        ))}
      </>
    </>
  ),
};

export const MarkovRange3 = {
  name: `markov_draftjs 0-${NB_EDITORS}`,
  render: () => (
    <>
      {header}
      <>
        {contentStates.slice(0, NB_EDITORS).map((contentState, i) => (
          <DraftailEditor
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            rawContentState={contentState}
            {...benchmarkProps}
          />
        ))}
      </>
    </>
  ),
};

export const MarkovRange2 = {
  name: `markov_draftjs ${MAX_EDITORS - NB_EDITORS_LOW}-${MAX_EDITORS}`,
  render: () => (
    <>
      {header}
      <>
        {contentStates.slice(-NB_EDITORS_LOW).map((contentState, i) => (
          <DraftailEditor
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            rawContentState={contentState}
            {...benchmarkProps}
          />
        ))}
      </>
    </>
  ),
};

export const MarkovRange1 = {
  name: `markov_draftjs ${MAX_EDITORS - NB_EDITORS}-${MAX_EDITORS}`,
  render: () => (
    <>
      {header}
      <>
        {contentStates.slice(-NB_EDITORS).map((contentState, i) => (
          <DraftailEditor
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            rawContentState={contentState}
            {...benchmarkProps}
          />
        ))}
      </>
    </>
  ),
};
