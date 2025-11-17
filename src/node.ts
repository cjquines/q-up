import * as Coord from "./coord";
import type * as State from "./state";

export const Trigger = {
  Win: "win",
  Lose: "lose",
  Flip: "flip",
  Trigger: "trigger",
} as const;
export type Trigger = (typeof Trigger)[keyof typeof Trigger];

export type Info<T, K extends string = string> = {
  name: K;
  initState: T;
  maxAVS: number;
  trigger: Trigger;

  applyPassive: (state: State.State, node: Node<T>) => T | void;
  onTrigger: (state: State.State, node: Node<T>) => T | void;

  fixed: number;
  glass: boolean;
};
// eslint-disable-next-line
export type AnyInfo<K extends string = string> = Info<any, K>;

export function make<T, const K extends string>(
  name: K,
  props: Partial<Omit<Info<T, K>, "name">> &
    Required<Pick<Info<T, K>, "initState">>,
): Info<T, K>;
export function make<const K extends string>(
  name: K,
  props: Partial<Omit<Info<void>, "name" | "initState">>,
): Info<void, K>;
export function make<T, const K extends string>(
  name: K,
  props: Partial<Omit<Info<T>, "name">>,
): Info<T, K> {
  return {
    name,
    maxAVS: 0,
    trigger: "trigger",
    applyPassive: () => {},
    onTrigger: () => {},
    fixed: -1,
    glass: false,
    ...props,
  } as Info<T, K>;
}

export type Node<T, K extends string = string> = Info<T, K> &
  Coord.Coord & {
    state: T;
    avs: number;
  };
// eslint-disable-next-line
export type AnyNode<K extends string = string> = Node<any, K>;
