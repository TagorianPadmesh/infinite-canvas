import { CanvasElement } from './canvas';

export interface Command {
  execute(): void;
  undo(): void;
  description: string;
}

export interface AddElementCommandData {
  element: CanvasElement;
}

export interface DeleteElementCommandData {
  element: CanvasElement;
  index: number;
}

export interface UpdateElementCommandData {
  elementId: string;
  oldData: Partial<CanvasElement>;
  newData: Partial<CanvasElement>;
}

export interface MoveElementCommandData {
  elementId: string;
  oldPosition: { x: number; y: number };
  newPosition: { x: number; y: number };
}

export interface MultiSelectCommandData {
  elementIds: string[];
  wasSelected: boolean[];
}

export interface MultiMoveCommandData {
  elementIds: string[];
  oldPositions: { x: number; y: number }[];
  newPositions: { x: number; y: number }[];
}

export interface HistoryState {
  commands: Command[];
  currentIndex: number;
}