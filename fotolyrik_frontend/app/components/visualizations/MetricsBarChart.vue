<script setup lang="ts">
import * as d3 from "d3";

const props = withDefaults(defineProps<{
  data: Object;
  width?: number;
  height?: number;
  legend: Record<string, string>;
  /** Bar color per key. Defaults to d3.schemeTableau10. */
  colors?: Record<string, string>;
  /** Bar color per key on hover. Without it, a hovered bar fades to 70 % opacity. */
  hoverColors?: Record<string, string>;
  /** Fixed bar thickness in screen pixels. The chart then uses the container width and computes its own height. */
  barThickness?: number;
  /** Show an x axis with grid lines and German number format. */
  axis?: boolean;
  /** Show label and value in a tooltip on hover instead of the value next to the bar. */
  tooltip?: boolean;
  /** On narrow containers (< 500 px), put the labels above thin bars. */
  stackMobileLabels?: boolean;
}>(), {
  axis: false,
  tooltip: false,
  stackMobileLabels: true
});

const legend = props.legend;
const svgRef = ref<SVGSVGElement | null>(null);
const containerRef = ref<HTMLDivElement | null>(null);
const tooltipRef = ref<HTMLDivElement | null>(null);

const keys = Object.keys(legend) as (keyof typeof legend)[];

const formatNumber = (value: number) => new Intl.NumberFormat('de-DE').format(value);
const colorOf = (key: string, index: number) =>
    props.colors?.[key] ?? d3.schemeTableau10[index % d3.schemeTableau10.length]!;

function render() {
  if (!svgRef.value || !containerRef.value || !props.data) return;

  const containerWidth = containerRef.value.clientWidth || 700;
  const isMobile = props.stackMobileLabels && containerWidth < 500;
  const fixedThickness = props.barThickness !== undefined;

  const padding = isMobile ? 0.3 : 0.2;
  const top = 10;
  const bottom = props.axis ? 24 : 10;

  const width = fixedThickness ? containerWidth : (props.width ?? 700);
  const height = fixedThickness
      // band height so that bandwidth == barThickness: step * (n + padding) with step = thickness / (1 - padding)
      ? Math.ceil(props.barThickness! / (1 - padding) * (keys.length + padding)) + top + bottom
      : isMobile
          ? keys.length * 60
          : (props.height ?? 200);

  const labelArea = isMobile ? 0 : (fixedThickness && containerWidth < 500 ? 120 : 180);
  const valuePad = 8;

  d3.select(svgRef.value)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .selectAll("*").remove();

  const color = d3.scaleOrdinal<string>()
      .domain(keys)
      .range(keys.map((key, index) => colorOf(key, index)));

  const values = keys.map(k => (props.data as any)[k]);

  const y = d3.scaleBand()
      .domain(keys)
      .range([top, height - bottom])
      .padding(padding);

  const x = d3.scaleLinear()
      .domain([0, d3.max(values) ?? 0])
      .nice()
      .range([labelArea, width - 40]);

  const svg = d3.select(svgRef.value);

  if (props.axis) {
    svg.append("g")
        .attr("transform", `translate(0,${height - bottom})`)
        .call(d3.axisBottom(x)
            .ticks(5)
            .tickFormat(value => formatNumber(value as number))
            .tickSizeInner(-(height - bottom - top))
            .tickSizeOuter(0))
        .call(g => g.select(".domain").remove())
        .call(g => g.selectAll("line").attr("stroke", "currentColor").attr("stroke-opacity", 0.15))
        .call(g => g.selectAll("text").attr("fill", "currentColor").style("font-size", "12px"));
  }

  const barHeight = (d: string) => fixedThickness
      ? props.barThickness!
      : (isMobile ? 12 : y.bandwidth());
  const barY = (d: string) => fixedThickness
      ? y(d)! + (y.bandwidth() - props.barThickness!) / 2
      : (isMobile ? (y(d)! + 24) : y(d)!);

  const tooltip = d3.select(tooltipRef.value);

  svg.selectAll("rect")
      .data(keys)
      .enter()
      .append("rect")
      .attr("x", labelArea)
      .attr("y", d => barY(d))
      .attr("height", d => barHeight(d))
      .attr("fill", d => color(d))
      .attr("opacity", 1)
      .style("cursor", "pointer")
      .attr("width", 0)
      .on("mouseover", function (_, d) {
        if (props.hoverColors?.[d]) {
          d3.select(this).attr("fill", props.hoverColors[d]);
        } else {
          d3.select(this).attr("opacity", 0.7);
        }
        if (props.tooltip) {
          tooltip.style("display", "block")
              .html(`<p class="font-semibold">${legend[d] ?? ""}</p><p>${formatNumber((props.data as any)[d])}</p>`);
        } else {
          d3.select(svgRef.value!)
              .selectAll("text.value")
              .filter(v => v === d)
              .style("opacity", 1);
        }
      })
      .on("mousemove", function (event) {
        if (!props.tooltip) return;
        const [px, py] = d3.pointer(event, containerRef.value);
        tooltip.style("left", `${px + 12}px`).style("top", `${py - 12}px`);
      })
      .on("mouseout", function (_, d) {
        d3.select(this).attr("fill", color(d)).attr("opacity", 1);
        if (props.tooltip) {
          tooltip.style("display", "none");
        } else {
          d3.select(svgRef.value!)
              .selectAll("text.value")
              .filter(v => v === d)
              .style("opacity", 0);
        }
      })
      .transition()
      .duration(1000)
      .delay((_, i) => i * 100)
      .attr("width", d => Math.max(0, x((props.data as any)[d]) - labelArea));

  svg.selectAll("text.label")
      .data(keys)
      .enter()
      .append("text")
      .attr("x", 0)
      .attr("y", d => isMobile ? y(d)! : (y(d)! + y.bandwidth() / 2))
      .attr("dy", isMobile ? "1em" : "0.35em")
      .style("font-size", isMobile ? "18px" : "12px")
      .style("font-weight", isMobile ? "600" : "normal")
      .style("fill", "currentColor")
      .text(d => legend[d] ?? "");

  if (!props.tooltip) {
    svg.selectAll("text.value")
        .data(keys)
        .enter()
        .append("text")
        .attr("class", "value")
        .attr("x", d => x((props.data as any)[d]) + valuePad)
        .attr("y", d => isMobile ? (y(d)! + 24 + 6) : (y(d)! + y.bandwidth() / 2))
        .attr("dy", "0.35em")
        .style("font-size", isMobile ? "14px" : "12px")
        .style("fill", "currentColor")
        .style("opacity", 0)
        .text(d => (props.data as any)[d]);
  }
}

let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  render();

  if (containerRef.value) {
    resizeObserver = new ResizeObserver(() => render());
    resizeObserver.observe(containerRef.value);
  }
});

onUnmounted(() => {
  if (resizeObserver) resizeObserver.disconnect();
});

watch(
    [() => props.data, () => props.barThickness],
    render,
    { deep: true }
);
</script>

<template>
  <div ref="containerRef" class="chart-container relative">
    <svg ref="svgRef" preserveAspectRatio="xMinYMin meet" />
    <div
        v-if="tooltip"
        ref="tooltipRef"
        class="pointer-events-none absolute z-10 hidden rounded-md bg-default px-2 py-1 text-sm shadow ring ring-default"
    />
  </div>
</template>

<style scoped>
.chart-container {
  width: 100%;
}

svg {
  width: 100%;
  height: auto;
  display: block;
}
</style>
