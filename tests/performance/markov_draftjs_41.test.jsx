import React from "react";
import { mount } from "enzyme";
import Benchmark, { BenchmarkType } from "react-component-benchmark";

import MarkovBenchmark from "./MarkovBenchmark";

const PERFORMANCE_BUFFER = 3;

/**
 * Performance numbers: highest seen number, multiplied by 1.5 factor.
 */
describe("performance", () => {
  let onComplete;
  let results;

  beforeEach(() => {
    results = null;
    onComplete = vi.fn((r) => {
      results = r;
    });
  });

  it("markov_draftjs[41] mount", async () => {
    const ref = React.createRef();
    mount(
      <Benchmark
        ref={ref}
        component={() => <MarkovBenchmark id={41} />}
        onComplete={onComplete}
        samples={25}
        type={BenchmarkType.MOUNT}
      />,
    );
    ref.current.start();
    await vi.waitFor(() => expect(onComplete).toHaveBeenCalled(), {
      timeout: 10000,
    });
    expect(results.mean).toBeLessThan(87 * PERFORMANCE_BUFFER);
    expect(results.min).toBeLessThan(49 * PERFORMANCE_BUFFER);
    expect(results.median).toBeLessThan(70 * PERFORMANCE_BUFFER);
    expect(results.max).toBeLessThan(278 * PERFORMANCE_BUFFER);
  });

  it("markov_draftjs[41] unmount", async () => {
    const ref = React.createRef();
    mount(
      <Benchmark
        ref={ref}
        component={() => <MarkovBenchmark id={41} />}
        onComplete={onComplete}
        samples={25}
        type={BenchmarkType.UNMOUNT}
      />,
    );
    ref.current.start();
    await vi.waitFor(() => expect(onComplete).toHaveBeenCalled(), {
      timeout: 10000,
    });
    expect(results.mean).toBeLessThan(2 * PERFORMANCE_BUFFER);
    expect(results.min).toBeLessThan(1 * PERFORMANCE_BUFFER);
    expect(results.median).toBeLessThan(2 * PERFORMANCE_BUFFER);
    expect(results.max).toBeLessThan(12 * PERFORMANCE_BUFFER);
  });

  it("markov_draftjs[41] update", async () => {
    const ref = React.createRef();
    mount(
      <Benchmark
        ref={ref}
        component={() => <MarkovBenchmark id={41} />}
        onComplete={onComplete}
        samples={25}
        type={BenchmarkType.UPDATE}
      />,
    );
    ref.current.start();
    await vi.waitFor(() => expect(onComplete).toHaveBeenCalled(), {
      timeout: 10000,
    });
    expect(results.mean).toBeLessThan(3 * PERFORMANCE_BUFFER);
    expect(results.min).toBeLessThan(1 * PERFORMANCE_BUFFER);
    expect(results.median).toBeLessThan(2 * PERFORMANCE_BUFFER);
    expect(results.max).toBeLessThan(46 * PERFORMANCE_BUFFER);
  });
});
