
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = 5000;
const JWT_SECRET = "mysecretkey"; // must match frontend

// MongoDB connection
mongoose
  .connect("mongodb+srv://admin:admin123@cluster0.hxeltk2.mongodb.net/expensetracker", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

// Schemas
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
});

const expenseSchema = new mongoose.Schema(
  {
    userEmail: String,
    category: String,
    amount: Number,
    comments: String,
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
const Expense = mongoose.model("Expense", expenseSchema);

// JWT middleware
const authMiddleware = (req, res, next) => {
  const token = req.headers["authorization"];
  if (!token) return res.status(401).json({ message: "No token provided" });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: "Invalid token" });
    req.userEmail = decoded.email;
    next();
  });
};

// Routes
app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: "All fields required" });

  try {
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: "User already exists" });

    const newUser = new User({ name, email, password });
    await newUser.save();
    res.json({ message: "User created successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email, password });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ email: user.email }, JWT_SECRET, { expiresIn: "1h" });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Expenses routes
app.get("/expenses", authMiddleware, async (req, res) => {
  try {
    const expenses = await Expense.find({ userEmail: req.userEmail }).sort({ createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/expenses", authMiddleware, async (req, res) => {
  const { category, amount, comments } = req.body;
  if (!category || !amount) return res.status(400).json({ message: "Category and amount required" });

  try {
    const newExpense = new Expense({ userEmail: req.userEmail, category, amount, comments });
    await newExpense.save();
    res.json(newExpense);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/expenses/:id", authMiddleware, async (req, res) => {
  try {
    await Expense.deleteOne({ _id: req.params.id, userEmail: req.userEmail });
    res.json({ message: "Expense deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
