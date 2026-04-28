export class LoanRecord {
  public readonly loanId: string;
  public memberId: string;
  public itemId: string;
  public borrowDate: Date;
  private returnDate: Date | null;

  constructor(loanId: string, memberId: string, itemId: string, borrowDate?: Date) {
    this.loanId = loanId;
    this.memberId = memberId;
    this.itemId = itemId;
    this.borrowDate = borrowDate ?? new Date();
    this.returnDate = null;
  }

  public isReturned(): boolean {
    return this.returnDate !== null;
  }

  public markReturned(date?: Date): void {
    if (this.isReturned()) {
      throw new Error("Item ini sudah ditandai sebagai dikembalikan.");
    }
    this.returnDate = date ?? new Date();
  }

  public getDaysOverdue(dueDays: number): number {
    const endDate = this.returnDate ? this.returnDate : new Date();
    const diffTime = endDate.getTime() - this.borrowDate.getTime();
    
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays - dueDays);
  }

  public getFine(dueDays: number, ratePerDay: number): number {
    return this.getDaysOverdue(dueDays) * ratePerDay;
  }
}