import { 
  tasks, 
  familyMembers,
  taskComments,
  type Task, 
  type InsertTask, 
  type UpdateTask,
  type FamilyMember,
  type InsertFamilyMember,
  type TaskWithAssignee,
  type TaskComment,
  type InsertTaskComment,
  type TaskCommentWithAuthor,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Family Members
  getFamilyMembers(): Promise<FamilyMember[]>;
  getFamilyMember(id: string): Promise<FamilyMember | undefined>;
  createFamilyMember(member: InsertFamilyMember): Promise<FamilyMember>;

  // Tasks
  getTasks(): Promise<TaskWithAssignee[]>;
  getTask(id: string): Promise<TaskWithAssignee | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: UpdateTask): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;

  // Comments
  getTaskComments(taskId: string): Promise<TaskCommentWithAuthor[]>;
  createTaskComment(comment: InsertTaskComment): Promise<TaskComment>;
  deleteTaskComment(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Family Members
  async getFamilyMembers(): Promise<FamilyMember[]> {
    return await db.select().from(familyMembers);
  }

  async getFamilyMember(id: string): Promise<FamilyMember | undefined> {
    const [member] = await db.select().from(familyMembers).where(eq(familyMembers.id, id));
    return member;
  }

  async createFamilyMember(member: InsertFamilyMember): Promise<FamilyMember> {
    const [newMember] = await db.insert(familyMembers).values(member).returning();
    return newMember;
  }

  // Tasks
  async getTasks(): Promise<TaskWithAssignee[]> {
    const result = await db.query.tasks.findMany({
      with: {
        assignee: true,
      },
      orderBy: (tasks, { desc }) => [desc(tasks.createdAt)],
    });
    return result;
  }

  async getTask(id: string): Promise<TaskWithAssignee | undefined> {
    const result = await db.query.tasks.findFirst({
      where: eq(tasks.id, id),
      with: {
        assignee: true,
      },
    });
    return result;
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db.insert(tasks).values(task).returning();
    return newTask;
  }

  async updateTask(id: string, taskUpdate: UpdateTask): Promise<Task | undefined> {
    const [updatedTask] = await db
      .update(tasks)
      .set(taskUpdate)
      .where(eq(tasks.id, id))
      .returning();
    return updatedTask;
  }

  async deleteTask(id: string): Promise<boolean> {
    const result = await db.delete(tasks).where(eq(tasks.id, id)).returning();
    return result.length > 0;
  }

  // Comments
  async getTaskComments(taskId: string): Promise<TaskCommentWithAuthor[]> {
    const result = await db.query.taskComments.findMany({
      where: eq(taskComments.taskId, taskId),
      with: {
        author: true,
      },
      orderBy: (taskComments, { asc }) => [asc(taskComments.createdAt)],
    });
    return result;
  }

  async createTaskComment(comment: InsertTaskComment): Promise<TaskComment> {
    const [newComment] = await db.insert(taskComments).values(comment).returning();
    return newComment;
  }

  async deleteTaskComment(id: string): Promise<boolean> {
    const result = await db.delete(taskComments).where(eq(taskComments.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
