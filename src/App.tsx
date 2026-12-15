
// import { useEffect, useState } from 'react'
// import './App.css'

// interface Appointment {
//   name: string
//   petient_name: string
//   age: number
//   gender: string
//   phone_number: string
//   doctor_name: string
//   appointment_date: string
//   appointment_time: string
//   department: string
//   status: string
// }

// interface AppointmentForm {
//   petient_name: string
//   age: string
//   gender: string
//   phone_number: string
//   doctor_name: string
//   appointment_date: string
//   appointment_time: string
//   department: string
//   status: string
// }

// const API_URL = '/api/resource/Appointment'

// const emptyForm: AppointmentForm = {
//   petient_name: '',
//   age: '',
//   gender: '',
//   phone_number: '',
//   doctor_name: '',
//   appointment_date: '',
//   appointment_time: '',
//   department: '',
//   status: 'Scheduled',
// }

// // Read the CSRF token from the browser cookie.
// function getCsrfToken(): string {
//   const cookie = document.cookie
//     .split('; ')
//     .find((row) => row.startsWith('csrf_token='))

//   return cookie
//     ? decodeURIComponent(cookie.substring('csrf_token='.length))
//     : ''
// }

// // Common API function for GET, POST, PUT and DELETE.
// async function apiRequest(
//   url: string,
//   method: string = 'GET',
//   body?: object
// ) {
//   const headers: Record<string, string> = {
//     Accept: 'application/json',
//     'Content-Type': 'application/json',
//   }

//   if (method !== 'GET') {
//     const csrfToken = getCsrfToken()

//     if (!csrfToken) {
//       throw new Error(
//         'CSRF token not found. Please log in to Frappe at http://localhost:8000 and try again.'
//       )
//     }

//     headers['X-Frappe-CSRF-Token'] = csrfToken
//   }

//   const response = await fetch(url, {
//     method,
//     headers,
//     credentials: 'include',
//     body: body ? JSON.stringify(body) : undefined,
//   })

//   const result = await response.json().catch(() => ({}))

//   if (!response.ok) {
//     throw new Error(
//       result.message ||
//       result.exception ||
//       `Request failed with status ${response.status}`
//     )
//   }

//   return result
// }

// function App() {
//   const [appointments, setAppointments] = useState<Appointment[]>([])
//   const [form, setForm] = useState<AppointmentForm>(emptyForm)
//   const [editingId, setEditingId] = useState<string | null>(null)
//   const [search, setSearch] = useState('')
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState('')
//   const [success, setSuccess] = useState('')

//   // Fetch actual appointments from Frappe.
//   async function fetchAppointments() {
//     try {
//       setLoading(true)
//       setError('')

//       const fields = [
//         'name',
//         'petient_name',
//         'age',
//         'gender',
//         'phone_number',
//         'doctor_name',
//         'appointment_date',
//         'appointment_time',
//         'department',
//         'status',
//       ]

//       const params = new URLSearchParams({
//         fields: JSON.stringify(fields),
//         limit_page_length: '100',
//         order_by: 'appointment_date desc',
//       })

//       const result = await apiRequest(`${API_URL}?${params.toString()}`)

//       setAppointments(result.data || [])
//     } catch (err) {
//       setError(
//         err instanceof Error ? err.message : 'Unable to fetch appointments.'
//       )
//     } finally {
//       setLoading(false)
//     }
//   }

//   useEffect(() => {
//     fetchAppointments()
//   }, [])

//   function handleChange(
//     e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
//   ) {
//     const { name, value } = e.target

//     setForm((previous) => ({
//       ...previous,
//       [name]: value,
//     }))
//   }

//   // Add a new appointment or update an existing one.
//   async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
//     e.preventDefault()

//     try {
//       setError('')
//       setSuccess('')

//       const payload = {
//         ...form,
//         age: Number(form.age),
//         appointment_time:
//           form.appointment_time.length === 5
//             ? `${form.appointment_time}:00`
//             : form.appointment_time,
//       }

//       if (editingId) {
//         await apiRequest(
//           `${API_URL}/${encodeURIComponent(editingId)}`,
//           'PUT',
//           payload
//         )

//         setSuccess('Appointment updated successfully.')
//       } else {
//         await apiRequest(API_URL, 'POST', payload)

//         setSuccess('Appointment added successfully.')
//       }

//       setForm(emptyForm)
//       setEditingId(null)

//       await fetchAppointments()
//     } catch (err) {
//       setError(
//         err instanceof Error ? err.message : 'Unable to save appointment.'
//       )
//     }
//   }

//   // Load selected appointment into the form.
//   function handleEdit(appointment: Appointment) {
//     setEditingId(appointment.name)

//     setForm({
//       petient_name: appointment.petient_name || '',
//       age: String(appointment.age ?? ''),
//       gender: appointment.gender || '',
//       phone_number: appointment.phone_number || '',
//       doctor_name: appointment.doctor_name || '',
//       appointment_date: appointment.appointment_date || '',
//       appointment_time: appointment.appointment_time
//         ? appointment.appointment_time.substring(0, 5)
//         : '',
//       department: appointment.department || '',
//       status: appointment.status || 'Scheduled',
//     })

//     setError('')
//     setSuccess('')
//     window.scrollTo({ top: 0, behavior: 'smooth' })
//   }

//   // Delete appointment from Frappe.
//   async function handleDelete(id: string) {
//     const confirmed = window.confirm(
//       'Are you sure you want to delete this appointment?'
//     )

//     if (!confirmed) return

//     try {
//       setError('')
//       setSuccess('')

//       await apiRequest(
//         `${API_URL}/${encodeURIComponent(id)}`,
//         'DELETE'
//       )

//       setSuccess('Appointment deleted successfully.')

//       if (editingId === id) {
//         resetForm()
//       }

//       await fetchAppointments()
//     } catch (err) {
//       setError(
//         err instanceof Error ? err.message : 'Unable to delete appointment.'
//       )
//     }
//   }

//   function resetForm() {
//     setForm(emptyForm)
//     setEditingId(null)
//     setError('')
//     setSuccess('')
//   }

//   // Search appointments by patient name.
//   const filteredAppointments = appointments.filter((appointment) =>
//     (appointment.petient_name || '')
//       .toLowerCase()
//       .includes(search.toLowerCase())
//   )

//   return (
//     <div className="app-container">
//       <h1>Patient Appointment Management</h1>

//       {error && <div className="error-message">{error}</div>}
//       {success && <div className="success-message">{success}</div>}

//       <section className="form-section">
//         <h2>{editingId ? 'Update Appointment' : 'Add New Appointment'}</h2>

//         <form onSubmit={handleSubmit}>
//           <div className="form-grid">
//             <div className="form-group">
//               <label>Patient Name</label>
//               <input
//                 type="text"
//                 name="petient_name"
//                 value={form.petient_name}
//                 onChange={handleChange}
//                 placeholder="Enter patient name"
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label>Age</label>
//               <input
//                 type="number"
//                 name="age"
//                 value={form.age}
//                 onChange={handleChange}
//                 placeholder="Enter age"
//                 min="0"
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label>Gender</label>
//               <select
//                 name="gender"
//                 value={form.gender}
//                 onChange={handleChange}
//                 required
//               >
//                 <option value="">Select Gender</option>
//                 <option value="Male">Male</option>
//                 <option value="Female">Female</option>
//                 <option value="Other">Other</option>
//               </select>
//             </div>

//             <div className="form-group">
//               <label>Phone Number</label>
//               <input
//                 type="tel"
//                 name="phone_number"
//                 value={form.phone_number}
//                 onChange={handleChange}
//                 placeholder="Enter phone number"
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label>Doctor Name</label>
//               <input
//                 type="text"
//                 name="doctor_name"
//                 value={form.doctor_name}
//                 onChange={handleChange}
//                 placeholder="Enter doctor name"
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label>Appointment Date</label>
//               <input
//                 type="date"
//                 name="appointment_date"
//                 value={form.appointment_date}
//                 onChange={handleChange}
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label>Appointment Time</label>
//               <input
//                 type="time"
//                 name="appointment_time"
//                 value={form.appointment_time}
//                 onChange={handleChange}
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label>Department</label>
//               <select
//                 name="department"
//                 value={form.department}
//                 onChange={handleChange}
//                 required
//               >
//                 <option value="">Select Department</option>
//                 <option value="Cardiology">Cardiology</option>
//                 <option value="Neurology">Neurology</option>
//                 <option value="Orthopedics">Orthopedics</option>
//                 <option value="General Medicine">General Medicine</option>
//                 <option value="Dermatology">Dermatology</option>
//               </select>
//             </div>

//             <div className="form-group">
//               <label>Status</label>
//               <select
//                 name="status"
//                 value={form.status}
//                 onChange={handleChange}
//                 required
//               >
//                 <option value="Scheduled">Scheduled</option>
//                 <option value="Completed">Completed</option>
//                 <option value="Cancelled">Cancelled</option>
//               </select>
//             </div>
//           </div>

//           <div className="form-buttons">
//             <button type="submit">
//               {editingId ? 'Update Appointment' : 'Add Appointment'}
//             </button>

//             {editingId && (
//               <button type="button" onClick={resetForm}>
//                 Cancel Edit
//               </button>
//             )}
//           </div>
//         </form>
//       </section>

//       <section className="list-section">
//         <h2>Appointments ({filteredAppointments.length})</h2>

//         <div className="search-box">
//           <input
//             type="text"
//             placeholder="Search by patient name..."
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//           />
//         </div>

//         {loading ? (
//           <p>Loading appointments...</p>
//         ) : filteredAppointments.length === 0 ? (
//           <p>No appointments found.</p>
//         ) : (
//           <div className="table-container">
//             <table>
//               <thead>
//                 <tr>
//                   <th>Patient Name</th>
//                   <th>Age</th>
//                   <th>Gender</th>
//                   <th>Phone</th>
//                   <th>Doctor</th>
//                   <th>Date</th>
//                   <th>Time</th>
//                   <th>Department</th>
//                   <th>Status</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {filteredAppointments.map((appointment) => (
//                   <tr key={appointment.name}>
//                     <td>{appointment.petient_name}</td>
//                     <td>{appointment.age}</td>
//                     <td>{appointment.gender}</td>
//                     <td>{appointment.phone_number}</td>
//                     <td>{appointment.doctor_name}</td>
//                     <td>{appointment.appointment_date}</td>
//                     <td>{appointment.appointment_time}</td>
//                     <td>{appointment.department}</td>
//                     <td>{appointment.status}</td>
//                     <td>
//                       <div className="action-buttons">
//                         <button
//                           type="button"
//                           onClick={() => handleEdit(appointment)}
//                         >
//                           Edit
//                         </button>

//                         <button
//                           type="button"
//                           onClick={() => handleDelete(appointment.name)}
//                         >
//                           Delete
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </section>
//     </div>
//   )
// }

// export default App


import { useEffect, useState } from 'react'
import './App.css'

interface Appointment {
  name: string
  petient_name: string
  age: number
  gender: string
  phone_number: string
  doctor_name: string
  appointment_date: string
  appointment_time: string
  department: string
  status: string
}

interface AppointmentForm {
  petient_name: string
  age: string
  gender: string
  phone_number: string
  doctor_name: string
  appointment_date: string
  appointment_time: string
  department: string
  status: string
}

const API_URL = '/api/resource/Appointment'
const CSRF_URL = '/api/method/todo_app.api.get_csrf_token'

const emptyForm: AppointmentForm = {
  petient_name: '',
  age: '',
  gender: '',
  phone_number: '',
  doctor_name: '',
  appointment_date: '',
  appointment_time: '',
  department: '',
  status: 'Scheduled',
}

// Fetch CSRF token directly from Frappe.
async function getCsrfToken(): Promise<string> {
  const response = await fetch(CSRF_URL, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
    },
    cache: 'no-store',
  })

  const result = await response.json().catch(() => ({}))

  if (!response.ok || !result.message) {
    throw new Error(
      'Unable to get CSRF token. Please log in to Frappe at http://localhost:8000.'
    )
  }

  return result.message
}

// Common API function for GET, POST, PUT and DELETE.
async function apiRequest(
  url: string,
  method: string = 'GET',
  body?: object
) {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  }

  if (method !== 'GET') {
    const csrfToken = await getCsrfToken()

    headers['X-Frappe-CSRF-Token'] = csrfToken
  }

  const response = await fetch(url, {
    method,
    headers,
    credentials: 'include',
    body: body ? JSON.stringify(body) : undefined,
  })

  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      result.message ||
      result.exception ||
      `Request failed with status ${response.status}`
    )
  }

  return result
}

function App() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [form, setForm] = useState<AppointmentForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Fetch actual appointments from Frappe.
  async function fetchAppointments() {
    try {
      setLoading(true)
      setError('')

      const fields = [
        'name',
        'petient_name',
        'age',
        'gender',
        'phone_number',
        'doctor_name',
        'appointment_date',
        'appointment_time',
        'department',
        'status',
      ]

      const params = new URLSearchParams({
        fields: JSON.stringify(fields),
        limit_page_length: '100',
        order_by: 'appointment_date desc',
      })

      const result = await apiRequest(`${API_URL}?${params.toString()}`)

      setAppointments(result.data || [])
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to fetch appointments.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Add a new appointment or update an existing one.
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    try {
      setError('')
      setSuccess('')

      const payload = {
        ...form,
        age: Number(form.age),
        appointment_time:
          form.appointment_time.length === 5
            ? `${form.appointment_time}:00`
            : form.appointment_time,
      }

      if (editingId) {
        await apiRequest(
          `${API_URL}/${encodeURIComponent(editingId)}`,
          'PUT',
          payload
        )

        setSuccess('Appointment updated successfully.')
      } else {
        await apiRequest(API_URL, 'POST', payload)

        setSuccess('Appointment added successfully.')
      }

      setForm(emptyForm)
      setEditingId(null)

      await fetchAppointments()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save appointment.'
      )
    }
  }

  // Load selected appointment into the form.
  function handleEdit(appointment: Appointment) {
    setEditingId(appointment.name)

    setForm({
      petient_name: appointment.petient_name || '',
      age: String(appointment.age ?? ''),
      gender: appointment.gender || '',
      phone_number: appointment.phone_number || '',
      doctor_name: appointment.doctor_name || '',
      appointment_date: appointment.appointment_date || '',
      appointment_time: appointment.appointment_time
        ? appointment.appointment_time.substring(0, 5)
        : '',
      department: appointment.department || '',
      status: appointment.status || 'Scheduled',
    })

    setError('')
    setSuccess('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Delete appointment from Frappe.
  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this appointment?'
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')

      await apiRequest(
        `${API_URL}/${encodeURIComponent(id)}`,
        'DELETE'
      )

      setSuccess('Appointment deleted successfully.')

      if (editingId === id) {
        resetForm()
      }

      await fetchAppointments()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete appointment.'
      )
    }
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setError('')
    setSuccess('')
  }

  // Search appointments by patient name.
  const filteredAppointments = appointments.filter((appointment) =>
    (appointment.petient_name || '')
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="app-container">
      <h1>Patient Appointment Management</h1>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <section className="form-section">
        <h2>{editingId ? 'Update Appointment' : 'Add New Appointment'}</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Patient Name</label>
              <input
                type="text"
                name="petient_name"
                value={form.petient_name}
                onChange={handleChange}
                placeholder="Enter patient name"
                required
              />
            </div>

            <div className="form-group">
              <label>Age</label>
              <input
                type="number"
                name="age"
                value={form.age}
                onChange={handleChange}
                placeholder="Enter age"
                min="0"
                required
              />
            </div>

            <div className="form-group">
              <label>Gender</label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone_number"
                value={form.phone_number}
                onChange={handleChange}
                placeholder="Enter phone number"
                required
              />
            </div>

            <div className="form-group">
              <label>Doctor Name</label>
              <input
                type="text"
                name="doctor_name"
                value={form.doctor_name}
                onChange={handleChange}
                placeholder="Enter doctor name"
                required
              />
            </div>

            <div className="form-group">
              <label>Appointment Date</label>
              <input
                type="date"
                name="appointment_date"
                value={form.appointment_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Appointment Time</label>
              <input
                type="time"
                name="appointment_time"
                value={form.appointment_time}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Department</label>
              <select
                name="department"
                value={form.department}
                onChange={handleChange}
                required
              >
                <option value="">Select Department</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Neurology">Neurology</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="General Medicine">General Medicine</option>
                <option value="Dermatology">Dermatology</option>
              </select>
            </div>

            <div className="form-group">
              <label>Status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                required
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="form-buttons">
            <button type="submit">
              {editingId ? 'Update Appointment' : 'Add Appointment'}
            </button>

            {editingId && (
              <button type="button" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="list-section">
        <h2>Appointments ({filteredAppointments.length})</h2>

        <div className="search-box">
          <input
            type="text"
            placeholder="Search by patient name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p>Loading appointments...</p>
        ) : filteredAppointments.length === 0 ? (
          <p>No appointments found.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Phone</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredAppointments.map((appointment) => (
                  <tr key={appointment.name}>
                    <td>{appointment.petient_name}</td>
                    <td>{appointment.age}</td>
                    <td>{appointment.gender}</td>
                    <td>{appointment.phone_number}</td>
                    <td>{appointment.doctor_name}</td>
                    <td>{appointment.appointment_date}</td>
                    <td>{appointment.appointment_time}</td>
                    <td>{appointment.department}</td>
                    <td>{appointment.status}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          onClick={() => handleEdit(appointment)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(appointment.name)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default App
