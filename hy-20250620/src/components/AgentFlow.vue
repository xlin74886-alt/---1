<template>
  <div class="agent-flow-canvas" ref="canvasRef" :class="{ linking: !!linking }">
    <!-- 连接线 (SVG) -->
    <svg class="flow-edges" :viewBox="svgViewBox" preserveAspectRatio="none">
      <g>
        <path
          v-for="(edge, idx) in computedEdges"
          :key="idx"
          class="flow-edge"
          :class="[edge.type, { dashed: edge.dash }]"
          :d="edge.path"
          :stroke="edge.color || edgeDefaults.color"
          :stroke-width="edge.width || edgeDefaults.width"
          :stroke-dasharray="edge.dash ? '6 6' : null"
          @dblclick.stop="editEdge(idx)"
        />
        <path v-if="tempPath" class="flow-edge temp" :d="tempPath" />
      </g>
    </svg>

    <!-- 节点 -->
    <div
      v-for="node in placedNodes"
      :key="node.id"
      class="flow-node"
      :class="['status-' + (node.status || 'default'), { active: node.id === activeId, dragging: draggingId === node.id }]"
      :style="{ left: node.x + 'px', top: node.y + 'px' }"
      @mousedown.prevent="onNodeDown($event, node)"
      @mouseup.stop="finishLink(node)"
      @dblclick.stop="onNodeDblclick(node)"
      @click.stop="select(node.id)"
    >
      <div class="node-title">{{ node.title }}</div>
      <div class="node-meta">
        <span class="node-tag">{{ node.tag || '任务' }}</span>
        <span class="node-percent" v-if="node.percent != null">{{ node.percent }}%</span>
      </div>
      <div class="node-port right" title="从此处连线" @mousedown.stop="startLink(node, 'right')"></div>
      <div class="node-port left" title="从此处连线" @mousedown.stop="startLink(node, 'left')"></div>
    </div>
  </div>
  
  <div class="agent-flow-toolbar">
    <slot name="toolbar"></slot>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  nodes: { type: Array, default: () => [] }, // { id, title, tag, percent, status, level, order }
  edges: { type: Array, default: () => [] }, // { from, to }
  columnWidth: { type: Number, default: 240 },
  rowHeight: { type: Number, default: 110 },
  nodeWidth: { type: Number, default: 190 },
  nodeHeight: { type: Number, default: 64 },
  hGap: { type: Number, default: 60 }, // 水平连线拐点留白
  vGap: { type: Number, default: 14 }, // 竖向间隔
  edgeDefaults: {
    type: Object,
    default: () => ({ type: 'orth', color: '#60a5fa', width: 4, dash: false })
  }
})

const emit = defineEmits(['select', 'nodesChange', 'nodeEdit', 'edgesChange'])
const activeId = ref(null)
const canvasRef = ref(null)
const canvasSize = ref({ width: 0, height: 0 })
const draggingId = ref(null)
const dragOffset = ref({ x: 0, y: 0 })
const potentialId = ref(null)
const downPos = ref({ x: 0, y: 0 })
const DRAG_THRESHOLD = 5
const linking = ref(null) // { fromId, start:{x,y}, cur:{x,y} }
const tempPath = ref('')

function ensurePosition(n, i) {
  if (typeof n.x !== 'number' || typeof n.y !== 'number') {
    // 用 level/order 作为默认位置
    n.x = (n.level || 0) * props.columnWidth
    n.y = (n.order || 0) * props.rowHeight
  }
}

const placedNodes = computed(() => {
  (props.nodes || []).forEach(ensurePosition)
  // 直接返回原对象以便拖拽时变更
  return props.nodes || []
})

const bounds = computed(() => {
  const maxX = Math.max(...placedNodes.value.map(n => n.x + props.nodeWidth), 0)
  const maxY = Math.max(...placedNodes.value.map(n => n.y + props.nodeHeight), 0)
  return { width: maxX + 40, height: maxY + 40 }
})

const svgViewBox = computed(() => `0 0 ${canvasSize.value.width} ${canvasSize.value.height}`)

function makePath(ax, ay, bx, by, type) {
  if (type === 'bezier') {
    const c1x = ax + props.hGap
    const c1y = ay
    const c2x = bx - props.hGap
    const c2y = by
    return `M ${ax},${ay} C ${c1x},${c1y} ${c2x},${c2y} ${bx},${by}`
  }
  // 默认正交
  const midX1 = ax + props.hGap
  const midX2 = bx - props.hGap
  return `M ${ax},${ay} L ${midX1},${ay} L ${midX2},${by} L ${bx},${by}`
}

const computedEdges = computed(() => {
  const idToNode = new Map(placedNodes.value.map(n => [n.id, n]))
  return (props.edges || []).map(e => {
    const a = idToNode.get(e.from)
    const b = idToNode.get(e.to)
    if (!a || !b) return { path: '' }
    // 从a右侧中点 -> b左侧中点
    const fromSide = e.fromSide || (a.x <= b.x ? 'right' : 'left')
    const toSide = e.toSide || (a.x <= b.x ? 'left' : 'right')
    const { x: ax, y: ay } = getAnchor(a, fromSide)
    const { x: bx, y: by } = getAnchor(b, toSide)
    const type = e.type || props.edgeDefaults.type
    const path = makePath(ax, ay, bx, by, type)
    return { path, type, color: e.color, width: e.width, dash: e.dash }
  })
})

function select(id) {
  activeId.value = id
  emit('select', id)
}

watch(() => props.nodes, () => {
  // 触发重绘即可，依赖 placedNodes/computedEdges
})

function getMousePos(e) {
  const rect = canvasRef.value?.getBoundingClientRect()
  return { x: e.clientX - rect.left, y: e.clientY - rect.top }
}

function getAnchor(node, side) {
  if (side === 'left') return { x: node.x, y: node.y + props.nodeHeight / 2 }
  // right 默认
  return { x: node.x + props.nodeWidth, y: node.y + props.nodeHeight / 2 }
}

function onNodeDown(e, node) {
  if (e.button !== 0) return
  select(node.id)
  const pos = getMousePos(e)
  potentialId.value = node.id
  downPos.value = { x: pos.x, y: pos.y }
  dragOffset.value = { x: pos.x - node.x, y: pos.y - node.y }
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)
}

function onMouseMove(e) {
  const pos = getMousePos(e)
  // 判断是否开始拖拽
  if (!draggingId.value && potentialId.value) {
    const dx = pos.x - downPos.value.x
    const dy = pos.y - downPos.value.y
    if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) {
      draggingId.value = potentialId.value
    }
  }
  if (!draggingId.value) {
    // 更新临时线
    if (linking.value) {
      updateTempPath(linking.value.start.x, linking.value.start.y, pos.x, pos.y)
    }
    return
  }
  const id = draggingId.value
  const node = (props.nodes || []).find(n => n.id === id)
  if (!node) return
  const nx = Math.max(8, pos.x - dragOffset.value.x)
  const ny = Math.max(8, pos.y - dragOffset.value.y)
  node.x = nx
  node.y = ny
  // 若在连线模式，更新临时线
  if (linking.value) {
    updateTempPath(linking.value.start.x, linking.value.start.y, pos.x, pos.y, linking.value.type)
  }
}

function onMouseUp(e) {
  if (draggingId.value) {
    draggingId.value = null
    emit('nodesChange', props.nodes)
  }
  potentialId.value = null
  // 结束连线（未在节点上释放时取消）
  if (linking.value) {
    const pos = getMousePos(e)
    const target = findNodeAt(pos)
    if (target && target.id !== linking.value.fromId) {
      const centerX = target.x + props.nodeWidth / 2
      const toSide = linking.value.start.x <= centerX ? 'left' : 'right'
      const exists = (props.edges || []).some(ed => ed.from === linking.value.fromId && ed.to === target.id)
      if (!exists) {
        props.edges.push({ from: linking.value.fromId, to: target.id, fromSide: linking.value.fromSide, toSide })
        emit('edgesChange', props.edges)
      }
    }
    linking.value = null
    tempPath.value = ''
  }
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
}

function onNodeDblclick(node) {
  // 双击不选中当前节点，清空active
  if (activeId.value === node.id) {
    activeId.value = null
  }
  // 防止双击触发拖拽：清理潜在拖拽状态
  draggingId.value = null
  potentialId.value = null
}

function startLink(node, side) {
  const { x: ax, y: ay } = getAnchor(node, side || 'right')
  linking.value = { fromId: node.id, start: { x: ax, y: ay }, cur: { x: ax, y: ay }, type: props.edgeDefaults.type, fromSide: side || 'right' }
  // 初始显示一条长度为0的线，随后在 mousemove 中更新
  tempPath.value = makePath(ax, ay, ax, ay, linking.value.type)
  // 连线时不进入拖拽
  draggingId.value = null
  potentialId.value = null
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)
}

function finishLink(target) {
  if (!linking.value) return
  if (target && target.id && target.id !== linking.value.fromId) {
    // 去重
    const exists = (props.edges || []).some(e => e.from === linking.value.fromId && e.to === target.id)
    if (!exists) {
      // 选择目标侧：距离起点更近的一侧
      const centerX = target.x + props.nodeWidth / 2
      const toSide = linking.value.start.x <= centerX ? 'left' : 'right'
      props.edges.push({ from: linking.value.fromId, to: target.id, fromSide: linking.value.fromSide, toSide })
      emit('edgesChange', props.edges)
    }
  }
  linking.value = null
  tempPath.value = ''
}

function updateTempPath(ax, ay, bx, by, type) {
  tempPath.value = makePath(ax, ay, bx, by, type || props.edgeDefaults.type)
}

function editEdge(idx) {
  const item = props.edges[idx]
  if (!item) return
  const type = window.prompt('连线类型 (orth/bezier)', item.type || props.edgeDefaults.type)
  if (type === 'orth' || type === 'bezier') item.type = type
  const color = window.prompt('颜色(HEX或CSS颜色)', item.color || props.edgeDefaults.color)
  if (color) item.color = color
  const width = Number(window.prompt('线宽(px)', String(item.width || props.edgeDefaults.width)))
  if (!Number.isNaN(width) && width > 0) item.width = width
  const dash = window.confirm('是否使用虚线? 确定=是 / 取消=否')
  item.dash = !!dash
  emit('edgesChange', props.edges)
}

onBeforeUnmount(() => {
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
})

function updateSize() {
  const el = canvasRef.value
  if (!el) return
  canvasSize.value = { width: el.clientWidth, height: el.clientHeight }
}
function findNodeAt(pos) {
  return placedNodes.value.find(n => pos.x >= n.x && pos.x <= n.x + props.nodeWidth && pos.y >= n.y && pos.y <= n.y + props.nodeHeight)
}
onMounted(() => {
  updateSize()
  window.addEventListener('resize', updateSize)
})
onBeforeUnmount(() => window.removeEventListener('resize', updateSize))
</script>

<style scoped>
.agent-flow-canvas {
  position: relative;
  min-height: 360px;
  height: 100%;
  background-image: radial-gradient(#e5e7eb 1px, transparent 1px);
  background-size: 16px 16px;
  border-radius: 12px;
  overflow: hidden;
}
.agent-flow-canvas.linking { cursor: crosshair; }
.flow-edges {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.flow-edge {
  fill: none;
  stroke: #60a5fa;
  stroke-width: 4;
  stroke-linejoin: round;
  stroke-linecap: round;
  filter: drop-shadow(0 1px 1px rgba(0,0,0,0.08));
}
.flow-edge.temp { stroke-dasharray: 6 6; opacity: 0.7; }
.flow-node {
  position: absolute;
  width: 190px;
  height: 64px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  padding: 10px 12px;
  cursor: grab;
  user-select: none;
}
.flow-node.dragging { cursor: grabbing; }
.node-port { position: absolute; top: 50%; transform: translateY(-50%); width: 12px; height: 12px; border-radius: 50%; background: #2563eb; border: 2px solid #fff; box-shadow: 0 0 0 2px rgba(37,99,235,0.2); cursor: crosshair; }
.node-port.right { right: -6px; }
.node-port.left { left: -6px; }
.flow-node.active { box-shadow: 0 4px 14px rgba(37,99,235,0.25); border-color: #60a5fa; }
.flow-node .node-title { font-weight: 700; font-size: 14px; color: #1f2937; margin-bottom: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.flow-node .node-meta { display: flex; align-items: center; justify-content: space-between; }
.node-tag { font-size: 12px; color: #64748b; }
.node-percent { font-size: 12px; font-weight: 700; color: #475569; }

/* 状态色 */
.status-default { border-color: #e2e8f0; }
.status-done { border-color: #86efac; }
.status-warning { border-color: #fde68a; }
.status-error { border-color: #fecaca; }
.status-running { border-color: #93c5fd; }

.agent-flow-toolbar { margin-top: 12px; }
</style>


