require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./Models/User");
const auth = require("./middleware/auth");

app.use(cors({
    origin: "http://localhost:5173"
}));
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB connected"))
.catch(err => console.error(err));

app.get("/api/profile/", auth, async (req, res) => {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
});

app.post("/api/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        res.status(201).json({ message: "User registered" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user._id },
            "SECRET_KEY",
            { expiresIn: "1h" }
        );

        res.json({ token });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post("/api/users", async (req, res) => {
    try {
        const user = await User.create(req.body);
        res.status(201).json(user);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.get("/api/users", async (req, res) => {
    const users = await User.find();
    res.json(users);
});

app.delete("/api/users/:id", async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted" });
});


app.get("/", (req, res) => {
    res.send("Backend is running");
});


// app.use(express.json());

// let users = [
//     { id: 1, name: "Ezra" },
//     { id: 2, name: "Alex" }
// ];



// app.get("/api/users", (req, res) => {
//     res.json(users);
// });

// app.post("/api/users", (req, res) => {
//     const newUser = {
//         id: Date.now(),
//         name: req.body.name
//     };

//     users.push(newUser);
//     res.status(201),json(newUser);
// });

// app.put("/api/users/:id", (req, res) => {
//     const id = Number(req.params.id);

//     users = users.map(user => 
//         user.id === id ? { ...user, name: req.body.name } : user
//     );

//     res.json({ message: "User updated" });
// });

// app.delete("/api/users/:id", (req, res) => {
//     const id = Number(req.params.id);
//     users = users.filter(user => user.id !== id);

//     res.json({ message: "User deleted" });
// });



// app.post("/api/contact", (req, res) => {
//     const { name, email } = req.body;
//     res.json({ message: `Thanks ${name}, we received your email.`});
// });

app.listen(5000, () => {
    console.log("Server running on port 5000");
});