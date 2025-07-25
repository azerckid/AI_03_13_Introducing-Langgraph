import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("api/graph", "routes/api.graph.ts"),
    route("api/statescheme", "routes/api.statescheme.ts"),
    route("api/reducer", "routes/api.reducer.ts"),
    route("api/caching", "routes/api.caching.ts"),
] satisfies RouteConfig;
