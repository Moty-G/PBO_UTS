import { ItemCategory } from "../types/index";

export abstract class LibraryItem {
  private _itemId: string;
  protected title: string;
  protected year: number;

  constructor(itemId: string, title: string, year: number) {
    // Memastikan abstract class tidak diinstansiasi langsung saat runtime
    if (new.target === LibraryItem) {
      throw new Error("Cannot instantiate abstract class LibraryItem");
    }
    this._itemId = itemId;
    this.title = title;
    this.year = year;
  }

  public get itemId(): string {
    return this._itemId;
  }

  public getTitle(): string {
    return this.title;
  }

  public getYear(): number {
    return this.year;
  }

  public abstract getCategory(): ItemCategory;
  public abstract getDescription(): string;

  public toString(): string {
    return `[${this.getCategory()}] ${this.itemId} - ${this.title} (${this.year})`;
  }
}