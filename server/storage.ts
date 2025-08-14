import { users, scans, issues, type User, type InsertUser, type Scan, type InsertScan, type Issue, type InsertIssue } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createScan(scan: InsertScan): Promise<Scan>;
  getScan(id: string): Promise<Scan | undefined>;
  updateScan(id: string, updates: Partial<Scan>): Promise<Scan>;
  getRecentScans(limit?: number): Promise<Scan[]>;
  
  createIssue(issue: InsertIssue): Promise<Issue>;
  getIssuesByScanId(scanId: string): Promise<Issue[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createScan(insertScan: InsertScan): Promise<Scan> {
    const [scan] = await db
      .insert(scans)
      .values(insertScan)
      .returning();
    return scan;
  }

  async getScan(id: string): Promise<Scan | undefined> {
    const [scan] = await db.select().from(scans).where(eq(scans.id, id));
    return scan || undefined;
  }

  async updateScan(id: string, updates: Partial<Scan>): Promise<Scan> {
    const [scan] = await db
      .update(scans)
      .set(updates)
      .where(eq(scans.id, id))
      .returning();
    return scan;
  }

  async getRecentScans(limit: number = 10): Promise<Scan[]> {
    return await db
      .select()
      .from(scans)
      .orderBy(desc(scans.createdAt))
      .limit(limit);
  }

  async createIssue(insertIssue: InsertIssue): Promise<Issue> {
    const [issue] = await db
      .insert(issues)
      .values(insertIssue)
      .returning();
    return issue;
  }

  async getIssuesByScanId(scanId: string): Promise<Issue[]> {
    return await db
      .select()
      .from(issues)
      .where(eq(issues.scanId, scanId))
      .orderBy(desc(issues.severity));
  }
}

export const storage = new DatabaseStorage();
