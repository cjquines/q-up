import { logger } from "./logger";
import * as Node from "./node";
import * as State from "./state";

const ProNode = {
  META_READ: "META READ",
  GROWTH_MINDSET: "GROWTH MINDSET",
  PAWN: "PAWN",
  EZ_WIN: "EZ WIN",
  KNIGHT: "KNIGHT",
  ATARI: "ATARI",
} as const;
type ProNode = (typeof ProNode)[keyof typeof ProNode];
export { ProNode as Node };

const nodeInfos: Node.AnyInfo<ProNode>[] = [
  Node.make(ProNode.META_READ, {
    trigger: Node.Trigger.Win,
    fixed: 2,
    maxAVS: 3,
    onTrigger: (state) => {
      state.qMult += Math.floor(state.heroState / 3);
    },
  }),
  Node.make(ProNode.GROWTH_MINDSET, {
    trigger: Node.Trigger.Flip,
    fixed: 5,
    initState: 200,
    maxAVS: 2,
    onTrigger: (state, node) => {
      if (state.lastFlip === "win") {
        state.q += node.state;
      } else {
        return node.state + 3;
      }
    },
  }),
  Node.make(ProNode.PAWN, {
    trigger: Node.Trigger.Flip,
    maxAVS: 3,
    onTrigger: (state, node) => {
      state.trigger(node, "N");
    },
  }),
  Node.make(ProNode.EZ_WIN, {
    trigger: Node.Trigger.Win,
    maxAVS: 5,
    onTrigger: (state) => {
      state.q += 300;
    },
  }),
  Node.make(ProNode.KNIGHT, {
    trigger: Node.Trigger.Win,
    maxAVS: 3,
    fixed: 18,
    onTrigger: (state, node) => {
      state.trigger(node, "E");
      state.trigger(node, "SSE");
      state.trigger(node, "SSW");
      state.trigger(node, "NNW");
    },
  }),
  Node.make(ProNode.ATARI, {
    trigger: Node.Trigger.Win,
    maxAVS: 3,
    onTrigger: (state, node) => {
      for (const neighbor of state.neighbors(node)) {
        const degree = state.neighbors(neighbor).length;
        if (degree >= 3) {
          state.trigger(neighbor);
        }
      }
    },
  }),
];

const coords: Partial<Record<ProNode, number>> = {
  [ProNode.PAWN]: 6,
  [ProNode.EZ_WIN]: 16,
  [ProNode.ATARI]: 0,
};

const state = new State.State();
for (const node of nodeInfos) {
  state.addNode(node, coords[node.name]);
}
state.heroState = 3;
state.reset();
state.flip("win");
logger.log(state.repr());
