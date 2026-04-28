import { LibraryItem } from "./LibraryItem";
import { Borrowable } from "../interfaces/Borrowable";
import { ItemCategory } from "../types/index";

export class Magazine extends LibraryItem implements Borrowable {
  private publisher: string;
  private _issueNumber: number;
  private available: boolean;
  private borrowCount: number;

  constructor(itemId: string, title: string, year: number, publisher: string, issueNumber: number) {
    super(itemId, title, year);
    this.publisher = publisher;
    this._issueNumber = issueNumber;
    this.available = true;
    this.borrowCount = 0;
  }

  public get issueNumber(): number {
    return this._issueNumber;
  }

  public isAvailable(): boolean {
    return this.available;
  }

  public borrow(): boolean {
    if (!this.available) return false;
    this.available = false;
    this.borrowCount++;
    return true;
  }

  public returnItem(): void {
    this.available = true;
  }

  public getBorrowCount(): number {
    return this.borrowCount;
  }

  public getCategory(): ItemCategory {
    return "magazine";
  }

  public getDescription(): string {
    return `Magazine Issue ${this.issueNumber}, published by ${this.publisher}.`;
  }
}