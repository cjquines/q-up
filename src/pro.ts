import { logger } from "./logger";
import * as Node from "./node";
import * as State from "./state";

const nodes: Node.AnyInfo[] = [
  Node.make("META READ", {
    trigger: Node.Trigger.Win,
    fixed: 2,
    maxAVS: 3,
    onTrigger: (state) => {
      state.qMult += Math.floor(state.heroState / 3);
    },
  }),
  Node.make("GROWTH MINDSET", {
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
  Node.make("PAWN", {
    trigger: Node.Trigger.Flip,
    maxAVS: 3,
    onTrigger: (state, node) => {
      state.trigger(node, "N");
    },
  }),
  Node.make("EZ WIN", {
    trigger: Node.Trigger.Win,
    maxAVS: 5,
    onTrigger: (state) => {
      state.q += 300;
    },
  }),
  Node.make("KNIGHT", {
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
  Node.make("ATARI", {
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

const state = new State.State();
for (const node of nodes) {
  if (node.name === "PAWN") {
    state.addNode(node, 6);
  } else if (node.name === "EZ WIN") {
    state.addNode(node, 16);
  } else if (node.name === "ATARI") {
    state.addNode(node, 0);
  } else {
    state.addNode(node);
  }
}
state.heroState = 3;
state.reset();
state.flip("win");
logger.log(state.repr());
