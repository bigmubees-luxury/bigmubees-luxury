
const express = require("express");
const path = require("path");
const cors = require("cors");
const dotenv = require("dotenv");
dotenv.config();
const connectDB = require("./config/database");
const planRoutes = require("./routes/planRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const programmeRoutes = require("./routes/programmeRoutes");
const memberRoutes = require("./routes/memberRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const adminDashboardRoutes = require("./routes/adminDashboardRoutes");
const adminMemberRoutes = require("./routes/adminMemberRoutes");
const cron = require("node-cron");
const updateOverdueContributions = require("./utils/paymentReminder");


const app = express();
// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "..", "public")));
app.use("/api/plans", planRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/programme", programmeRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin/members", adminMemberRoutes);

// Test route
app.get("/api", (req, res) => {
    res.status(200).json({
        success: true,
        message: "BIGMUBEE'S LUXURY API is running successfully."
    });
});

const authRoutes = require("./routes/authRoutes");

app.use("/api/auth", authRoutes);

// Server
const PORT = process.env.PORT || 5000;
// CHECK OVERDUE CONTRIBUTIONS EVERY HOUR
cron.schedule("0 * * * *", () => {
    updateOverdueContributions();
});

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`BIGMUBEE'S LUXURY server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();





