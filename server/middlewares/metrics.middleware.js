const client = require("prom-client");

const register = new client.Registry();
client.collectDefaultMetrics({ register, prefix: "wavefront_" });

const httpRequestsTotal = new client.Counter({
    name: "wavefront_http_requests_total",
    help: "Total number of HTTP requests",
    labelNames: ["method", "route", "status_code"],
    registers: [register],
});

const httpRequestDuration = new client.Histogram({
    name: "wavefront_http_request_duration_seconds",
    help: "HTTP request duration in seconds",
    labelNames: ["method", "route", "status_code"],
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
    registers: [register],
});

const metricsMiddleware = (req, res, next) => {
    if (req.path === "/metrics") return next();
    const end = httpRequestDuration.startTimer();
    res.on("finish", () => {
        const route = req.route?.path ? `${req.baseUrl || ""}${req.route.path}` : (req.path || "unknown");
        const labels = {
            method: req.method,
            route,
            status_code: String(res.statusCode),
        };
        httpRequestsTotal.inc(labels);
        end(labels);
    });
    next();
};

const metricsHandler = async (req, res) => {
    try {
        res.set("Content-Type", register.contentType);
        res.end(await register.metrics());
    } catch (err) {
        res.status(500).end(err.message);
    }
};

module.exports = { metricsMiddleware, metricsHandler };
