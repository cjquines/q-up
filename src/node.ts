import * as Coord from "./coord";
import type * as State from "./state";

export const Trigger = {
  Win: "win",
  Lose: "lose",
  Flip: "flip",
  Trigger: "trigger",
} as const;
export type Trigger = (typeof Trigger)[keyof typeof Trigger];

export type Info<T> = {
  name: string;
  initState: T;
  maxAVS: number;
  trigger: Trigger;

  applyPassive: (state: State.State, node: Node<T>) => T | void;
  onTrigger: (state: State.State, node: Node<T>) => T | void;

  fixed: number;
  glass: boolean;
};
// eslint-disable-next-line
export type AnyInfo = Info<any>;

export function make<T>(
  name: string,
  props: Partial<Omit<Info<T>, "name">> & Required<Pick<Info<T>, "initState">>,
): Info<T>;
export function make(
  name: string,
  props: Partial<Omit<Info<void>, "name" | "initState">>,
): Info<void>;
export function make<T>(
  name: string,
  props: Partial<Omit<Info<T>, "name">>,
): Info<T> {
  return {
    name,
    maxAVS: 0,
    trigger: "trigger",
    applyPassive: () => {},
    onTrigger: () => {},
    fixed: -1,
    glass: false,
    ...props,
  } as Info<T>;
}

export type Node<T> = Info<T> &
  Coord.Coord & {
    state: T;
    avs: number;
  };
// eslint-disable-next-line
export type AnyNode = Node<any>;
