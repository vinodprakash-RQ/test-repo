"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
  created_at: string;
};

type Filter = "all" | "active" | "completed";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTodos = useCallback(async (): Promise<Todo[]> => {
    const response = await fetch(`${API_URL}/api/todos`, { cache: "no-store" });
    if (!response.ok) throw new Error("Unable to load your tasks.");
    return response.json();
  }, []);

  useEffect(() => {
    let active = true;
    void fetchTodos()
      .then((loadedTodos) => {
        if (active) {
          setTodos(loadedTodos);
          setError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : "Unable to load your tasks.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchTodos]);

  const visibleTodos = useMemo(
    () =>
      todos.filter((todo) => {
        if (filter === "active") return !todo.completed;
        if (filter === "completed") return todo.completed;
        return true;
      }),
    [filter, todos],
  );

  const remainingCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.length - remainingCount;

  async function retryLoad() {
    try {
      setIsLoading(true);
      setError(null);
      setTodos(await fetchTodos());
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load your tasks.");
    } finally {
      setIsLoading(false);
    }
  }

  async function addTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = newTodo.trim();
    if (!title || isSaving) return;

    try {
      setIsSaving(true);
      setError(null);
      const response = await fetch(`${API_URL}/api/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!response.ok) throw new Error("Unable to add that task.");
      const createdTodo: Todo = await response.json();
      setTodos((currentTodos) => [...currentTodos, createdTodo]);
      setNewTodo("");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to add that task.");
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleTodo(todo: Todo) {
    try {
      setError(null);
      const response = await fetch(`${API_URL}/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed }),
      });
      if (!response.ok) throw new Error("Unable to update that task.");
      const updatedTodo: Todo = await response.json();
      setTodos((currentTodos) => currentTodos.map((item) => item.id === todo.id ? updatedTodo : item));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to update that task.");
    }
  }

  async function removeTodo(todo: Todo) {
    try {
      setError(null);
      const response = await fetch(`${API_URL}/api/todos/${todo.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Unable to delete that task.");
      setTodos((currentTodos) => currentTodos.filter((item) => item.id !== todo.id));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to delete that task.");
    }
  }

  return (
    <main className="app-shell">
      <div className="app-container">
        <header className="app-header">
          <div>
            <p className="eyebrow">Monday, 24 June</p>
            <h1>Make space for what matters.</h1>
            <p className="subtitle">A small list for a clear mind.</p>
          </div>
          <div className="progress-mark" aria-label={`${completedCount} of ${todos.length} tasks complete`}>
            <span>{completedCount}</span>
            <small>done</small>
          </div>
        </header>

        <section className="todo-panel" aria-labelledby="todo-heading">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Your focus</p>
              <h2 id="todo-heading">Today&apos;s tasks</h2>
            </div>
            <span className="task-count">{remainingCount} remaining</span>
          </div>

          <form className="add-form" onSubmit={addTodo}>
            <label className="sr-only" htmlFor="new-todo">Add a task</label>
            <input
              id="new-todo"
              value={newTodo}
              onChange={(event) => setNewTodo(event.target.value)}
              placeholder="What needs your attention?"
              disabled={isSaving}
            />
            <button disabled={isSaving} type="submit">{isSaving ? "Saving…" : "Add task"}</button>
          </form>

          {error && (
            <div className="error-message" role="alert">
              {error} <button onClick={() => void retryLoad()} type="button">Try again</button>
            </div>
          )}

          <div className="filter-row" aria-label="Filter tasks" role="group">
            {(["all", "active", "completed"] as Filter[]).map((option) => (
              <button
                className={filter === option ? "filter-button active" : "filter-button"}
                key={option}
                onClick={() => setFilter(option)}
                type="button"
                aria-pressed={filter === option}
              >
                {option[0].toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>

          <ul className="todo-list" aria-live="polite">
            {isLoading ? (
              <li className="empty-state">Loading your tasks…</li>
            ) : visibleTodos.length > 0 ? (
              visibleTodos.map((todo) => (
                <li className={todo.completed ? "todo-item completed" : "todo-item"} key={todo.id}>
                  <button
                    className="check-button"
                    onClick={() => void toggleTodo(todo)}
                    type="button"
                    aria-label={todo.completed ? `Mark ${todo.title} as active` : `Complete ${todo.title}`}
                    aria-pressed={todo.completed}
                  >
                    {todo.completed ? "✓" : ""}
                  </button>
                  <span>{todo.title}</span>
                  <button className="delete-button" onClick={() => void removeTodo(todo)} type="button" aria-label={`Delete ${todo.title}`}>
                    ×
                  </button>
                </li>
              ))
            ) : (
              <li className="empty-state">Nothing here yet. Enjoy the breathing room.</li>
            )}
          </ul>

          <p className="panel-footer">{todos.length === 0 ? "Start with one small thing." : "Small steps add up."}</p>
        </section>
      </div>
    </main>
  );
}
