// Union types: only valid values are allowed
type Status = "todo" | "in-progress" | "done";
type Priority = "low" | "medium" | "high";

// Interface: the shape of a task
interface Task {
  readonly id: number;      // readonly: can't be reassigned
  title: string;
  status: Status;
  priority: Priority;
  dueDate?: Date;           // optional property
}

// Utility types derive new types from existing ones
type NewTask = Omit<Task, "id" | "status">;
type TaskUpdate = Partial<Omit<Task, "id">>;

// Discriminated union for results (forces callers to handle errors)
type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

// Generic in-memory repository
class Repository<T extends { id: number }> {
  protected items: T[] = [];

  add(item: T): void {
    this.items.push(item);
  }
  findById(id: number): T | undefined {
    return this.items.find((i) => i.id === id);
  }
  all(): readonly T[] {
    return this.items;
  }
}

class TaskManager extends Repository<Task> {
  private nextId = 1;

  create(input: NewTask): Task {
    const task: Task = { id: this.nextId++, status: "todo", ...input };
    this.add(task);
    return task;
  }

  update(id: number, changes: TaskUpdate): Result<Task> {
    const task = this.findById(id);
    if (!task) return { ok: false, error: `Task ${id} not found` };
    Object.assign(task, changes);
    return { ok: true, value: task };
  }

  filterByStatus(status: Status): Task[] {
    return this.items.filter((t) => t.status === status);
  }
}

// Usage
const manager = new TaskManager();
manager.create({ title: "Learn generics", priority: "high" });
manager.create({ title: "Write tests", priority: "medium" });

manager.create({ title: "x", priority: "urgent" });  // ❌ not a valid Priority
manager.update(1, { id: 99 });                       // ❌ id not allowed in TaskUpdate
const t = manager.findById(1);
console.log(t.title);                                // ❌ t possibly undefined
manager.all().push({} as Task);                      // ❌ readonly array has no push
if (res.ok) console.log(res.error);                  // ❌ error doesn't exist on ok branch

const res = manager.update(1, { status: "in-progress" });
if (res.ok) {
  console.log(res.value.title);   // narrowed: value exists here
} else {
  console.error(res.error);       // narrowed: error exists here
}

console.log(manager.filterByStatus("todo"));