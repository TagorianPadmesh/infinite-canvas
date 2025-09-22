import { CanvasElement } from '../types/canvas';
import { 
  Command, 
  AddElementCommandData, 
  DeleteElementCommandData, 
  UpdateElementCommandData 
} from '../types/commands';

export class AddElementCommand implements Command {
  private data: AddElementCommandData;
  private addElement: (element: CanvasElement) => void;
  private deleteElement: (id: string) => void;

  constructor(
    data: AddElementCommandData,
    addElement: (element: CanvasElement) => void,
    deleteElement: (id: string) => void
  ) {
    this.data = data;
    this.addElement = addElement;
    this.deleteElement = deleteElement;
  }

  execute(): void {
    this.addElement(this.data.element);
  }

  undo(): void {
    this.deleteElement(this.data.element.id);
  }

  get description(): string {
    return `Add ${this.data.element.type}`;
  }
}

export class DeleteElementCommand implements Command {
  private data: DeleteElementCommandData;
  private addElement: (element: CanvasElement) => void;
  private deleteElement: (id: string) => void;

  constructor(
    data: DeleteElementCommandData,
    addElement: (element: CanvasElement) => void,
    deleteElement: (id: string) => void
  ) {
    this.data = data;
    this.addElement = addElement;
    this.deleteElement = deleteElement;
  }

  execute(): void {
    this.deleteElement(this.data.element.id);
  }

  undo(): void {
    this.addElement(this.data.element);
  }

  get description(): string {
    return `Delete ${this.data.element.type}`;
  }
}

export class UpdateElementCommand implements Command {
  private data: UpdateElementCommandData;
  private updateElement: (id: string, updates: Partial<CanvasElement>) => void;

  constructor(
    data: UpdateElementCommandData,
    updateElement: (id: string, updates: Partial<CanvasElement>) => void
  ) {
    this.data = data;
    this.updateElement = updateElement;
  }

  execute(): void {
    this.updateElement(this.data.elementId, this.data.newData);
  }

  undo(): void {
    this.updateElement(this.data.elementId, this.data.oldData);
  }

  get description(): string {
    return `Update element`;
  }
}

export class BatchCommand implements Command {
  private commands: Command[];
  
  constructor(commands: Command[], public description: string) {
    this.commands = commands;
  }

  execute(): void {
    this.commands.forEach(command => command.execute());
  }

  undo(): void {
    // Undo in reverse order
    for (let i = this.commands.length - 1; i >= 0; i--) {
      this.commands[i].undo();
    }
  }
}

export class MultiSelectCommand implements Command {
  private data: import('../types/commands').MultiSelectCommandData;
  
  constructor(
    data: import('../types/commands').MultiSelectCommandData,
    private setSelectedElements: (ids: string[]) => void,
    private getSelectedElements: () => string[],
    public description: string = 'Multi-select elements'
  ) {
    this.data = data;
  }

  execute(): void {
    this.setSelectedElements(this.data.elementIds);
  }

  undo(): void {
    const previousSelection = this.data.elementIds.filter((_, index) => this.data.wasSelected[index]);
    this.setSelectedElements(previousSelection);
  }
}

export class MultiMoveCommand implements Command {
  private data: import('../types/commands').MultiMoveCommandData;
  
  constructor(
    data: import('../types/commands').MultiMoveCommandData,
    private updateElementsPositions: (elementIds: string[], positions: { x: number; y: number }[]) => void,
    public description: string = 'Move multiple elements'
  ) {
    this.data = data;
  }

  execute(): void {
    this.updateElementsPositions(this.data.elementIds, this.data.newPositions);
  }

  undo(): void {
    this.updateElementsPositions(this.data.elementIds, this.data.oldPositions);
  }
}