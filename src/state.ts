import * as Coord from "./coord";
import { logger } from "./logger";
import * as Node from "./node";

export class State {
  q = 0;
  qMult = 1;
  gold = 0;
  xp = 0;
  nodes: { [x: string]: { [y: string]: Node.AnyNode } } = {};
  nTriggers = 0;
  heroState = 0;
  lastFlip: "win" | "loss" | null = null;

  constructor() {}

  reset() {
    this.q = 0;
    this.qMult = 1;
    this.gold = 0;
    this.xp = 0;
    this.nTriggers = 0;

    for (const node of this.allNodes()) {
      node.avs = node.maxAVS;
    }
    for (const node of this.allNodes()) {
      node.applyPassive(this, node);
    }
  }

  addNode(info: Node.AnyInfo, absCoord?: number) {
    absCoord ??= info.fixed;
    if (absCoord === -1) {
      logger.warn(`No coord for node ${info.name}; not placing it`);
      return;
    }

    const { x, y } = Coord.fromAbs(absCoord);
    this.nodes[x] ??= {};
    this.nodes[x][y] = {
      ...info,
      x,
      y,
      state: info.initState,
      avs: info.maxAVS,
    };
  }

  allNodes() {
    const nodes: Node.AnyNode[] = [];
    for (const column of Object.values(this.nodes)) {
      for (const node of Object.values(column)) {
        nodes.push(node);
      }
    }
    Coord.sort(nodes);
    return nodes;
  }

  at({ x, y }: Coord.Coord): Node.AnyNode | undefined;
  at(name: string): Node.AnyNode | undefined;
  at(props: Coord.Coord | string): Node.AnyNode | undefined {
    if (typeof props === "string") {
      return this.allNodes().find((node) => node.name === props);
    }
    return this.nodes[props.x]?.[props.y];
  }

  neighbors(coord: Coord.Coord, dist = 1): Node.AnyNode[] {
    const nodes: Node.AnyNode[] = [];
    for (const delta of Coord.fromDist[dist]) {
      const node = this.at(Coord.add(coord, delta));
      if (node) {
        nodes.push(node);
      }
    }
    Coord.sort(nodes);
    return nodes;
  }

  trigger(coord: Coord.Coord, delta?: Coord.Direction) {
    const node = this.at(
      delta ? Coord.add(coord, Coord.fromDir(delta)) : coord,
    );
    if (!node || node.avs === 0) {
      return;
    }
    logger.log(this.repr(node));
    node.avs -= 1;
    this.nTriggers += 1;
    this.stackDepth += 1;
    node.onTrigger(this, node);
    this.stackDepth -= 1;
    logger.debug(this.repr("q"));
  }

  flip(result: Exclude<Node.Trigger, "flip" | "trigger">, baseQ?: number) {
    this.reset();
    this.q = baseQ ?? 100;
    this.lastFlip = result;
    logger.log(`flip: ${result} (q=${this.q})`);
    for (const node of this.allNodes()) {
      if (node.trigger === result || node.trigger === "flip") {
        this.trigger(node);
      }
    }
  }

  stackDepth = 0;
  repr(coord: Coord.Coord): string | undefined;
  repr(q: "q"): string | undefined;
  repr(): string;
  repr(thing?: Coord.Coord | "q"): string | undefined {
    let indent = "▏ ".repeat(Math.min(this.stackDepth, 5));
    if (this.stackDepth > 5) {
      indent = `${indent.slice(0, -2)}… `;
    }
    if (typeof thing === "object") {
      const node = this.at(thing);
      if (node) {
        return `${indent}[${Coord.toAbs(node).toString().padEnd(2, " ")}] ${node.name} (${node.avs}/${node.maxAVS})`;
      }
    } else if (thing === "q") {
      return `${indent}Q: ${this.q} * ${this.qMult} = ${this.q * this.qMult}`;
    } else {
      return `${indent}gold: ${this.gold}
${indent}xp: ${this.xp}
${indent}Q: ${this.q} * ${this.qMult} = ${this.q * this.qMult}`;
    }
  }
}
