export class Member {
  private _memberId: string;
  private name: string;
  private email: string;
  private activeLoans: Set<string>;
  public static readonly MAX_LOANS = 3;

  constructor(memberId: string, name: string, email: string) {
    this._memberId = memberId;
    this.name = name;
    this.email = email;
    this.activeLoans = new Set<string>();
  }

  public get memberId(): string {
    return this._memberId;
  }

  public getName(): string {
    return this.name;
  }

  public getEmail(): string {
    return this.email;
  }

  public canBorrow(): boolean {
    return this.activeLoans.size < Member.MAX_LOANS;
  }

  public addLoan(itemId: string): void {
    if (!this.canBorrow()) {
      throw new Error(`Batas pinjam aktif (${Member.MAX_LOANS} item) sudah tercapai.`);
    }
    if (this.activeLoans.has(itemId)) {
      throw new Error(`Item ${itemId} sudah ada dalam pinjaman aktif.`);
    }
    this.activeLoans.add(itemId);
  }

  public removeLoan(itemId: string): void {
    if (!this.activeLoans.has(itemId)) {
      throw new Error(`Item ${itemId} tidak ditemukan dalam pinjaman aktif.`);
    }
    this.activeLoans.delete(itemId);
  }

  public hasActiveLoan(itemId: string): boolean {
    return this.activeLoans.has(itemId);
  }

  public getActiveLoanCount(): number {
    return this.activeLoans.size;
  }
}