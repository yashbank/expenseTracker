
import React, { useState, useEffect } from "react";
import axios from "axios";

function App() {
  const [page, setPage] = useState("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");

  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [comments, setComments] = useState("");
  const [expenses, setExpenses] = useState([]);

  const BASE_URL = "http://localhost:5000";

  const handleSignup = async () => {
    try {
      const res = await axios.post(`${BASE_URL}/signup`, { name, email, password });
      setMessage(res.data.message);
      setPage("login");
    } catch (err) {
      setMessage(err.response?.data?.message || "Server Error");
    }
  };

  const handleLogin = async () => {
    try {
      const res = await axios.post(`${BASE_URL}/login`, { email, password });
      setToken(res.data.token);
      setMessage("Login successful!");
      setPage("expenses");
      fetchExpenses(res.data.token);
    } catch (err) {
      setMessage(err.response?.data?.message || "Server Error");
    }
  };

  const fetchExpenses = async (jwtToken = token) => {
    try {
      const res = await axios.get(`${BASE_URL}/expenses`, {
        headers: { Authorization: jwtToken },
      });
      setExpenses(res.data);
    } catch (err) {
      console.log("Fetch expenses error:", err.response?.data);
    }
  };

  const addExpense = async () => {
    if (!category || !amount) return alert("Category and Amount are required!");

    try {
      await axios.post(
        `${BASE_URL}/expenses`,
        { category, amount: Number(amount), comments },
        { headers: { Authorization: token } }
      );
      setCategory("");
      setAmount("");
      setComments("");
      fetchExpenses();
    } catch (err) {
      console.log("Add expense error:", err.response?.data);
    }
  };

  const deleteExpense = async (id) => {
    try {
      await axios.delete(`${BASE_URL}/expenses/${id}`, {
        headers: { Authorization: token },
      });
      fetchExpenses();
    } catch (err) {
      console.log("Delete error:", err.response?.data);
    }
  };

  return (
    <div style={{ maxWidth: "600px", margin: "50px auto", textAlign: "center" }}>
      <h1>Expense Tracker</h1>
      <p style={{ color: "red" }}>{message}</p>

      {page === "signup" && (
        <div>
          <h2>Sign Up</h2>
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} /><br />
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} /><br />
          <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} /><br />
          <button onClick={handleSignup}>Sign Up</button>
          <p>
            Already have an account?{" "}
            <span style={{ color: "blue", cursor: "pointer" }} onClick={() => setPage("login")}>
              Login
            </span>
          </p>
        </div>
      )}

      {page === "login" && (
        <div>
          <h2>Login</h2>
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} /><br />
          <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} /><br />
          <button onClick={handleLogin}>Login</button>
          <p>
            Don't have an account?{" "}
            <span style={{ color: "blue", cursor: "pointer" }} onClick={() => setPage("signup")}>
              Sign Up
            </span>
          </p>
        </div>
      )}

      {page === "expenses" && (
        <div>
          <h2>Add Expense</h2>
          <input placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
          <input placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <input placeholder="Comments" value={comments} onChange={(e) => setComments(e.target.value)} />
          <button onClick={addExpense}>Add</button>

          <h2>Your Expenses</h2>
          <table border="1" cellPadding="5" style={{ width: "100%", marginTop: "10px" }}>
            <thead>
              <tr>
                <th>Category</th>
                <th>Amount</th>
                <th>Comments</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp) => (
                <tr key={exp._id}>
                  <td>{exp.category}</td>
                  <td>{exp.amount}</td>
                  <td>{exp.comments}</td>
                  <td>{new Date(exp.createdAt).toLocaleString()}</td>
                  <td>
                    <button onClick={() => deleteExpense(exp._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;
