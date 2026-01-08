"use client";

import React, { useState, useMemo, useEffect } from "react";
import { List } from "react-window";
import { generateMockTasks, STATUSES, PRIORITIES } from "../utils/mockData";
import { useDebounce } from "../hooks/useDebounce";

const Row = ({ index, style, data }) => {
  const task = data[index];
  return <div style={style}></div>;
};

export default function TaskDashboard() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    startDate: "",
    endDate: "",
  });
  const [sortConfig, setSortConfig] = useState({
    key: "dueDate",
    direction: "asc",
  });

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    // Generate tasks client-side to avoid hydration mismatch with random data
    setTasks(generateMockTasks(2000));
  }, []);

  const handleSort = (key) => {
    setSortConfig((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  };

  const filteredAndSortedTasks = useMemo(() => {
    let result = [...tasks];

    // 1. Search
    if (debouncedSearch) {
      const lowerSearch = debouncedSearch.toLowerCase();
      result = result.filter((t) =>
        t.title.toLowerCase().includes(lowerSearch)
      );
    }

    // 2. Filters
    if (filters.status) {
      result = result.filter((t) => t.status === filters.status);
    }
    if (filters.priority) {
      result = result.filter((t) => t.priority === filters.priority);
    }
    if (filters.startDate) {
      const start = new Date(filters.startDate);
      result = result.filter((t) => new Date(t.dueDate) >= start);
    }
    if (filters.endDate) {
      const end = new Date(filters.endDate);
      result = result.filter((t) => new Date(t.dueDate) <= end);
    }

    // 3. Sorting
    result.sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];

      // Date comparison
      if (sortConfig.key === "dueDate" || sortConfig.key === "createdAt") {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }
      // Priority comparison
      else if (sortConfig.key === "priority") {
        // Map priority to numeric value for sorting
        const pMap = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
        aValue = pMap[aValue];
        bValue = pMap[bValue];
      }

      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [tasks, debouncedSearch, filters, sortConfig]);

  if (tasks.length === 0) return <div>Generating Tasks...</div>;

  return (
    <div className="container">
      <div className="header">
        <h1>Task Manager Performance Demo</h1>
        <p>
          Managing {tasks.length} tasks with client-side filtering and
          virtualization.
        </p>
      </div>

      <div className="controls">
        <div className="filter-row">
          <input
            placeholder="Search tasks..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-row">
          <select
            className="select-input"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            className="select-input"
            value={filters.priority}
            onChange={(e) =>
              setFilters({ ...filters, priority: e.target.value })
            }
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <label>
            Due After:
            <input
              type="date"
              className="date-input"
              onChange={(e) =>
                setFilters({ ...filters, startDate: e.target.value })
              }
            />
          </label>
          <label>
            Due Before:
            <input
              type="date"
              className="date-input"
              onChange={(e) =>
                setFilters({ ...filters, endDate: e.target.value })
              }
            />
          </label>
        </div>
      </div>

      <table className="task-list-header">
        <tr>
          <th className="sort-btn" onClick={() => handleSort("id")}>
            ID
          </th>

          <th className="sort-btn" onClick={() => handleSort("title")}>
            Title
          </th>

          <th className="sort-btn" onClick={() => handleSort("status")}>
            Status{" "}
            {sortConfig.key === "status" &&
              (sortConfig.direction === "asc" ? "↑" : "↓")}
          </th>

          <th className="sort-btn" onClick={() => handleSort("priority")}>
            Priority{" "}
            {sortConfig.key === "priority" &&
              (sortConfig.direction === "asc" ? "↑" : "↓")}
          </th>

          <th className="sort-btn" onClick={() => handleSort("dueDate")}>
            Due Date{" "}
            {sortConfig.key === "dueDate" &&
              (sortConfig.direction === "asc" ? "↑" : "↓")}
          </th>

          <th className="sort-btn" onClick={() => handleSort("createdAt")}>
            Created{" "}
            {sortConfig.key === "createdAt" &&
              (sortConfig.direction === "asc" ? "↑" : "↓")}
          </th>
        </tr>

        <tbody className="innerTable">
          {filteredAndSortedTasks?.map((item, key) => (
            <tr key={key}>
              <td>{item.id}</td>
              <td
                style={{
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {item.title}
              </td>
              <td>
                <span
                  className={`badge badge-status-${item.status.toLowerCase()}`}
                >
                  {item.status}
                </span>
              </td>
              <td>
                <span
                  className={`badge badge-priority-${item.priority.toLowerCase()}`}
                >
                  {item.priority}
                </span>
              </td>
              <td>{new Date(item.dueDate).toLocaleDateString()}</td>
              <td>{new Date(item.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: "1rem", color: "#666" }}>
        Showing {filteredAndSortedTasks.length} results
      </div>
    </div>
  );
}
