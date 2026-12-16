<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'
import * as d3 from 'd3'

const props = defineProps<{
  id?: number
  graph?: GraphDTO | undefined
  route?: string
  heading?: string
  otherTargets?: boolean
}>()

const svgRef = ref<SVGSVGElement | null>(null)
let simulation: d3.Simulation<any, any> | null = null

/** How many connection levels around the focused (red) node are drawn. */
const maxDepth = ref(2)
const depthOptions = [1, 2, 3]

const width = 600
const height = 500
const cx = width / 2
const cy = height / 2
/** Ring radius per level: the first two levels get the most space. */
const ringRadius = [0, 110, 200, 290]

interface GraphNode {
  id: number
  name: string
  isTarget: boolean
  depth: number
  x?: number
  y?: number
  fx?: number | null
  fy?: number | null
}

function drawGraph() {
  if (!svgRef.value || !props.graph || !props.id || !props.graph.nodes[props.id]) return

  d3.select(svgRef.value).selectAll('*').remove()
  if (simulation) simulation.stop()

  const rawNodes = props.graph.nodes
  const rawEdges = props.graph.edges

  const allNodes: GraphNode[] = Object.entries(rawNodes).map(([nodeId, name]) => ({
    id: Number(nodeId),
    name: name as string,
    isTarget: false,
    depth: Infinity
  }))

  const nodeIds = new Set(Object.keys(rawNodes).map(Number))

  const allLinks: { source: number; target: number }[] = []

  if (props.otherTargets) {
    const targetNodeMap = new Map<number, number>()
    let nextTargetNodeId = Math.max(...nodeIds, 0) + 1

    Object.entries(rawEdges).forEach(([sourceId, targetIds]) => {
      const s = Number(sourceId)
      if (!nodeIds.has(s)) return

          ;(targetIds as number[]).forEach((t) => {
        if (!targetNodeMap.has(t)) {
          targetNodeMap.set(t, nextTargetNodeId++)
          allNodes.push({
            id: targetNodeMap.get(t)!,
            name: '',
            isTarget: true,
            depth: Infinity
          })
        }

        allLinks.push({
          source: s,
          target: targetNodeMap.get(t)!
        })
      })
    })
  } else {
    Object.entries(rawEdges).forEach(([sourceId, targetIds]) => {
      const s = Number(sourceId)
      if (!nodeIds.has(s)) return

          ;(targetIds as number[]).forEach((t) => {
        if (nodeIds.has(t)) {
          allLinks.push({ source: s, target: t })
        }
      })
    })
  }

  // Connection level of every node, seen from the focused node (breadth-first search over undirected links)
  const neighbours = new Map<number, number[]>()
  allLinks.forEach(({ source, target }) => {
    if (!neighbours.has(source)) neighbours.set(source, [])
    if (!neighbours.has(target)) neighbours.set(target, [])
    neighbours.get(source)!.push(target)
    neighbours.get(target)!.push(source)
  })
  const depthById = new Map<number, number>([[props.id, 0]])
  const queue = [props.id]
  while (queue.length) {
    const current = queue.shift()!
    const depth = depthById.get(current)!
    if (depth >= maxDepth.value) continue
    for (const next of neighbours.get(current) ?? []) {
      if (!depthById.has(next)) {
        depthById.set(next, depth + 1)
        queue.push(next)
      }
    }
  }

  // Only the neighbourhood of the focused node is drawn, laid out in rings around it
  const nodes = allNodes.filter((n) => depthById.has(n.id))
  nodes.forEach((n) => {
    n.depth = depthById.get(n.id)!
    const angle = Math.random() * 2 * Math.PI
    n.x = cx + Math.cos(angle) * ringRadius[n.depth]!
    n.y = cy + Math.sin(angle) * ringRadius[n.depth]!
  })
  const links = allLinks.filter((l) => depthById.has(l.source) && depthById.has(l.target))

  const focusNode = nodes.find((n) => n.id === props.id)!
  focusNode.fx = cx
  focusNode.fy = cy

  let activeFocusId = props.id

  const svg = d3.select(svgRef.value)
      .attr('viewBox', `0 0 ${width} ${height}`)

  const g = svg.append('g')

  const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 8])
      .on('zoom', (event) => {
        g.attr('transform', event.transform)
      })

  svg.call(zoom as any)

  // Start zoomed so that the outermost ring fits into the view
  const outerRadius = ringRadius[maxDepth.value]! + 30
  const initialScale = Math.min(1, (height / 2) / outerRadius)
  svg.call(zoom.transform as any, d3.zoomIdentity.translate(cx, cy).scale(initialScale).translate(-cx, -cy))

  simulation = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(links).id((d: any) => d.id)
          .distance((l: any) => 60 + 30 * Math.max(l.source.depth, l.target.depth))
          .strength(0.3))
      .force('charge', d3.forceManyBody().strength(-120))
      .force('radial', d3.forceRadial((d: any) => ringRadius[d.depth]!, cx, cy).strength(0.8))
      .force('collide', d3.forceCollide((d: any) => d.depth === 0 ? 26 : 16))

  const linkSelection = g.append('g')
      .attr('stroke', '#999')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke-width', 2)

  const nodeSelection = g.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .style('cursor', 'pointer')
      .call(
          d3.drag<SVGGElement, any>()
              .on('start', (event, d) => {
                if (!event.active) simulation?.alphaTarget(0.1).restart()
                d.fx = d.x
                d.fy = d.y
              })
              .on('drag', (event, d) => {
                d.fx = event.x
                d.fy = event.y
              })
              .on('end', (event, d) => {
                if (!event.active) simulation?.alphaTarget(0)
                // The focused node stays where it was dropped, all others are released again
                if (d.depth !== 0) {
                  d.fx = null
                  d.fy = null
                }
              }) as any
      )

  nodeSelection.append('circle')
      .attr('r', (d: GraphNode) => d.isTarget ? 8 : (d.depth === 0 ? 16 : 12))
      .attr('fill', (d: GraphNode) => {
        if (d.isTarget) return '#999'
        return d.depth === 0 ? '#e63946' : '#42b883'
      })
      .attr('stroke', (d: GraphNode) => d.depth === 0 ? 'white' : null)
      .attr('stroke-width', (d: GraphNode) => d.depth === 0 ? 3 : null)

  const labelSelection = nodeSelection.append('text')
      .text((d: GraphNode) => d.name)
      .attr('x', (d: GraphNode) => d.depth === 0 ? 20 : 15)
      .attr('y', 4)
      .attr('font-size', '12px')
      .attr('font-weight', (d: GraphNode) => d.depth === 0 ? 600 : null)
      .attr('fill', 'currentColor')

  // The focused node is drawn last, so no other node or link covers it
  nodeSelection.filter((d: GraphNode) => d.depth === 0).raise()

  function updateOpacity() {
    const activeNeighbors = new Set<number>([activeFocusId])

    links.forEach((l) => {
      const s = typeof l.source === 'object' ? (l.source as any).id : l.source
      const t = typeof l.target === 'object' ? (l.target as any).id : l.target

      if (s === activeFocusId) activeNeighbors.add(t)
      if (t === activeFocusId) activeNeighbors.add(s)
    })

    nodeSelection.attr('opacity', (d: GraphNode) => activeNeighbors.has(d.id) ? 1 : 0.25)

    // Names of the first level are always shown, further levels only around the hovered node
    labelSelection.attr('display', (d: GraphNode) =>
        d.depth <= 1 || activeNeighbors.has(d.id) ? null : 'none')

    linkSelection.attr('stroke-opacity', (d: any) => {
      const s = typeof d.source === 'object' ? d.source.id : d.source
      const t = typeof d.target === 'object' ? d.target.id : d.target
      return s === activeFocusId || t === activeFocusId ? 0.8 : 0.15
    })
  }

  nodeSelection.on('mouseenter', (_, d: GraphNode) => {
    if (d.isTarget) return
    activeFocusId = d.id
    updateOpacity()
  })

  nodeSelection.on('click', (event: MouseEvent, d: GraphNode) => {
    if (d.isTarget || event.defaultPrevented) return
    navigateTo(`/${props.route}/${d.id}`)
  })

  updateOpacity()

  simulation.on('tick', () => {
    linkSelection
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y)

    nodeSelection.attr('transform', (d: GraphNode) => `translate(${d.x},${d.y})`)
  })
}

watch([() => props.graph, () => props.id, () => props.otherTargets, maxDepth, svgRef], () => {
  drawGraph()
}, { flush: 'post' })

onUnmounted(() => {
  if (simulation) simulation.stop()
})
</script>

<template>
  <div v-if="props.id && props.graph?.nodes && props.graph.nodes[props.id] !== undefined">
    <Divider />
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-xl font-bold text-primary outfit-headline">{{props.heading}}</h2>
      <div class="flex items-center gap-2 text-sm roboto-plain">
        <span>Verbindungstiefe</span>
        <UFieldGroup size="xs">
          <UButton
              v-for="depth in depthOptions"
              :key="depth"
              :label="String(depth)"
              :variant="maxDepth === depth ? 'solid' : 'outline'"
              color="primary"
              :aria-pressed="maxDepth === depth"
              @click="maxDepth = depth"
          />
        </UFieldGroup>
      </div>
    </div>
    <svg ref="svgRef" class="w-full h-auto max-h-[500px] cursor-grab active:cursor-grabbing"></svg>
  </div>
</template>
