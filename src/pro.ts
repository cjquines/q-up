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
  DEDICATION: "DEDICATION",
  ROTATION: "ROTATION",
  MOMENTUM: "MOMENTUM",
  BISHOP: "BISHOP",
  POP_OFF: "POP OFF",
  FISH_IN_A_BARREL: "FISH IN A BARREL",
  SNOWBALL: "SNOWBALL",
  TEAM_CAPTAIN: "TEAM CAPTAIN",
  COACHING: "COACHING",
  CLUTCH: "CLUTCH",
  SELF_REFLECTION: "SELF-REFLECTION",
  YOMI: "YOMI",
  COOLDOWN_REDUCTION: "COOLDOWN REDUCTION",
  TRIGGER_HAPPY: "TRIGGER HAPPY",
  SURROUNDED_BY_IDIOTS: "SURROUNDED BY IDIOTS",
  SOCIAL_ENGINEERING: "SOCIAL ENGINEERING",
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
    maxAVS: 7,
    onTrigger: (state, node) => {
      if (state.lastFlip === "win") {
        state.q += node.state;
      } else {
        return node.state + 12;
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
    maxAVS: 4,
    fixed: 18,
    onTrigger: (state, node) => {
      state.trigger(node, "NNE");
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
  Node.make(ProNode.DEDICATION, {
    trigger: Node.Trigger.Loss,
    maxAVS: 3,
    onTrigger: (state) => {
      state.xp += 300;
    },
  }),
  Node.make(ProNode.ROTATION, {
    initState: 0,
    maxAVS: 6,
    onTrigger: (state, node) => {
      switch (node.state) {
        case 0: {
          state.trigger(node, "N");
          return 1;
        }
        case 1: {
          state.trigger(node, "NE");
          return 2;
        }
        case 2: {
          state.trigger(node, "SE");
          return 3;
        }
        case 3: {
          state.trigger(node, "SW");
          return 4;
        }
        case 4: {
          state.trigger(node, "S");
          return 5;
        }
        case 5: {
          state.trigger(node, "NW");
          return 0;
        }
      }
    },
  }),
  Node.make(ProNode.MOMENTUM, {
    maxAVS: 2,
    onTrigger: (state) => {
      // TODO: add match state?
      state.heroState += 0;
    },
  }),
  Node.make(ProNode.BISHOP, {
    trigger: Node.Trigger.Flip,
    fixed: 12,
    maxAVS: 6,
    onTrigger: (state, node) => {
      state.trigger(node, "NE");
      state.trigger(node, "2NE");
      state.trigger(node, "SE");
      state.trigger(node, "2SE");
      state.trigger(node, "SW");
      state.trigger(node, "2SW");
      state.trigger(node, "NW");
      state.trigger(node, "2NW");
    },
  }),
  Node.make(ProNode.POP_OFF, {
    trigger: Node.Trigger.Win,
    maxAVS: 2,
    onTrigger: (state, node) => {
      for (const neighbor of state.neighbors(node)) {
        state.trigger(neighbor);
      }
    },
  }),
  Node.make(ProNode.FISH_IN_A_BARREL, {
    maxAVS: 3,
    onTrigger: (state) => {
      // TODO: add match state?
      state.qMult += 0;
    },
  }),
  Node.make(ProNode.SNOWBALL, {
    trigger: Node.Trigger.Win,
    maxAVS: 2,
    onTrigger: (state) => {
      state.qMult = Math.floor(1.5 * state.qMult);
    },
  }),
  Node.make(ProNode.TEAM_CAPTAIN, {
    trigger: Node.Trigger.Flip,
    fixed: 19,
    maxAVS: 3,
    onTrigger: (state) => {
      // TODO: add match state?
      state.q += 0;
    },
  }),
  Node.make(ProNode.COACHING, {
    trigger: Node.Trigger.Flip,
    fixed: 24,
    maxAVS: 3,
    onTrigger: (state) => {
      state.gold += 25 * state.heroState;
    },
  }),
  Node.make(ProNode.CLUTCH, {
    trigger: Node.Trigger.Flip,
    maxAVS: 5,
    onTrigger: (state) => {
      // TODO: add match state?
      state.q += 0;
    },
  }),
  Node.make(ProNode.SELF_REFLECTION, {
    trigger: Node.Trigger.Loss,
    maxAVS: 5,
    onTrigger: (state) => {
      state.qMult += 8;
    },
  }),
  Node.make(ProNode.YOMI, {
    maxAVS: 3,
    onTrigger: (state) => {
      // TODO: add match state?
      state.heroState += 0;
    },
  }),
  Node.make(ProNode.COOLDOWN_REDUCTION, {
    maxAVS: 1,
    fixed: 28,
    glass: true,
    onTrigger: (state, node) => {
      for (const neighbor of state.neighbors(node, 2)) {
        if (!neighbor.glass) {
          neighbor.avs = Math.min(neighbor.avs + 4, neighbor.maxAVS);
        }
      }
    },
  }),
  Node.make(ProNode.TRIGGER_HAPPY, {
    maxAVS: 5,
    onTrigger: () => {
      // TODO: add a hook somehow?
    },
  }),
  Node.make(ProNode.SURROUNDED_BY_IDIOTS, {
    trigger: Node.Trigger.Flip,
    maxAVS: 3,
    fixed: 33,
    onTrigger: (state) => {
      // TODO: add match state?
      state.qMult += 0;
    },
  }),
  Node.make(ProNode.SOCIAL_ENGINEERING, {
    trigger: Node.Trigger.Win,
    maxAVS: 3,
    onTrigger: (state) => {
      // TODO: add more hero state?
      state.xp += 0;
    },
  }),
];

const coords: Partial<Record<ProNode, number>> = {
  [ProNode.ATARI]: 0,
  [ProNode.EZ_WIN]: 1,
  [ProNode.DEDICATION]: 3,
  [ProNode.ROTATION]: 4,
  [ProNode.PAWN]: 6,
  [ProNode.MOMENTUM]: 11,
  [ProNode.POP_OFF]: 13,
  [ProNode.FISH_IN_A_BARREL]: 14,
  [ProNode.SNOWBALL]: 16,
  [ProNode.CLUTCH]: 25,
  [ProNode.SELF_REFLECTION]: 26,
  [ProNode.YOMI]: 27,
  [ProNode.TRIGGER_HAPPY]: 29,
  [ProNode.SOCIAL_ENGINEERING]: 47,
};

const state = new State.State();
for (const node of nodeInfos) {
  state.addNode(node, coords[node.name]);
}

state.heroState = 3;
state.reset();
state.at(ProNode.GROWTH_MINDSET)!.state = 4181;
state.flip("loss", -250000);
logger.log(state.repr());
