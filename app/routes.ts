import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("api/graph", "routes/api.graph.ts"),
    route("api/statescheme", "routes/api.statescheme.ts"),
] satisfies RouteConfig;
