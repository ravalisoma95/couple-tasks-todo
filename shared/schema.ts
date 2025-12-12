import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Family members (you and your husband)
export const familyMembers = pgTable("family_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  color: text("color").notNull(), // for visual identification
});

export const familyMembersRelations = relations(familyMembers, ({ many }) => ({
  tasks: many(tasks),
}));

// Priority type
export const priorityEnum = ["low", "medium", "high"] as const;
export type Priority = typeof priorityEnum[number];

// Recurrence patterns
export const recurrenceEnum = ["none", "daily", "weekly", "biweekly", "monthly"] as const;
export type RecurrencePattern = typeof recurrenceEnum[number];

// Tasks
export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  completed: boolean("completed").notNull().default(false),
  dueDate: date("due_date"),
  assigneeId: varchar("assignee_id").references(() => familyMembers.id),
  priority: text("priority").$type<Priority>().default("medium"),
  recurrence: text("recurrence").$type<RecurrencePattern>().default("none"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Task comments
export const taskComments = pgTable("task_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").notNull().references(() => tasks.id, { onDelete: "cascade" }),
  authorId: varchar("author_id").references(() => familyMembers.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const taskCommentsRelations = relations(taskComments, ({ one }) => ({
  task: one(tasks, {
    fields: [taskComments.taskId],
    references: [tasks.id],
  }),
  author: one(familyMembers, {
    fields: [taskComments.authorId],
    references: [familyMembers.id],
  }),
}));

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  assignee: one(familyMembers, {
    fields: [tasks.assigneeId],
    references: [familyMembers.id],
  }),
  comments: many(taskComments),
}));

// Users for authentication (keeping existing)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// Insert schemas
export const insertFamilyMemberSchema = createInsertSchema(familyMembers).omit({
  id: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const updateTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
}).partial();

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertTaskCommentSchema = createInsertSchema(taskComments).omit({
  id: true,
  createdAt: true,
});

// Types
export type FamilyMember = typeof familyMembers.$inferSelect;
export type InsertFamilyMember = z.infer<typeof insertFamilyMemberSchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type UpdateTask = z.infer<typeof updateTaskSchema>;

export type TaskComment = typeof taskComments.$inferSelect;
export type InsertTaskComment = z.infer<typeof insertTaskCommentSchema>;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Task comment with author
export type TaskCommentWithAuthor = TaskComment & {
  author: FamilyMember | null;
};

// Task with assignee relation
export type TaskWithAssignee = Task & {
  assignee: FamilyMember | null;
};

// Task with assignee and comments
export type TaskWithDetails = Task & {
  assignee: FamilyMember | null;
  comments: TaskCommentWithAuthor[];
};
