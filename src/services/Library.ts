import { LibraryItem } from "../models/LibraryItem";
import { Member } from "../models/Member";
import { LoanRecord } from "../models/LoanRecord";
import { CatalogSummary, ItemCategory, MemberStats } from "../types/index";
import { Borrowable } from "../interfaces/Borrowable";

export class Library {
  public name: string;
  private members: Map<string, Member>;
  private items: Map<string, LibraryItem>;
  private loanHistory: Array<LoanRecord>;
  private loanCounter: number;

  constructor(name: string) {
    this.name = name;
    this.members = new Map<string, Member>();
    this.items = new Map<string, LibraryItem>();
    this.loanHistory = [];
    this.loanCounter = 1;
  }

  public addItem(item: LibraryItem): void {
    if (this.items.has(item.itemId)) {
      throw new Error(`Item dengan ID '${item.itemId}' sudah ada di dalam sistem.`);
    }
    this.items.set(item.itemId, item);
  }

  public registerMember(member: Member): void {
    if (this.members.has(member.memberId)) {
      throw new Error(`Anggota dengan ID '${member.memberId}' sudah terdaftar.`);
    }
    this.members.set(member.memberId, member);
  }

  public findItem(itemId: string): LibraryItem {
    const item = this.items.get(itemId);
    if (!item) {
      throw new Error(`Item dengan ID '${itemId}' tidak ditemukan.`);
    }
    return item;
  }

  public findMember(memberId: string): Member {
    const member = this.members.get(memberId);
    if (!member) {
      throw new Error(`Anggota dengan ID '${memberId}' tidak ditemukan.`);
    }
    return member;
  }

  public searchItems(keyword: string): LibraryItem[] {
    const lowerKeyword = keyword.toLowerCase();
    return Array.from(this.items.values()).filter(item => 
      item.getTitle().toLowerCase().includes(lowerKeyword)
    );
  }

  public filterByCategory(category: ItemCategory): LibraryItem[] {
    return Array.from(this.items.values()).filter(item => item.getCategory() === category);
  }

  public sortByYear(descending: boolean = true): LibraryItem[] {
    // Membuat array baru agar tidak memodifikasi data original di Map
    return Array.from(this.items.values()).sort((a, b) => {
      return descending ? b.getYear() - a.getYear() : a.getYear() - b.getYear();
    });
  }

  public getCatalogSummary(): CatalogSummary {
    const byCategory = new Map<ItemCategory, number>([
      ["book", 0],
      ["magazine", 0],
      ["digital", 0]
    ]);

    this.items.forEach(item => {
      const cat = item.getCategory();
      byCategory.set(cat, (byCategory.get(cat) || 0) + 1);
    });

    return {
      total: this.items.size,
      byCategory
    };
  }

  private isBorrowable(item: LibraryItem): item is LibraryItem & Borrowable {
    return 'borrow' in item && typeof (item as any).borrow === 'function';
  }

  public borrowItem(memberId: string, itemId: string, borrowDate?: Date): LoanRecord {
    const member = this.findMember(memberId);
    const item = this.findItem(itemId);

    if (!member.canBorrow()) {
      throw new Error(`Tidak dapat meminjam, batas pinjam aktif (${Member.MAX_LOANS} item) sudah tercapai.`);
    }

    if (!this.isBorrowable(item)) {
      throw new Error("Item ini tidak dapat dipinjam. Buku digital dapat diakses langsung tanpa peminjaman.");
    }

    if (!item.isAvailable()) {
      throw new Error("Item tidak tersedia, stok habis.");
    }

    item.borrow();
    member.addLoan(itemId);

    const loanId = `LN-${this.loanCounter.toString().padStart(4, "0")}`;
    this.loanCounter++;

    const record = new LoanRecord(loanId, memberId, itemId, borrowDate);
    this.loanHistory.push(record);

    return record;
  }

  public returnItem(memberId: string, itemId: string): LoanRecord {
    const member = this.findMember(memberId);
    const item = this.findItem(itemId);

    if (!member.hasActiveLoan(itemId)) {
      throw new Error("Anggota ini tidak memiliki pinjaman aktif untuk item tersebut.");
    }

    if (this.isBorrowable(item)) {
      item.returnItem();
    }

    member.removeLoan(itemId);

    const activeRecord = this.loanHistory.find(
      r => r.memberId === memberId && r.itemId === itemId && !r.isReturned()
    );

    if (!activeRecord) {
      throw new Error("Data transaksi peminjaman tidak ditemukan.");
    }

    activeRecord.markReturned();
    return activeRecord;
  }

  public getActiveLoans(): LoanRecord[] {
    return this.loanHistory.filter(record => !record.isReturned());
  }

  public getOverdueLoans(dueDays: number): LoanRecord[] {
    return this.getActiveLoans().filter(record => record.getDaysOverdue(dueDays) > 0);
  }

  public getMemberStats(memberId: string): MemberStats {
    const member = this.findMember(memberId);
    let totalBorrowed = 0;
    let totalFine = 0;

    // Hardcode denda default 1000/hari dengan batas 7 hari khusus laporan statistik 
    const DEFAULT_DUE_DAYS = 7;
    const DEFAULT_RATE = 1000;

    this.loanHistory.forEach(record => {
      if (record.memberId === memberId) {
        totalBorrowed++;
        if (!record.isReturned()) {
          totalFine += record.getFine(DEFAULT_DUE_DAYS, DEFAULT_RATE);
        }
      }
    });

    return {
      memberId: member.memberId,
      name: member.getName(),
      totalBorrowed,
      activeLoans: member.getActiveLoanCount(),
      totalFine
    };
  }

  public getMostBorrowedItems(n: number): LibraryItem[] {
    return Array.from(this.items.values())
      .filter(this.isBorrowable)
      .sort((a, b) => (b as unknown as Borrowable).getBorrowCount() - (a as unknown as Borrowable).getBorrowCount())
      .slice(0, n);
  }

  public getTotalFines(dueDays: number, ratePerDay: number): number {
    return this.getOverdueLoans(dueDays).reduce((total, record) => {
      return total + record.getFine(dueDays, ratePerDay);
    }, 0);
  }
}