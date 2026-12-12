
import { useEffect, useState } from 'react'
import './App.css'

interface Todo {
  name: string
  title: string
  description: string | null
  status: string
  priority: string
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([])

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Medium')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // READ: Fetch tasks from Frappe
  async function fetchTodos() {
    try {
      setError('')

      const response = await fetch(
        '/api/method/todo_app.todo_app.api.get_todos'
      )

      const result = await response.json()

      if (!response.ok || result.exception) {
        throw new Error(result.exception || 'Failed to fetch tasks')
      }

      setTodos(result.message || [])
    } catch (err) {
      console.error('Fetch error:', err)
      setError('Unable to fetch tasks from Frappe.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTodos()
  }, [])

  // Get CSRF token from Frappe
  async function getCsrfToken() {
    const response = await fetch(
      '/api/method/todo_app.todo_app.api.get_csrf_token'
    )

    const result = await response.json()

    if (!response.ok || result.exception || !result.message) {
      throw new Error('Could not retrieve CSRF token')
    }

    return result.message
  }

  // CREATE: Add a new task
  async function addTodo() {
    if (!title.trim()) {
      setError('Please enter a task title.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const csrfToken = await getCsrfToken()

      const response = await fetch(
        '/api/method/todo_app.todo_app.api.create_todo',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Frappe-CSRF-Token': csrfToken,
          },
          body: JSON.stringify({
            title: title.trim(),
            description,
            priority,
          }),
        }
      )

      const result = await response.json()

      if (!response.ok || result.exception || result.exc) {
        console.error('Create API error:', result)
        throw new Error(result.exception || 'Failed to create task')
      }

      setTitle('')
      setDescription('')
      setPriority('Medium')

      await fetchTodos()
      setSuccess('Task created successfully!')
    } catch (err) {
      console.error('Create error:', err)
      setError(
        err instanceof Error ? err.message : 'Unable to save task.'
      )
    } finally {
      setSaving(false)
    }
  }

  // UPDATE: Change task status
  async function updateTodo(name: string, status: string) {
    setError('')
    setSuccess('')

    try {
      const csrfToken = await getCsrfToken()

      const response = await fetch(
        '/api/method/todo_app.todo_app.api.update_todo',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Frappe-CSRF-Token': csrfToken,
          },
          body: JSON.stringify({
            name,
            status,
          }),
        }
      )

      const result = await response.json()

      if (!response.ok || result.exception || result.exc) {
        console.error('Update API error:', result)
        throw new Error(result.exception || 'Failed to update task')
      }

      await fetchTodos()
      setSuccess('Task updated successfully!')
    } catch (err) {
      console.error('Update error:', err)
      setError(
        err instanceof Error ? err.message : 'Unable to update task.'
      )
    }
  }

  // DELETE: Remove a task
  async function deleteTodo(name: string) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      const csrfToken = await getCsrfToken()

      const response = await fetch(
        '/api/method/todo_app.todo_app.api.delete_todo',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Frappe-CSRF-Token': csrfToken,
          },
          body: JSON.stringify({ name }),
        }
      )

      const result = await response.json()

      if (!response.ok || result.exception || result.exc) {
        console.error('Delete API error:', result)
        throw new Error(result.exception || 'Failed to delete task')
      }

      await fetchTodos()
      setSuccess('Task deleted successfully!')
    } catch (err) {
      console.error('Delete error:', err)
      setError(
        err instanceof Error ? err.message : 'Unable to delete task.'
      )
    }
  }

  return (
    <div className="app">
      <header>
        <h1>My Todo App</h1>
        <p>React + Frappe Integration</p>
      </header>

      <main>
        {/* CREATE TASK */}
        <section className="todo-form">
          <h2>Add New Task</h2>

          <input
            type="text"
            placeholder="Enter task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            placeholder="Enter task description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          <button onClick={addTodo} disabled={saving}>
            {saving ? 'Saving...' : 'Add Task'}
          </button>
        </section>

        {/* SUCCESS AND ERROR MESSAGES */}
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {success && <p style={{ color: 'green' }}>{success}</p>}

        {/* READ, UPDATE AND DELETE TASKS */}
        <section className="todo-list">
          <h2>My Tasks ({todos.length})</h2>

          {loading && <p>Loading tasks...</p>}

          {!loading && todos.length === 0 && (
            <p>No tasks found.</p>
          )}

          {todos.map((todo) => (
            <div className="todo-card" key={todo.name}>
              <h3>{todo.title}</h3>

              <p>{todo.description || 'No description'}</p>

              <p>
                Priority: <strong>{todo.priority}</strong>
              </p>

              <label>Status: </label>

              <select
                value={todo.status}
                onChange={(e) =>
                  updateTodo(todo.name, e.target.value)
                }
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <button
                onClick={() => deleteTodo(todo.name)}
                style={{
                  backgroundColor: 'red',
                  marginLeft: '10px',
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}

export default App
