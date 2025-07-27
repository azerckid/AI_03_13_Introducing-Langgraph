import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("api/graph", "routes/api.graph.ts"),
    route("api/statescheme", "routes/api.statescheme.ts"),
    route("api/reducer", "routes/api.reducer.ts"),
    route("api/caching", "routes/api.caching.ts"),
    route("api/conditional-edge", "routes/api.conditional-edge.ts"),
    route("api/send-api", "routes/api.send-api.ts"),
    route("api/command", "routes/api.command.ts"),
] satisfies RouteConfig;
